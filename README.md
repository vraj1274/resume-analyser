# AI Resume Analyzer & ATS Platform

An advanced, AI-powered Applicant Tracking System (ATS) designed to streamline the recruitment process. Built with React (Vite), Node.js (Express), PostgreSQL, and Google Gemini AI.

## 🚀 Features

- **AI-Powered Analysis**: Automatically extracts skills, experience, and calculates ATS scores using Google Gemini AI.
- **Dynamic Recruiter Filters**: Add infinitely customizable AI filters (e.g., specific framework experience) and shortlist instantly.
- **Automated Shortlisting**: The platform automatically shortlists candidates matching strict multi-layered filters and calculates an overall Role Fit classification.
- **Job Posting Management**: Create precise job postings to let AI dynamically match Candidate Resumes against precise Job Descriptions tracking missing and matching skills.
- **Resume Generator**: Candidates get actionable AI-generated recommendations to natively format and optimize their resumes to pass ATS constraints.

## 🛠 Tech Stack

- **Frontend**: React.js, TailwindCSS, Vite
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (pg)
- **AI/LLM**: Google Generative AI (Gemini Flash)

## 🏃‍♂️ Running Locally

1. Create a PostgreSQL database and configure the `.env` settings inside the `/backend` folder.
2. Provide your AI configuration string to `GEMINI_API_KEY` in the `backend/.env`.
3. Open a terminal and run `npm start` inside `backend`.
4. Open a second terminal and run `npm run dev` inside `frontend`.

## 🔒 Authentication Flow
The application requires authenticated JWT Tokens passed via Bearer auth strategies for all Recruiter vs Candidate routing scopes, managed completely securely by the auth middlewares.
