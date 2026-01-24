# Database Setup Guide

## Issues Fixed

1. **ES Module Import Error**: Fixed the import/export syntax in `backend/config/db.js` to use CommonJS
2. **Database Connection**: Added proper database initialization
3. **Table Creation**: Ensured tables are created when the server starts

## Setup Instructions

### 1. Install PostgreSQL
Make sure PostgreSQL is installed and running on your system.

### 2. Create Environment Variables
Create a `.env` file in the `backend` directory with the following content:

```env
# Database Configuration
POSTGRES_USER=postgres
POSTGRES_HOST=localhost
POSTGRES_DB=resume_analysis
POSTGRES_PASSWORD=your_password_here
POSTGRES_PORT=5432

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here

# Gemini AI API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 3. Create Database
Create the database in PostgreSQL:
```sql
CREATE DATABASE resume_analysis;
```

### 4. Test Database Connection
Run the database test script:
```bash
cd backend
npm run test-db
```

### 5. Start the Server
```bash
cd backend
npm start
```

## What Was Fixed

1. **Import/Export Syntax**: Changed ES6 imports to CommonJS requires in `db.js`
2. **Database Initialization**: The server now properly initializes the database and creates tables
3. **Error Handling**: Added proper error handling for database connections

## Database Tables

The application creates the following table:
- `userdata`: Stores user information (id, name, email, password, created_at)

## Troubleshooting

If you still see connection errors:
1. Make sure PostgreSQL is running
2. Check your database credentials in the `.env` file
3. Ensure the database `resume_analysis` exists
4. Run `npm run test-db` to test the connection
