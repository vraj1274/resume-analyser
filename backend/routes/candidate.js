const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');
const EnhancedGeminiService = require('../services/enhancedGeminiService');
const pool = require('../config/db');
const pdfService = require('../services/pdfService');

const geminiService = new EnhancedGeminiService();

// ─── POST /api/candidate/generate-resume ────────────────────────────────────
router.post('/generate-resume', authMiddleware, async (req, res) => {
  try {
    const { analysisId, targetRole, userProfile, customPrompt } = req.body;
    if (!targetRole) return res.status(400).json({ success: false, message: 'Target Role is required.' });

    console.log(`[GENERATE] role="${targetRole}" user=${req.user.userId}`);

    // Build context from analysis if provided
    let fullContext = {};
    if (analysisId) {
      const ar = await pool.query(
        'SELECT gemini_response, candidate_name, candidate_email, summary, career_level FROM resume_analysis WHERE id=$1 AND user_id=$2',
        [analysisId, req.user.userId]
      );
      if (ar.rows.length > 0) {
        const db = ar.rows[0];
        const aj = typeof db.gemini_response === 'string' ? JSON.parse(db.gemini_response) : db.gemini_response;
        fullContext = {
          ...aj,
          candidateName: db.candidate_name || aj?.candidateName || '',
          candidateEmail: db.candidate_email || aj?.candidateEmail || '',
          summary: db.summary || aj?.summary || '',
          careerLevel: db.career_level || aj?.careerLevel || '',
          strengths: aj?.strengths || [],
          weaknesses: aj?.weaknesses || [],
          recommendations: aj?.recommendations || [],
          missingSkills: aj?.missingSkills || [],
        };
      }
    }

    if (userProfile) {
      fullContext.candidateName = userProfile.name || fullContext.candidateName;
      fullContext.candidateEmail = userProfile.email || fullContext.candidateEmail;
    }
    if (customPrompt) fullContext.customInstructions = customPrompt;

    // AI generation
    console.log('[AI] Generating resume content...');
    const resumeContent = await geminiService.generateFullResume(fullContext, userProfile || {}, targetRole);
    if (!resumeContent || !resumeContent.header) throw new Error('AI failed to generate valid resume content.');

    // Build HTML + PDF
    console.log('[PDF] Building PDF...');
    const htmlTemplate = pdfService.getResumeTemplate(resumeContent);
    const pdfBuffer = await pdfService.generatePDF(htmlTemplate);

    // Save to DB — store html + pdf bytes locally, no Cloudinary
    const dbSave = await pool.query(
      `INSERT INTO generated_resumes
         (user_id, resume_analysis_id, target_role, ats_score, resume_html, resume_pdf)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, user_id, target_role, ats_score, created_at`,
      [req.user.userId, analysisId || null, targetRole, resumeContent.atsScore || 95, htmlTemplate, pdfBuffer]
    );

    res.json({
      success: true,
      message: resumeContent._isMock ? 'Resume generated (demo mode)' : 'Resume generated successfully',
      isMock: !!resumeContent._isMock,
      data: dbSave.rows[0],
    });

  } catch (error) {
    console.error('❌ /generate-resume:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── GET /api/candidate/resume-preview/:id  (iframe-friendly, token via query) ──
router.get('/resume-preview/:id', async (req, res) => {
  try {
    const token = req.query.token || (req.headers.authorization || '').split(' ')[1];
    if (!token) return res.status(401).send('Unauthorized');
    let decoded;
    try { decoded = jwt.verify(token, process.env.JWT_SECRET); }
    catch { return res.status(401).send('Invalid token'); }

    const r = await pool.query(
      'SELECT resume_html FROM generated_resumes WHERE id=$1 AND user_id=$2',
      [req.params.id, decoded.userId]
    );
    if (!r.rows.length || !r.rows[0].resume_html) return res.status(404).send('Preview not available');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.send(r.rows[0].resume_html);
  } catch (e) {
    res.status(500).send('Error');
  }
});

// ─── GET /api/candidate/resume-download/:id ─────────────────────────────────
router.get('/resume-download/:id', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT resume_pdf, resume_html, target_role FROM generated_resumes WHERE id=$1 AND user_id=$2',
      [req.params.id, req.user.userId]
    );
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Not found' });

    const { resume_pdf, resume_html, target_role } = r.rows[0];
    const filename = `resume_${(target_role || 'resume').replace(/\s+/g, '_')}.pdf`;

    let pdfBuffer = resume_pdf;
    // If PDF not stored (old records), regenerate from HTML
    if (!pdfBuffer && resume_html) {
      pdfBuffer = await pdfService.generatePDF(resume_html);
    }
    if (!pdfBuffer) return res.status(404).json({ success: false, message: 'PDF not available' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (e) {
    console.error('❌ /resume-download:', e.message);
    res.status(500).json({ success: false, message: e.message });
  }
});

// ─── POST /api/candidate/rewrite-section ────────────────────────────────────
router.post('/rewrite-section', authMiddleware, async (req, res) => {
  try {
    const { sectionText, sectionType, targetRole } = req.body;
    if (!sectionText || !targetRole) return res.status(400).json({ success: false, message: 'sectionText and targetRole required.' });
    const result = await geminiService.rewriteSection(sectionText, sectionType || 'general', targetRole);
    res.json({ success: true, data: result });
  } catch (e) {
    console.error('❌ /rewrite-section:', e.message);
    res.status(500).json({ success: false, message: e.message });
  }
});

// ─── GET /api/candidate/generated-resumes ───────────────────────────────────
router.get('/generated-resumes', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id, user_id, resume_analysis_id, target_role, ats_score, created_at FROM generated_resumes WHERE user_id=$1 ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json({ success: true, data: r.rows });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// ─── DELETE /api/candidate/generated-resume/:id ─────────────────────────────
router.delete('/generated-resume/:id', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id FROM generated_resumes WHERE id=$1 AND user_id=$2',
      [req.params.id, req.user.userId]
    );
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    await pool.query('DELETE FROM generated_resumes WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
