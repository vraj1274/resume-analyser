const pool = require('../config/db');

const createGeneratedResumesTable = async () => {
  // Create table if not exists (new installs — no cloudinary columns, no NOT NULL)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS generated_resumes (
      id                  SERIAL PRIMARY KEY,
      user_id             INTEGER REFERENCES userdata(id) ON DELETE CASCADE,
      resume_analysis_id  INTEGER REFERENCES resume_analysis(id) ON DELETE SET NULL,
      target_role         VARCHAR(255),
      ats_score           INTEGER DEFAULT 95,
      resume_html         TEXT,
      resume_pdf          BYTEA,
      cloudinary_url      TEXT,
      cloudinary_public_id TEXT,
      created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ensure new columns exist on existing tables
  await pool.query(`ALTER TABLE generated_resumes ADD COLUMN IF NOT EXISTS resume_html TEXT;`);
  await pool.query(`ALTER TABLE generated_resumes ADD COLUMN IF NOT EXISTS resume_pdf  BYTEA;`);

  // Drop NOT NULL from cloudinary columns (old schema had them required)
  await pool.query(`ALTER TABLE generated_resumes ALTER COLUMN cloudinary_url DROP NOT NULL;`).catch(() => {});
  await pool.query(`ALTER TABLE generated_resumes ALTER COLUMN cloudinary_public_id DROP NOT NULL;`).catch(() => {});

  console.log('✅ generated_resumes table verified/migrated');
};

module.exports = { createGeneratedResumesTable };
