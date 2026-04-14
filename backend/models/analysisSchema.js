/**
 * Analysis Schema - Defines the structure of resume analysis data
 * This is used for validation and documentation purposes
 * No database storage - data is processed and returned directly
 */

class AnalysisSchema {
  constructor() {
    this.schema = {
      fileName: {
        type: 'string',
        required: true,
        description: 'Name of the uploaded file'
      },
      fileSize: {
        type: 'number',
        required: true,
        description: 'Size of the uploaded file in bytes'
      },
      extractedText: {
        type: 'string',
        required: true,
        description: 'Raw text extracted from the resume file'
      },
      analysis: {
        type: 'object',
        required: true,
        properties: {
          summary: {
            type: 'string',
            description: 'Brief overview of the candidate'
          },
          skills: {
            type: 'array',
            items: { type: 'string' },
            description: 'List of skills identified'
          },
          experience: {
            type: 'object',
            properties: {
              years: {
                type: 'string',
                description: 'Total years of experience'
              },
              roles: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of job roles'
              },
              companies: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of companies worked for'
              }
            }
          },
          education: {
            type: 'object',
            properties: {
              degree: {
                type: 'string',
                description: 'Degree obtained'
              },
              institution: {
                type: 'string',
                description: 'Educational institution'
              },
              graduationYear: {
                type: 'string',
                description: 'Year of graduation'
              }
            }
          },
          strengths: {
            type: 'array',
            items: { type: 'string' },
            description: 'List of candidate strengths'
          },
          weaknesses: {
            type: 'array',
            items: { type: 'string' },
            description: 'Areas for improvement'
          },
          recommendations: {
            type: 'array',
            items: { type: 'string' },
            description: 'Recommendations for the candidate'
          },
          overallScore: {
            type: 'string',
            description: 'Overall resume score (e.g., "8/10")'
          },
          keyHighlights: {
            type: 'array',
            items: { type: 'string' },
            description: 'Key highlights of the resume'
          },
          technicalSkills: {
            type: 'array',
            items: { type: 'string' },
            description: 'Technical skills identified'
          },
          softSkills: {
            type: 'array',
            items: { type: 'string' },
            description: 'Soft skills identified'
          },
          careerLevel: {
            type: 'string',
            description: 'Career level (entry/mid/senior/executive)'
          },
          suitableRoles: {
            type: 'array',
            items: { type: 'string' },
            description: 'Suitable job roles for the candidate'
          },
          missingSkills: {
            type: 'array',
            items: { type: 'string' },
            description: 'Skills that could be added to improve the resume'
          },
          skillMatchPercentage: {
            type: 'number',
            description: 'Percentage match of skills (0-100)'
          },
          experienceRelevancePercentage: {
            type: 'number',
            description: 'Percentage relevance of experience (0-100)'
          },
          resumeQualityScore: {
            type: 'number',
            description: 'Overall resume quality score (0-10)'
          },
          jobDescriptionMatchPercentage: {
            type: 'number',
            description: 'Match percentage to ideal job description (0-100)'
          },
          projectRelevanceScore: {
            type: 'number',
            description: 'Score of relevance of projects (0-10)'
          },
          roleFitClassification: {
            type: 'string',
            description: 'Technical classification (e.g., Backend, Frontend, Data, DevOps)'
          },
          dynamicAttributes: {
            type: 'object',
            properties: {
              certifications: { type: 'array', items: { type: 'string' } },
              cloudTools: { type: 'array', items: { type: 'string' } },
              languages: { type: 'array', items: { type: 'string' } }
            },
            description: 'Unstructured attributes dynamically pulled for custom filtering'
          }
        }
      },
      timestamp: {
        type: 'string',
        description: 'ISO timestamp when analysis was performed'
      }
    };
  }

  /**
   * Validate analysis data structure
   * @param {Object} data - Analysis data to validate
   * @returns {Object} - Validation result
   */
  validate(data) {
    const errors = [];
    const warnings = [];

    // Check required fields
    if (!data.fileName) errors.push('fileName is required');
    if (!data.fileSize) errors.push('fileSize is required');
    if (!data.analysis) errors.push('analysis is required');

    // Check analysis structure
    if (data.analysis) {
      if (!data.analysis.summary) warnings.push('summary is missing');
      if (!data.analysis.skills || !Array.isArray(data.analysis.skills)) {
        warnings.push('skills should be an array');
      }
      if (!data.analysis.overallScore) warnings.push('overallScore is missing');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get default analysis structure
   * @returns {Object} - Default analysis structure
   */
  getDefaultStructure() {
    return {
      summary: '',
      skills: [],
      experience: {
        years: '',
        roles: [],
        companies: []
      },
      education: {
        degree: '',
        institution: '',
        graduationYear: ''
      },
      strengths: [],
      weaknesses: [],
      recommendations: [],
      overallScore: '',
      keyHighlights: [],
      technicalSkills: [],
      softSkills: [],
      careerLevel: '',
      suitableRoles: [],
      missingSkills: [],
      skillMatchPercentage: 0,
      experienceRelevancePercentage: 0,
      resumeQualityScore: 0,
      jobDescriptionMatchPercentage: 0,
      projectRelevanceScore: 0,
      roleFitClassification: 'Other',
      dynamicAttributes: {
        certifications: [],
        cloudTools: [],
        languages: []
      }
    };
  }

  /**
   * Format analysis data for response
   * @param {Object} data - Raw analysis data
   * @returns {Object} - Formatted response data
   */
  formatResponse(data) {
    const timestamp = new Date().toISOString();

    return {
      success: true,
      data: {
        fileName: data.fileName || 'Unknown',
        fileSize: data.fileSize || 0,
        analysis: data.analysis || this.getDefaultStructure(),
        extractedText: data.extractedText || '',
        timestamp
      }
    };
  }
}

module.exports = AnalysisSchema;
