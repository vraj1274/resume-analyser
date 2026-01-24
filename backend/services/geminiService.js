const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }

  async analyzeResume(resumeText) {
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
          "missingSkills": ["skill1", "skill2"]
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
          missingSkills: []
        };
      }
    } catch (error) {
      console.error('Gemini API Error:', error);
      console.error('Error details:', error.message);
      console.error('Error status:', error.status);
      console.error('Error code:', error.code);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      
      // Check for specific API errors
      if (error.message.includes('API_KEY') || error.message.includes('invalid API')) {
        throw new Error('Gemini API key is invalid or not configured');
      }
      
      if (error.message.includes('429') || error.message.includes('quota') || error.message.includes('RESOURCE_EXHAUSTED')) {
        throw new Error('Gemini API quota exceeded. Please try again later.');
      }
      
      if (error.message.includes('UNAUTHENTICATED') || error.message.includes('401')) {
        throw new Error('Gemini API authentication failed. Please check your API key.');
      }
      
      if (error.message.includes('network') || error.message.includes('ECONNREFUSED')) {
        throw new Error('Network error: Unable to reach Gemini API. Please check your internet connection.');
      }
      
      if (error.message.includes('timeout') || error.message.includes('DEADLINE_EXCEEDED')) {
        throw new Error('Request timeout: Gemini API took too long to respond. Please try again.');
      }
      
      // Generic error fallback
      throw new Error(`Failed to analyze resume: ${error.message}`);
    }
  }
}

module.exports = GeminiService;
