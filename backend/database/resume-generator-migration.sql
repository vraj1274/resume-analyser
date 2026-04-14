-- AI Resume Generator Feature Migration
-- This adds the table for storing metadata and Cloudinary URLs for generated resumes

CREATE TABLE IF NOT EXISTS generated_resumes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES userdata(id) ON DELETE CASCADE,
    resume_analysis_id INTEGER REFERENCES resume_analysis(id) ON DELETE CASCADE,
    cloudinary_url TEXT NOT NULL,
    cloudinary_public_id VARCHAR(255) NOT NULL,
    target_role VARCHAR(255) NOT NULL,
    ats_score INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Additional indexes for performance
CREATE INDEX IF NOT EXISTS idx_generated_resumes_user ON generated_resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_resumes_analysis ON generated_resumes(resume_analysis_id);

COMMENT ON TABLE generated_resumes IS 'Stores metadata for AI-generated resume PDFs hosted on Cloudinary';
