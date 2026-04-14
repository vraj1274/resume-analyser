-- Job Matching & Skill Gap Analysis Feature Migration
-- This adds tables and functions for intelligent job matching

-- 1. Extend job_postings table with more detailed fields
ALTER TABLE job_postings 
ADD COLUMN IF NOT EXISTS company_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS location VARCHAR(255),
ADD COLUMN IF NOT EXISTS job_type VARCHAR(50) DEFAULT 'full-time' CHECK (job_type IN ('full-time', 'part-time', 'contract', 'internship')),
ADD COLUMN IF NOT EXISTS salary_min INTEGER,
ADD COLUMN IF NOT EXISTS salary_max INTEGER,
ADD COLUMN IF NOT EXISTS currency VARCHAR(10) DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS remote_allowed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS preferred_skills TEXT[],
ADD COLUMN IF NOT EXISTS nice_to_have_skills TEXT[],
ADD COLUMN IF NOT EXISTS industry VARCHAR(100),
ADD COLUMN IF NOT EXISTS department VARCHAR(100);

-- 2. Create job categories table for better organization
CREATE TABLE IF NOT EXISTS job_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id INTEGER REFERENCES job_categories(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create skills database for standardization
CREATE TABLE IF NOT EXISTS skills_database (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL, -- 'technical', 'soft', 'language', 'certification'
    subcategory VARCHAR(50),
    popularity_score INTEGER DEFAULT 0, -- How often this skill appears
    market_demand INTEGER DEFAULT 0, -- Market demand score 1-100
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create job matching results table
CREATE TABLE IF NOT EXISTS job_matches (
    id SERIAL PRIMARY KEY,
    analysis_id INTEGER REFERENCES resume_analysis(id) ON DELETE CASCADE,
    job_posting_id INTEGER REFERENCES job_postings(id) ON DELETE CASCADE,
    match_score INTEGER CHECK (match_score >= 0 AND match_score <= 100),
    matching_skills TEXT[],
    missing_skills TEXT[],
    skill_gap_analysis JSONB,
    salary_fit_score INTEGER CHECK (salary_fit_score >= 0 AND salary_fit_score <= 100),
    location_fit_score INTEGER CHECK (location_fit_score >= 0 AND location_fit_score <= 100),
    experience_fit_score INTEGER CHECK (experience_fit_score >= 0 AND experience_fit_score <= 100),
    overall_recommendation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(analysis_id, job_posting_id)
);

-- 5. Create career progression paths table
CREATE TABLE IF NOT EXISTS career_paths (
    id SERIAL PRIMARY KEY,
    from_role VARCHAR(255) NOT NULL,
    to_role VARCHAR(255) NOT NULL,
    experience_years_min INTEGER DEFAULT 0,
    experience_years_max INTEGER DEFAULT 10,
    required_skills TEXT[],
    recommended_skills TEXT[],
    typical_salary_increase_percent INTEGER DEFAULT 0,
    difficulty_level VARCHAR(20) DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Create market intelligence table
CREATE TABLE IF NOT EXISTS market_intelligence (
    id SERIAL PRIMARY KEY,
    job_title VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    industry VARCHAR(100),
    avg_salary INTEGER,
    salary_currency VARCHAR(10) DEFAULT 'USD',
    demand_score INTEGER CHECK (demand_score >= 0 AND demand_score <= 100),
    growth_rate DECIMAL(5,2), -- Percentage growth
    top_skills TEXT[],
    companies_hiring TEXT[],
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(job_title, location, industry)
);

-- 7. Insert sample job categories
INSERT INTO job_categories (name, description) VALUES 
('Technology', 'Software development, IT, and tech roles'),
('Marketing', 'Digital marketing, content, and brand management'),
('Sales', 'Sales representatives, account management, business development'),
('Finance', 'Accounting, financial analysis, investment banking'),
('Healthcare', 'Medical professionals, healthcare administration'),
('Education', 'Teaching, training, educational administration'),
('Operations', 'Operations management, logistics, supply chain'),
('Human Resources', 'HR management, recruitment, employee relations'),
('Design', 'UI/UX design, graphic design, product design'),
('Data Science', 'Data analysis, machine learning, business intelligence')
ON CONFLICT (name) DO NOTHING;

-- 8. Insert sample skills database
INSERT INTO skills_database (skill_name, category, subcategory, popularity_score, market_demand) VALUES 
-- Technical Skills
('JavaScript', 'technical', 'programming', 95, 90),
('Python', 'technical', 'programming', 90, 95),
('React', 'technical', 'frontend', 85, 88),
('Node.js', 'technical', 'backend', 80, 85),
('SQL', 'technical', 'database', 88, 92),
('AWS', 'technical', 'cloud', 82, 89),
('Docker', 'technical', 'devops', 75, 80),
('Machine Learning', 'technical', 'ai', 70, 95),
('Data Analysis', 'technical', 'analytics', 78, 87),
('UI/UX Design', 'technical', 'design', 72, 82),

-- Soft Skills
('Communication', 'soft', 'interpersonal', 98, 95),
('Leadership', 'soft', 'management', 85, 90),
('Problem Solving', 'soft', 'analytical', 92, 88),
('Teamwork', 'soft', 'collaboration', 95, 85),
('Project Management', 'soft', 'management', 80, 87),
('Critical Thinking', 'soft', 'analytical', 88, 82),
('Adaptability', 'soft', 'personal', 85, 80),
('Time Management', 'soft', 'personal', 90, 78),

-- Certifications
('PMP', 'certification', 'project-management', 60, 75),
('AWS Certified', 'certification', 'cloud', 65, 85),
('Google Analytics', 'certification', 'marketing', 55, 70),
('Scrum Master', 'certification', 'agile', 58, 72)
ON CONFLICT (skill_name) DO NOTHING;

-- 9. Insert sample career paths
INSERT INTO career_paths (from_role, to_role, experience_years_min, experience_years_max, required_skills, recommended_skills, typical_salary_increase_percent, difficulty_level) VALUES 
('Junior Developer', 'Senior Developer', 2, 5, ARRAY['JavaScript', 'Problem Solving'], ARRAY['Leadership', 'Mentoring'], 40, 'medium'),
('Senior Developer', 'Tech Lead', 3, 7, ARRAY['Leadership', 'Architecture Design'], ARRAY['Project Management', 'Communication'], 25, 'medium'),
('Tech Lead', 'Engineering Manager', 2, 5, ARRAY['Leadership', 'Project Management'], ARRAY['People Management', 'Strategic Thinking'], 30, 'hard'),
('Data Analyst', 'Senior Data Analyst', 2, 4, ARRAY['SQL', 'Data Analysis'], ARRAY['Python', 'Machine Learning'], 35, 'medium'),
('Senior Data Analyst', 'Data Scientist', 1, 3, ARRAY['Machine Learning', 'Python'], ARRAY['Deep Learning', 'Statistics'], 45, 'hard'),
('Marketing Coordinator', 'Marketing Manager', 2, 5, ARRAY['Digital Marketing', 'Communication'], ARRAY['Leadership', 'Strategy'], 40, 'medium'),
('Sales Representative', 'Sales Manager', 3, 6, ARRAY['Sales', 'Communication'], ARRAY['Leadership', 'Team Management'], 50, 'medium')
ON CONFLICT DO NOTHING;

-- 10. Insert sample market intelligence
INSERT INTO market_intelligence (job_title, location, industry, avg_salary, demand_score, growth_rate, top_skills) VALUES 
('Software Engineer', 'San Francisco, CA', 'Technology', 120000, 95, 15.5, ARRAY['JavaScript', 'Python', 'React']),
('Data Scientist', 'New York, NY', 'Technology', 110000, 90, 22.3, ARRAY['Python', 'Machine Learning', 'SQL']),
('Product Manager', 'Seattle, WA', 'Technology', 130000, 85, 18.7, ARRAY['Product Strategy', 'Communication', 'Analytics']),
('Digital Marketing Manager', 'Austin, TX', 'Marketing', 75000, 80, 12.4, ARRAY['Digital Marketing', 'Analytics', 'SEO']),
('DevOps Engineer', 'Remote', 'Technology', 105000, 88, 20.1, ARRAY['AWS', 'Docker', 'Kubernetes']),
('UX Designer', 'Los Angeles, CA', 'Design', 85000, 75, 14.2, ARRAY['UI/UX Design', 'Figma', 'User Research'])
ON CONFLICT (job_title, location, industry) DO NOTHING;

-- 11. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_job_postings_category ON job_postings(industry);
CREATE INDEX IF NOT EXISTS idx_job_postings_location ON job_postings(location);
CREATE INDEX IF NOT EXISTS idx_job_postings_experience ON job_postings(experience_level);
CREATE INDEX IF NOT EXISTS idx_job_matches_score ON job_matches(match_score);
CREATE INDEX IF NOT EXISTS idx_job_matches_analysis ON job_matches(analysis_id);
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills_database(category);
CREATE INDEX IF NOT EXISTS idx_skills_popularity ON skills_database(popularity_score);
CREATE INDEX IF NOT EXISTS idx_market_intelligence_title ON market_intelligence(job_title);

-- 12. Create function to calculate job match score
CREATE OR REPLACE FUNCTION calculate_job_match_score(
    candidate_skills TEXT[],
    required_skills TEXT[],
    preferred_skills TEXT[],
    candidate_experience_years INTEGER,
    required_experience_years INTEGER
) RETURNS INTEGER AS $$
DECLARE
    skills_match_score INTEGER := 0;
    experience_match_score INTEGER := 0;
    total_score INTEGER := 0;
BEGIN
    -- Calculate skills match (70% weight)
    IF array_length(required_skills, 1) > 0 THEN
        skills_match_score := (
            SELECT COUNT(*) * 100 / array_length(required_skills, 1)
            FROM unnest(required_skills) AS req_skill
            WHERE req_skill = ANY(candidate_skills)
        );
    ELSE
        skills_match_score := 100;
    END IF;
    
    -- Bonus for preferred skills
    IF array_length(preferred_skills, 1) > 0 THEN
        skills_match_score := skills_match_score + (
            SELECT COUNT(*) * 10 / array_length(preferred_skills, 1)
            FROM unnest(preferred_skills) AS pref_skill
            WHERE pref_skill = ANY(candidate_skills)
        );
    END IF;
    
    -- Calculate experience match (30% weight)
    IF candidate_experience_years >= required_experience_years THEN
        experience_match_score := 100;
    ELSE
        experience_match_score := (candidate_experience_years * 100 / GREATEST(required_experience_years, 1));
    END IF;
    
    -- Combine scores
    total_score := (skills_match_score * 0.7 + experience_match_score * 0.3)::INTEGER;
    
    -- Cap at 100
    RETURN LEAST(total_score, 100);
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE job_matches IS 'AI-generated job matches for candidates';
COMMENT ON TABLE career_paths IS 'Career progression recommendations';
COMMENT ON TABLE market_intelligence IS 'Job market data and trends';
COMMENT ON TABLE skills_database IS 'Standardized skills database with market data';