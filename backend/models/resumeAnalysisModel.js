const pool = require('../config/db');

const createResumeAnalysisTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS resume_analysis (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES userdata(id) ON DELETE CASCADE,
      file_name VARCHAR(255) NOT NULL,
      file_data BYTEA NOT NULL,
      file_type VARCHAR(100) NOT NULL,
      gemini_response JSONB NOT NULL,
      overall_score VARCHAR(10),
      summary TEXT,
      career_level VARCHAR(50),
      candidate_name VARCHAR(100),
      candidate_email VARCHAR(100),
      status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'shortlisted', 'rejected', 'reviewed')),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

const saveResumeAnalysis = async ({ userId, fileName, fileData, fileType, geminiResponse, overallScore, summary, careerLevel, candidateName, candidateEmail }) => {
  const result = await pool.query(
    `INSERT INTO resume_analysis (user_id, file_name, file_data, file_type, gemini_response, overall_score, summary, career_level, candidate_name, candidate_email, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'reviewed') RETURNING *`,
    [userId, fileName, fileData, fileType, geminiResponse, overallScore, summary, careerLevel, candidateName, candidateEmail]
  );
  return result.rows[0];
};

const getResumeAnalysesByUser = async (userId) => {
  const result = await pool.query(
    `SELECT id, user_id, file_name, file_type, gemini_response, overall_score, summary, career_level, candidate_name, candidate_email, status, created_at FROM resume_analysis WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
};

module.exports = {
  createResumeAnalysisTable,
  saveResumeAnalysis,
  getResumeAnalysesByUser
};