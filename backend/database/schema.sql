-- Function to create resume_analysis table if it doesn't exist
CREATE OR REPLACE FUNCTION create_resume_analysis_table()
RETURNS void AS $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'resume_analysis') THEN
        CREATE TABLE resume_analysis (
            id SERIAL PRIMARY KEY,
            user_id INTEGER REFERENCES userdata(id) ON DELETE CASCADE,
            file_name VARCHAR(255) NOT NULL,
            file_data BYTEA NOT NULL,
            file_type VARCHAR(100) NOT NULL,
            gemini_response JSONB NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
        
        -- Create index for faster lookups
        CREATE INDEX idx_resume_analysis_user_id ON resume_analysis(user_id);
    END IF;
END;
$$ LANGUAGE plpgsql;