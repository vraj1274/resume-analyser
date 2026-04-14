// Mock Gemini Service for testing without API key
class MockGeminiService {
  async analyzeResume(resumeText) {
    console.log('Using MOCK Gemini Service (no API key required)');
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Extract some basic info from the resume text
    const words = resumeText.toLowerCase();
    const hasExperience = words.includes('experience') || words.includes('worked');
    const hasEducation = words.includes('education') || words.includes('university') || words.includes('degree');
    const hasSkills = words.includes('skills') || words.includes('technologies');
    
    // Generate a somewhat dynamic mock score
    let baseScore = 5;
    if (resumeText.length > 500) baseScore += 1;
    if (resumeText.length > 1500) baseScore += 1;
    if (hasExperience) baseScore += 1;
    if (hasEducation) baseScore += 1;
    if (hasSkills) baseScore += 1;
    
    const dynamicScore = Math.min(baseScore, 9);

    // Generate a mock analysis
    return {
      candidateName: resumeText.split('\n')[0].substring(0, 50).trim() || "Candidate Name",
      candidateEmail: resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || "candidate@example.com",
      summary: "This is a mock analysis. The candidate appears to have relevant experience and qualifications. To get AI-powered analysis, please configure a valid Gemini API key.",
      skills: [
        "Communication",
        "Problem Solving",
        "Team Collaboration",
        "Technical Skills"
      ],
      experience: {
        years: hasExperience ? "2-5 years" : "Entry Level",
        roles: ["Software Developer", "Engineer"],
        companies: ["Various Companies"]
      },
      education: {
        degree: hasEducation ? "Bachelor's Degree" : "Not specified",
        institution: "Educational Institution",
        graduationYear: "Recent"
      },
      strengths: [
        "Shows initiative and motivation",
        "Demonstrates relevant experience",
        "Good educational background"
      ],
      weaknesses: [
        "Could provide more specific achievements",
        "May benefit from additional certifications"
      ],
      recommendations: [
        "Add more quantifiable achievements",
        "Highlight specific projects and outcomes",
        "Consider obtaining relevant certifications",
        "Configure Gemini API key for detailed AI analysis"
      ],
      overallScore: `${dynamicScore}/10`,
      keyHighlights: [
        "Relevant experience in the field",
        "Strong educational foundation",
        "Demonstrates key competencies"
      ],
      technicalSkills: hasSkills ? [
        "Programming",
        "Software Development",
        "Technical Tools"
      ] : ["Not specified"],
      softSkills: [
        "Communication",
        "Teamwork",
        "Problem Solving"
      ],
      careerLevel: hasExperience ? "mid" : "entry",
      suitableRoles: [
        "Software Developer",
        "Engineer",
        "Technical Specialist"
      ],
      missingSkills: [
        "Specific technical certifications",
        "Leadership experience"
      ],
      mockAnalysis: true,
      note: "This is a mock analysis. Configure GEMINI_API_KEY in backend/.env for AI-powered analysis."
    };
  }
}

module.exports = MockGeminiService;
