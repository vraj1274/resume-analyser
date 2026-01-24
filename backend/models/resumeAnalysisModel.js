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
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

const saveResumeAnalysis = async ({ userId, fileName, fileData, fileType, geminiResponse }) => {
  const result = await pool.query(
    `INSERT INTO resume_analysis (user_id, file_name, file_data, file_type, gemini_response) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [userId, fileName, fileData, fileType, geminiResponse]
  );
  return result.rows[0];
};

const getResumeAnalysesByUser = async (userId) => {
  const result = await pool.query(
    `SELECT id, file_name, file_type, gemini_response, created_at FROM resume_analysis WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
};

module.exports = {
  createResumeAnalysisTable,
  saveResumeAnalysis,
  getResumeAnalysesByUser
};
