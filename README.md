# Resume Analysis Project

A full-stack application that analyzes resumes using AI (Gemini API) to provide comprehensive insights about candidates.

## Features

- **File Upload**: Support for PDF, DOCX, and TXT resume files
- **AI Analysis**: Powered by Google's Gemini API for intelligent resume analysis
- **Comprehensive Reports**: Detailed analysis including skills, experience, education, and recommendations
- **Modern UI**: Built with React, Vite, and Tailwind CSS
- **Real-time Processing**: Direct analysis without database storage
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- Axios for API calls
- Lucide React for icons

### Backend
- Node.js
- Express.js
- Multer for file uploads
- Google Gemini AI API
- PDF and DOCX text extraction

## Prerequisites

- Node.js (v16 or higher)
- Google Gemini API key

## Installation

1. **Clone and navigate to the project directory**
   ```bash
   cd "resume analysis"
   ```

2. **Install dependencies for all parts**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_api_key_here
   NODE_ENV=development
   ```

## Getting Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key and add it to your `.env` file

## Running the Application

### Development Mode
To run both frontend and backend together:
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend development server on http://localhost:3000

### Production Mode
1. Build the frontend:
   ```bash
   npm run build
   ```

2. Start the production server:
   ```bash
   npm start
   ```

## API Endpoints

- `POST /api/analysis/upload` - Upload and analyze a resume (returns analysis directly)

## Usage

1. Open the application in your browser
2. Upload a resume file (PDF, DOCX, or TXT)
3. Wait for the AI analysis to complete
4. Review the comprehensive analysis results
5. The analysis is processed in real-time without any database storage

## Analysis Features

The AI analysis provides:

- **Overview**: Summary and career level assessment
- **Skills**: Technical and soft skills identification
- **Experience**: Years of experience, roles, and companies
- **Education**: Degree and institution information
- **Recommendations**: Strengths, weaknesses, and improvement suggestions
- **Score**: Overall resume quality rating

## File Support

- **PDF**: Resume files in PDF format
- **DOCX**: Microsoft Word documents
- **TXT**: Plain text files
- **Size Limit**: Maximum 10MB per file

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
