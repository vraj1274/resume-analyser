-- Migration script for role-based authentication and enhanced features
-- Run this script to update your database

-- 1. Add phone column to userdata table
ALTER TABLE userdata 
ADD COLUMN IF NOT EXISTS phone VARCHAR(20);

-- 2. Add role column to userdata table
ALTER TABLE userdata 
ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'candidate' CHECK (role IN ('candidate', 'recruiter'));

-- 3. Update existing users to have 'candidate' role
UPDATE userdata SET role = 'candidate' WHERE role IS NULL;

-- 3. Add enhanced fields to resume_analysis table
ALTER TABLE resume_analysis
ADD COLUMN IF NOT EXISTS overall_score VARCHAR(10),
ADD COLUMN IF NOT EXISTS summary TEXT,
ADD COLUMN IF NOT EXISTS career_level VARCHAR(50),
ADD COLUMN IF NOT EXISTS candidate_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS candidate_email VARCHAR(100),
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'shortlisted', 'rejected', 'reviewed'));

-- 4. Create recommendations table
CREATE TABLE IF NOT EXISTS resume_recommendations (
    id SERIAL PRIMARY KEY,
    analysis_id INTEGER REFERENCES resume_analysis(id) ON DELETE CASCADE,
    recommendation_type VARCHAR(50) NOT NULL,
    recommendation_text TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create shortlist table for recruiters
CREATE TABLE IF NOT EXISTS recruiter_shortlist (
    id SERIAL PRIMARY KEY,
    recruiter_id INTEGER REFERENCES userdata(id) ON DELETE CASCADE,
    analysis_id INTEGER REFERENCES resume_analysis(id) ON DELETE CASCADE,
    notes TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    shortlisted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(recruiter_id, analysis_id)
);

-- 6. Create job postings table (for recruiter filtering)
CREATE TABLE IF NOT EXISTS job_postings (
    id SERIAL PRIMARY KEY,
    recruiter_id INTEGER REFERENCES userdata(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    required_skills TEXT[],
    experience_level VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'closed', 'draft')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_userdata_role ON userdata(role);
CREATE INDEX IF NOT EXISTS idx_resume_analysis_status ON resume_analysis(status);
CREATE INDEX IF NOT EXISTS idx_resume_analysis_career_level ON resume_analysis(career_level);
CREATE INDEX IF NOT EXISTS idx_resume_analysis_score ON resume_analysis(overall_score);
CREATE INDEX IF NOT EXISTS idx_recommendations_analysis ON resume_recommendations(analysis_id);
CREATE INDEX IF NOT EXISTS idx_shortlist_recruiter ON recruiter_shortlist(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_shortlist_analysis ON recruiter_shortlist(analysis_id);
CREATE INDEX IF NOT EXISTS idx_job_postings_recruiter ON job_postings(recruiter_id);

-- 8. Create view for recruiter dashboard
CREATE OR REPLACE VIEW recruiter_dashboard_view AS
SELECT 
    ra.id,
    ra.user_id as candidate_id,
    u.name as candidate_name,
    u.email as candidate_email,
    ra.file_name,
    ra.overall_score,
    ra.summary,
    ra.career_level,
    ra.status,
    ra.gemini_response,
    ra.created_at,
    rs.rating as shortlist_rating,
    rs.notes as shortlist_notes,
    rs.shortlisted_at
FROM resume_analysis ra
JOIN userdata u ON ra.user_id = u.id
LEFT JOIN recruiter_shortlist rs ON ra.id = rs.analysis_id
WHERE u.role = 'candidate';

COMMENT ON TABLE userdata IS 'User accounts with role-based access';
COMMENT ON TABLE resume_analysis IS 'Resume analysis results with scoring and status';
COMMENT ON TABLE resume_recommendations IS 'AI-generated recommendations for resume improvement';
COMMENT ON TABLE recruiter_shortlist IS 'Recruiter shortlisted candidates';
COMMENT ON TABLE job_postings IS 'Job postings created by recruiters';
