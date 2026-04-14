/**
 * Analytics Service
 * Implements heuristic evaluation for Resume Personality and Section Strength.
 */
class AnalyticsService {
    constructor() {
        this.personalityGroups = {
            leadership: ['managed', 'led', 'organized', 'coordinated', 'supervised', 'directed', 'mentored', 'managed', 'strategic', 'ownership'],
            technical: ['developed', 'built', 'engineered', 'programmed', 'implemented', 'coding', 'software', 'architecture', 'integration', 'deployment'],
            creativity: ['designed', 'created', 'invented', 'conceptualized', 'innovated', 'stylized', 'artistic', 'creative', 'ux', 'ui'],
            communication: ['presented', 'collaborated', 'explained', 'coordinated', 'negotiated', 'facilitated', 'written', 'verbal', 'interpersonal']
        };

        this.sectionKeywords = {
            skills: ['skills', 'technologies', 'technical', 'competencies', 'expertise', 'toolkit'],
            projects: ['projects', 'personal projects', 'independent work', 'portfolio', 'github'],
            experience: ['experience', 'employment', 'work history', 'professional background', 'roles'],
            education: ['education', 'academic', 'degree', 'university', 'college', 'certification']
        };
    }

    /**
     * Detects personality traits based on keyword occurrences.
     * @param {string} text - The resume text.
     * @returns {Object} Normalized scores (0-100).
     */
    detectPersonality(text) {
        const lowerText = text.toLowerCase();
        const scores = {};

        Object.entries(this.personalityGroups).forEach(([trait, keywords]) => {
            let count = 0;
            keywords.forEach(word => {
                const regex = new RegExp(`\\b${word}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) count += matches.length;
            });

            // Simple normalization: 1 match = 20%, max 100%
            // In a real scenario, this would be more complex
            scores[trait] = Math.min(100, count * 20);

            // Ensure a minimum base score for visibility if something matches
            if (count > 0 && scores[trait] < 30) scores[trait] = 30;
            // Default placeholder if zero matches
            if (count === 0) scores[trait] = 10;
        });

        return scores;
    }

    /**
     * Evaluates the strength of resume sections.
     * @param {string} text - The resume text.
     * @returns {Object} Section scores and suggestions.
     */
    evaluateSectionStrength(text) {
        const lowerText = text.toLowerCase();
        const result = {
            scores: {},
            suggestions: {}
        };

        Object.entries(this.sectionKeywords).forEach(([section, keywords]) => {
            let score = 20; // Base score if section found
            const suggestions = [];

            // 1. Check if section title exists
            const hasSectionTitle = keywords.some(k => lowerText.includes(k));
            if (!hasSectionTitle) {
                score = 0;
                suggestions.push(`Missing ${section} section. Please add it.`);
            } else {
                score += 20;

                // 2. Heuristic checks per section
                if (section === 'projects') {
                    if (lowerText.includes('github') || lowerText.includes('bitbucket')) score += 20;
                    else suggestions.push('Add GitHub or portfolio links to showcase your code.');

                    if (lowerText.includes('link') || lowerText.includes('http')) score += 10;

                    if (lowerText.includes('technologies') || lowerText.includes('stack')) score += 10;
                    else suggestions.push('Mention specific technologies used in each project.');
                }

                if (section === 'skills') {
                    const words = lowerText.split(/\s+/).length;
                    if (words > 10) score += 30; // Assuming some density
                    else suggestions.push('Expand your skills list with more technical and soft skills.');

                    if (lowerText.includes('proficient') || lowerText.includes('expert')) score += 10;
                }

                if (section === 'experience') {
                    // Check for bullet points (heuristically looking for common markers)
                    const bulletPoints = (text.match(/[•\-\*]/g) || []).length;
                    if (bulletPoints > 5) score += 30;
                    else suggestions.push('Use bullet points to describe your responsibilities and achievements.');

                    // Check for metrics/numbers
                    if (/\d+%/.test(text) || /\$\d+/.test(text)) score += 10;
                    else suggestions.push('Include measurable results (e.g., % improvement, $ saved).');
                }

                if (section === 'education') {
                    if (lowerText.includes('degree') || lowerText.includes('major') || lowerText.includes('bachelor') || lowerText.includes('master')) score += 30;
                    else suggestions.push('List your degree name and major clearly.');

                    if (lowerText.includes('gpa') || lowerText.includes('honors')) score += 10;
                }
            }

            result.scores[section] = Math.min(100, score);
            result.suggestions[section] = suggestions;
        });

        return result;
    }

    analyze(text) {
        return {
            personality_analysis: this.detectPersonality(text),
            section_strength: this.evaluateSectionStrength(text)
        };
    }
}

module.exports = new AnalyticsService();
