const { GoogleGenerativeAI } = require('@google/generative-ai');
const MockGeminiService = require('./mockGeminiService');

class GeminiService {
  constructor() {
    // Check if API key is valid (not placeholder)
    const apiKey = process.env.GEMINI_API_KEY;
    this.useMock = !apiKey || 
                   apiKey === 'your_gemini_api_key_here' || 
                   apiKey.trim() === '' ||
                   apiKey.length < 20;
    
    if (this.useMock) {
      console.warn('⚠️  WARNING: Using MOCK Gemini Service');
      console.warn('⚠️  Configure a valid GEMINI_API_KEY in backend/.env for AI analysis');
      console.warn('⚠️  Get your key at: https://aistudio.google.com/app/apikey');
      this.mockService = new MockGeminiService();
    } else {
      try {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        console.log('✅ Using real Gemini AI Service');
      } catch (error) {
        console.error('Failed to initialize Gemini AI, falling back to mock service');
        this.useMock = true;
        this.mockService = new MockGeminiService();
      }
    }
  }

  async analyzeResume(resumeText) {
    // Use mock service if API key is not configured
    if (this.useMock) {
      console.log('📝 Using mock analysis service');
      return await this.mockService.analyzeResume(resumeText);
    }
    
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured in environment variables');
      }
      
      if (!resumeText || resumeText.trim().length === 0) {
        throw new Error('No resume text provided for analysis');
      }

      console.log('Starting resume analysis...');
      const prompt = `
        Please analyze the following resume and provide a comprehensive evaluation. 
        Please respond ONLY with valid JSON format (no markdown, no code blocks) with the following structure:
        
        {
          "summary": "Brief overview of the candidate",
          "skills": ["skill1", "skill2", "skill3"],
          "experience": {
            "years": "X years",
            "roles": ["role1", "role2"],
            "companies": ["company1", "company2"]
          },
          "education": {
            "degree": "degree name",
            "institution": "institution name",
            "graduationYear": "year"
          },
          "strengths": ["strength1", "strength2"],
          "weaknesses": ["weakness1", "weakness2"],
          "recommendations": ["recommendation1", "recommendation2"],
          "overallScore": "X/10",
          "keyHighlights": ["highlight1", "highlight2"],
          "technicalSkills": ["tech1", "tech2"],
          "softSkills": ["soft1", "soft2"],
          "careerLevel": "entry/mid/senior/executive",
          "suitableRoles": ["role1", "role2"],
          "missingSkills": ["skill1", "skill2"],
          "skillMatchPercentage": 85,
          "experienceRelevancePercentage": 90,
          "resumeQualityScore": 8.5,
          "jobDescriptionMatchPercentage": 75,
          "projectRelevanceScore": 8.0,
          "roleFitClassification": "Backend",
          "dynamicAttributes": {
            "certifications": ["cert1"],
            "cloudTools": ["tool1"],
            "languages": ["lang1"]
          }
        }
        
        Resume text:
        ${resumeText}
        
        Please provide a detailed and honest analysis. If any information is missing or unclear, indicate that in your response.
      `;

      console.log('Sending request to Gemini API...');
      const result = await this.model.generateContent(prompt);
      
      if (!result) {
        throw new Error('No response received from Gemini API');
      }

      const response = result.response;
      
      if (!response) {
        throw new Error('Invalid response object from Gemini API');
      }

      let text = response.text();
      console.log('Raw Gemini response:', text);
      
      // Clean the response
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      
      // Try to parse the JSON response
      try {
        const parsed = JSON.parse(text);
        console.log('Successfully parsed Gemini response');
        return parsed;
      } catch (parseError) {
        console.warn('Failed to parse JSON, attempting to extract JSON object...');
        
        // Try to extract JSON from the response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            const extracted = JSON.parse(jsonMatch[0]);
            console.log('Successfully extracted and parsed JSON from response');
            return extracted;
          } catch (extractError) {
            console.error('Failed to parse extracted JSON:', extractError.message);
          }
        }
        
        // If JSON parsing fails, return a structured response with the raw text
        console.warn('Returning fallback response due to JSON parsing failure');
        return {
          summary: "Analysis completed but response format was unexpected",
          rawResponse: text.substring(0, 500),
          skills: [],
          experience: { years: "Unknown", roles: [], companies: [] },
          education: { degree: "Unknown", institution: "Unknown", graduationYear: "Unknown" },
          strengths: [],
          weaknesses: [],
          recommendations: [],
          overallScore: "N/A",
          keyHighlights: [],
          technicalSkills: [],
          softSkills: [],
          careerLevel: "Unknown",
          suitableRoles: [],
          missingSkills: [],
          skillMatchPercentage: 0,
          experienceRelevancePercentage: 0,
          resumeQualityScore: 0,
          jobDescriptionMatchPercentage: 0,
          projectRelevanceScore: 0,
          roleFitClassification: "Other",
          dynamicAttributes: {
            certifications: [],
            cloudTools: [],
            languages: []
          }
        };
      }
    } catch (error) {
      console.error('Gemini API Error:', error.message);
      
      // Always fall back to mock service on any API error
      console.warn('⚠️  API error detected, falling back to MOCK service');
      console.warn('⚠️  Get a valid key at: https://aistudio.google.com/app/apikey');
      
      // Fall back to mock service
      if (!this.mockService) {
        this.mockService = new MockGeminiService();
      }
      
      // Mark as using mock for future calls
      this.useMock = true;
      
      return await this.mockService.analyzeResume(resumeText);
    }
  }
}

module.exports = GeminiService;
