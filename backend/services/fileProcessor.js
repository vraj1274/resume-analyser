const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

class FileProcessor {
  static async extractTextFromPDF(buffer) {
    try {
      const data = await pdfParse(buffer);
      // console.log(data.text);
      return data.text;

    } catch (error) {
      throw new Error(`Error extracting text from PDF: ${error.message}`);
    }
  }

  static async extractTextFromDocx(buffer) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      // console.log(result.value);
      return result.value;
    } catch (error) {
      throw new Error(`Error extracting text from DOCX: ${error.message}`);
    }
  }

  static async extractTextFromFile(file) {
    const { originalname, mimetype, buffer } = file;
    
    switch (mimetype) {
      case 'application/pdf':
        return await this.extractTextFromPDF(buffer);
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return await this.extractTextFromDocx(buffer);
      case 'text/plain':
        return buffer.toString('utf-8');
      default:
        throw new Error(`Unsupported file type: ${mimetype}`);
    }
  }

  static validateFile(file) {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error('Only PDF, DOCX, and TXT files are allowed');
    }
    
    if (file.size > maxSize) {
      throw new Error('File size must be less than 10MB');
    }
    
    return true;
  }
}

module.exports = FileProcessor;
