# Authentication System Guide

## Overview
This resume analysis application implements a strict authentication system that requires users to be registered in the database before accessing the portal. The system uses JWT (JSON Web Tokens) for secure authentication and session management.

## Features

### 🔐 Strict Authentication Requirements
- **User Registration**: Users must sign up with valid information before accessing the portal
- **Database Validation**: All user data is stored in PostgreSQL database with proper validation
- **Password Security**: Passwords are hashed using bcrypt before storage
- **JWT Tokens**: Secure token-based authentication with expiration
- **Protected Routes**: Only authenticated users can access the analyze functionality

### 🛡️ Security Features
- Password hashing with bcrypt
- JWT token expiration (24 hours)
- Token verification on each protected request
- Input validation and sanitization
- Secure error handling without exposing sensitive information

## Backend Implementation

### Database Schema
```sql
CREATE TABLE userdata (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### API Endpoints

#### POST `/api/auth/signup`
- **Purpose**: Register a new user
- **Validation**: 
  - Name, email, and password are required
  - Email format validation
  - Password minimum 6 characters
  - Duplicate email check
- **Response**: JWT token and user data on success
- **Error Handling**: Specific error messages for different failure scenarios

#### POST `/api/auth/login`
- **Purpose**: Authenticate existing user
- **Validation**:
  - Email and password required
  - Email format validation
  - User existence check
  - Password verification
- **Response**: JWT token and user data on success
- **Error Handling**: Clear error messages for invalid credentials

#### GET `/api/auth/verify`
- **Purpose**: Verify JWT token validity
- **Headers**: `Authorization: Bearer <token>`
- **Response**: User data if token is valid
- **Error Handling**: Token expiration and invalidity handling

### Middleware
- **authMiddleware**: Protects routes requiring authentication
- **Token Verification**: Validates JWT tokens on protected endpoints
- **Error Responses**: Consistent error format with specific error codes

## Frontend Implementation

### Authentication Context
- **AuthProvider**: Manages global authentication state
- **Token Storage**: Secure localStorage management
- **Automatic Token Verification**: Validates tokens on app load
- **Session Management**: Handles login/logout functionality

### Protected Routes
- **ProtectedRoute Component**: Wraps components requiring authentication
- **Automatic Redirects**: Redirects unauthenticated users to login
- **Return URL**: Remembers intended destination after login

### User Experience Features
- **Loading States**: Visual feedback during authentication
- **Error Messages**: Clear, user-friendly error displays
- **Success Feedback**: Confirmation messages for successful operations
- **Form Validation**: Client-side validation before API calls
- **Responsive Design**: Mobile-friendly authentication forms

## Error Handling

### Backend Error Types
- `MISSING_FIELDS`: Required fields not provided
- `INVALID_EMAIL_FORMAT`: Email format validation failed
- `WEAK_PASSWORD`: Password doesn't meet requirements
- `USER_EXISTS`: Email already registered
- `USER_NOT_FOUND`: User doesn't exist in database
- `INVALID_PASSWORD`: Password doesn't match
- `TOKEN_EXPIRED`: JWT token has expired
- `INVALID_TOKEN`: JWT token is invalid
- `SERVER_ERROR`: Internal server error

### Frontend Error Handling
- Network error detection and user feedback
- Specific error message display
- Automatic error clearing on form interaction
- Loading state management

## Setup Instructions

### Backend Setup
1. Install dependencies: `npm install`
2. Set up PostgreSQL database
3. Create `.env` file with required environment variables:
   ```
   POSTGRES_USER=your_username
   POSTGRES_HOST=localhost
   POSTGRES_DB=resume_analysis_db
   POSTGRES_PASSWORD=your_password
   POSTGRES_PORT=5432
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```
4. Start server: `npm run dev`

### Frontend Setup
1. Install dependencies: `npm install`
2. Start development server: `npm run dev`
3. Ensure backend is running on port 5000

## Usage Flow

### New User Registration
1. User visits signup page
2. Fills out registration form
3. Frontend validates input
4. Backend validates and stores user data
5. JWT token generated and returned
6. User automatically logged in
7. Redirected to analyze page

### Existing User Login
1. User visits login page
2. Enters email and password
3. Frontend validates input
4. Backend verifies credentials against database
5. JWT token generated if valid
6. User logged in and redirected to intended page

### Protected Access
1. User attempts to access protected route
2. System checks for valid authentication
3. If authenticated: Access granted
4. If not authenticated: Redirected to login with return URL

## Security Best Practices

### Implemented
- ✅ Password hashing with bcrypt
- ✅ JWT token expiration
- ✅ Input validation and sanitization
- ✅ Secure error handling
- ✅ HTTPS in production (recommended)
- ✅ Environment variable protection

### Recommendations
- Use HTTPS in production
- Implement rate limiting for auth endpoints
- Add password complexity requirements
- Consider implementing refresh tokens
- Add account lockout after failed attempts
- Regular security audits

## Troubleshooting

### Common Issues
1. **Database Connection**: Ensure PostgreSQL is running and credentials are correct
2. **JWT Secret**: Must be set in environment variables
3. **CORS Issues**: Backend CORS is configured for frontend communication
4. **Token Expiration**: Tokens expire after 24 hours, user must re-login

### Debug Steps
1. Check browser console for frontend errors
2. Check server logs for backend errors
3. Verify database connection
4. Confirm environment variables are set
5. Test API endpoints directly with tools like Postman

## Future Enhancements

### Planned Features
- Password reset functionality
- Email verification
- Two-factor authentication
- Social login integration
- User profile management
- Session management improvements

---

**Note**: This authentication system is designed to be strict and secure. Users must have valid database records to access the portal, ensuring only registered users can use the resume analysis features.
