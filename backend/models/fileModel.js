const pool = require('../config/db');

const getResumeFile = async (resumeId, userId) => {
  const result = await pool.query(
    `SELECT file_data, file_name, file_type 
     FROM resume_analysis 
     WHERE id = $1 AND user_id = $2`,
    [resumeId, userId]
  );
  return result.rows[0];
};

module.exports = {
  getResumeFile
};