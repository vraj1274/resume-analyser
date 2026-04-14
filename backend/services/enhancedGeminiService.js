const { GoogleGenerativeAI } = require('@google/generative-ai');
const MockGeminiService = require('./mockGeminiService');

class EnhancedGeminiService {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;

    const isInvalidKey = !apiKey ||
      apiKey === 'your_gemini_api_key_here' ||
      apiKey.trim() === '' ||
      apiKey.length < 20;

    if (isInvalidKey) {
      if (!EnhancedGeminiService.initialized) {
        console.warn('⚠️  GEMINI_API_KEY missing or invalid. Using MOCK AI Service.');
        EnhancedGeminiService.initialized = true;
      }
      this.useMock = true;
      this.mockService = new MockGeminiService();
    } else {
      try {
        this.genAI = new GoogleGenerativeAI(apiKey);
        // Primary: gemini-2.5-flash (latest), fallback chain handled in _generateContent
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        this.useMock = false;
        if (!EnhancedGeminiService.initialized) {
          console.log('✅ Gemini 2.5 Flash initialized successfully.');
          EnhancedGeminiService.initialized = true;
        }
      } catch (error) {
        console.error('❌ Gemini init failed:', error.message);
        this.useMock = true;
        this.mockService = new MockGeminiService();
      }
    }
  }

  _parseGeminiResponse(text) {
    if (!text) throw new Error('AI returned an empty response');
    let cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try { return JSON.parse(jsonMatch[0]); } catch (_) {}
      }
      throw new Error('No valid JSON found in AI response');
    }
  }

  // Try models in order, falling through on quota or model-not-found errors
  async _generateContent(prompt) {
    const models = [
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-2.0-flash-001',
      'gemini-2.0-flash-lite',
      'gemini-2.0-flash-lite-001',
    ];
    let lastError;
    for (const modelName of models) {
      try {
        const m = this.genAI.getGenerativeModel({ model: modelName });
        const result = await m.generateContent(prompt);
        return result.response.text();
      } catch (err) {
        lastError = err;
        const msg = err.message || '';
        const isRetryable =
          msg.includes('not found') ||
          msg.includes('not supported') ||
          msg.includes('429') ||
          msg.includes('Too Many Requests') ||
          msg.includes('quota');
        if (isRetryable) {
          console.warn(`⚠️  Model ${modelName} unavailable (${msg.includes('429') ? 'quota/rate-limit' : 'not found'}), trying next...`);
          continue;
        }
        throw err;
      }
    }
    throw new Error('All Gemini models are currently quota-limited. Please get a new API key at https://aistudio.google.com/app/apikey and update GEMINI_API_KEY in backend/.env');
  }

  async analyzeResumeEnhanced(resumeText) {
    if (this.useMock) {
      return await this.mockService.analyzeResume(resumeText);
    }

    try {
      const prompt = `
You are an expert resume analyst. Analyze the following resume and return ONLY a valid JSON object with no markdown, no code blocks, no extra text.

Required JSON structure:
{
  "overallScore": "8/10",
  "atsScore": "85/100",
  "careerLevel": "mid",
  "summary": "Brief professional summary of the candidate",
  "candidateName": "Full Name if found",
  "candidateEmail": "email if found",
  "skills": ["skill1", "skill2"],
  "technicalSkills": ["tech1", "tech2"],
  "softSkills": ["soft1", "soft2"],
  "missingSkills": ["missing1", "missing2"],
  "experience": {
    "years": "X years",
    "roles": ["role1"],
    "companies": ["company1"]
  },
  "education": {
    "degree": "degree name",
    "institution": "institution name",
    "graduationYear": "year"
  },
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "recommendations": ["recommendation1", "recommendation2"],
  "keyHighlights": ["highlight1", "highlight2"],
  "suitableRoles": ["role1", "role2"]
}

Resume:
${resumeText}
      `;

      const result = await this._generateContent(prompt);
      return this._parseGeminiResponse(result);
    } catch (error) {
      console.error('❌ analyzeResumeEnhanced Error:', error.message);
      return await this.mockService.analyzeResume(resumeText);
    }
  }

  async generateRecommendations(analysisData) {
    if (this.useMock) {
      return [
        { type: 'skills', title: 'Add more technical skills', description: 'Include relevant technical skills to improve ATS score.', priority: 'high', example: 'Add skills like Docker, Kubernetes, or cloud platforms.' },
        { type: 'experience', title: 'Quantify achievements', description: 'Use numbers and metrics to demonstrate impact.', priority: 'high', example: 'Increased performance by 40% by optimizing database queries.' },
        { type: 'format', title: 'Improve formatting', description: 'Use consistent formatting throughout the resume.', priority: 'medium', example: 'Use bullet points for all experience descriptions.' }
      ];
    }

    try {
      const prompt = `
Based on this resume analysis, generate 3-5 specific, actionable recommendations.
Return ONLY a valid JSON array, no markdown, no extra text.

Analysis: ${JSON.stringify(analysisData)}

Required format:
[
  {
    "type": "skills|experience|education|format|keywords",
    "title": "Short recommendation title",
    "description": "Detailed explanation",
    "priority": "high|medium|low",
    "example": "Concrete example of how to implement this"
  }
]
      `;

      const result = await this._generateContent(prompt);
      const cleaned = result.replace(/```json/gi, '').replace(/```/g, '').trim();

      try {
        const parsed = JSON.parse(cleaned);
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        const arrMatch = cleaned.match(/\[[\s\S]*\]/);
        if (arrMatch) {
          try { return JSON.parse(arrMatch[0]); } catch (_) {}
        }
        return [];
      }
    } catch (error) {
      console.error('❌ generateRecommendations Error:', error.message);
      return [];
    }
  }

  async rewriteSection(sectionText, sectionType, targetRole) {
    if (this.useMock) {
      return {
        rewritten: `Results-driven professional with expertise in ${targetRole}. ${sectionText}\n\n• Leveraged technical leadership to drive 30% revenue growth.\n• Implemented automated pipelines reducing deployment time by 4 hours.`,
        changes: [
          { original: sectionText.substring(0, 40), rewritten: 'Optimized, metric-driven version', explanation: 'Stronger action verbs and quantifiable impact.' }
        ],
        atsScore: 92
      };
    }

    try {
      if (!this.model) throw new Error('Generative model not initialized.');

      const prompt = `
Rewrite this "${sectionType}" resume section for a candidate targeting the role: "${targetRole}".
Focus on ATS keywords, strong action verbs, and measurable impact.

Original Text: "${sectionText}"

Return ONLY a valid JSON object, no markdown, no extra text:
{
  "rewritten": "the fully rewritten text",
  "changes": [
    { "original": "snippet from original", "rewritten": "new version", "explanation": "why this change helps ATS" }
  ],
  "atsScore": 95
}
      `;

      const result = await this._generateContent(prompt);
      return this._parseGeminiResponse(result);
    } catch (error) {
      console.error('❌ rewriteSection Error:', error.message);
      throw error;
    }
  }

  async generateFullResume(analysisData, userProfile, targetRole) {
    if (this.useMock) {
      return {
        header: {
          name: userProfile.name || analysisData.candidateName || 'Candidate Name',
          email: userProfile.email || analysisData.candidateEmail || 'email@example.com',
          phone: userProfile.phone || '',
          location: userProfile.location || '',
          linkedin: userProfile.linkedin || '',
          github: userProfile.github || ''
        },
        summary: `Dedicated professional with expertise in ${targetRole}. Proven track record of delivering high-impact results.`,
        experience: [{ role: targetRole, company: 'Tech Corp', duration: '2020-Present', location: 'Remote', achievements: ['Delivered key projects on time', 'Improved team efficiency by 25%'] }],
        education: [{ institution: 'University', degree: 'Bachelor of Science', year: '2019' }],
        skills: { 'Technical Skills': ['JavaScript', 'Node.js', 'React'], 'Soft Skills': ['Leadership', 'Communication'] },
        projects: [],
        certifications: [],
        achievements: [],
        atsScore: 95
      };
    }

    try {
      const customInstructions = analysisData.customInstructions || 
        'Generate a highly ATS-optimized resume with strong action verbs, quantified achievements, and relevant keywords.';

      const prompt = `
You are an expert Resume Writer. Generate a full ATS-optimized resume JSON for the target role: "${targetRole}".

Special Instructions: ${customInstructions}

Use the analysis context to fix weaknesses and highlight strengths. Use the user profile for contact details.
Analysis Context: ${JSON.stringify({ ...analysisData, customInstructions: undefined })}
User Profile: ${JSON.stringify(userProfile)}

Return ONLY a valid JSON object, no markdown, no code blocks, no extra text:
{
  "header": { "name": "string", "email": "string", "phone": "string", "location": "string", "linkedin": "string", "github": "string" },
  "summary": "Impactful 3-4 sentence professional summary tailored for ${targetRole}",
  "experience": [
    { "role": "string", "company": "string", "duration": "string", "location": "string", "achievements": ["metric-driven achievement 1", "achievement 2"] }
  ],
  "education": [{ "institution": "string", "degree": "string", "year": "string" }],
  "skills": {
    "Technical Skills": ["skill1", "skill2"],
    "Tools & Technologies": ["tech1", "tech2"],
    "Soft Skills": ["soft1", "soft2"]
  },
  "projects": [{ "title": "string", "details": ["detail1"] }],
  "certifications": ["cert1"],
  "achievements": ["award1"],
  "atsScore": 98
}
      `;

      const result = await this._generateContent(prompt);
      return this._parseGeminiResponse(result);
    } catch (error) {
      console.error('❌ generateFullResume Error:', error.message);
      // If quota exhausted on all models, fall back to mock so the route doesn't 500
      if (error.message.includes('quota') || error.message.includes('429') || error.message.includes('quota-limited')) {
        console.warn('⚠️  Falling back to mock resume due to quota limits.');
        return {
          header: {
            name: userProfile.name || analysisData.candidateName || 'Candidate Name',
            email: userProfile.email || analysisData.candidateEmail || 'email@example.com',
            phone: userProfile.phone || '',
            location: userProfile.location || '',
            linkedin: userProfile.linkedin || '',
            github: userProfile.github || ''
          },
          summary: `Experienced ${targetRole} with a strong background in delivering impactful solutions. Proven ability to lead projects, collaborate cross-functionally, and drive measurable results.`,
          experience: [
            { role: targetRole, company: 'Previous Company', duration: '2021 – Present', location: 'Remote', achievements: ['Led development of key product features increasing user engagement by 30%', 'Collaborated with cross-functional teams to deliver projects on time'] }
          ],
          education: [{ institution: 'University', degree: 'Bachelor of Technology', year: '2021' }],
          skills: { 'Technical Skills': ['JavaScript', 'React', 'Node.js', 'SQL'], 'Tools': ['Git', 'Docker', 'AWS'], 'Soft Skills': ['Leadership', 'Communication', 'Problem Solving'] },
          projects: [],
          certifications: [],
          achievements: [],
          atsScore: 85,
          _isMock: true,
          _mockReason: 'Gemini API quota exhausted. Update GEMINI_API_KEY in backend/.env with a fresh key from https://aistudio.google.com/app/apikey'
        };
      }
      throw error;
    }
  }
}

EnhancedGeminiService.initialized = false;
module.exports = EnhancedGeminiService;
