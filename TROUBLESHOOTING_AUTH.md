# Authentication Troubleshooting Guide

## Issue: "Error creating user" appears even when user is successfully created

### Root Causes & Solutions

#### 1. **JWT_SECRET Missing**
**Problem**: JWT_SECRET environment variable is not set
**Solution**: 
```bash
# In your backend/.env file, add:
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
```

#### 2. **Database Connection Issues**
**Problem**: PostgreSQL database is not running or connection failed
**Solution**:
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL if not running
sudo systemctl start postgresql

# Verify database connection in your .env file
POSTGRES_USER=your_username
POSTGRES_HOST=localhost
POSTGRES_DB=resume_analysis_db
POSTGRES_PASSWORD=your_password
POSTGRES_PORT=5432
```

#### 3. **Database Table Not Created**
**Problem**: Users table doesn't exist
**Solution**: The table should be created automatically when the server starts. Check server logs for:
```
✅ Users table initialized successfully
```

#### 4. **Port Conflicts**
**Problem**: Backend server not running on expected port
**Solution**:
```bash
# Check if port 5000 is in use
netstat -tulpn | grep :5000

# Kill process if needed
sudo kill -9 <PID>

# Start backend server
cd backend && npm start
```

### Debugging Steps

#### Step 1: Check Server Logs
```bash
cd backend
npm start
```
Look for these messages:
- ✅ Connected to PostgreSQL
- ✅ Users table initialized successfully
- Creating user with email: [email]
- Password hashed successfully
- User created successfully in database: [user data]
- User created successfully: [user data]

#### Step 2: Test Database Connection
```bash
# Connect to PostgreSQL
psql -U your_username -d resume_analysis_db

# Check if table exists
\dt

# Check table structure
\d userdata
```

#### Step 3: Test API Endpoints
```bash
# Test signup endpoint
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "testpassword123"
  }'
```

#### Step 4: Check Environment Variables
```bash
# In backend directory, create .env file with:
POSTGRES_USER=your_username
POSTGRES_HOST=localhost
POSTGRES_DB=resume_analysis_db
POSTGRES_PASSWORD=your_password
POSTGRES_PORT=5432
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

### Common Error Messages & Solutions

#### "JWT_SECRET is not configured"
**Solution**: Add JWT_SECRET to your .env file

#### "Error creating users table"
**Solution**: Check PostgreSQL connection and permissions

#### "User already exists with this email address"
**Solution**: This is expected behavior - try with a different email

#### "Password must be at least 6 characters long"
**Solution**: Use a password with 6+ characters

#### "Please enter a valid email address"
**Solution**: Use a valid email format (e.g., user@example.com)

### Testing Your Setup

#### Run the Test Script
```bash
cd backend
node test-auth.js
```

This will test:
- User signup
- User login
- Token verification

#### Manual Testing
1. Start backend: `cd backend && npm start`
2. Start frontend: `cd frontend && npm run dev`
3. Go to http://localhost:5173/signup
4. Fill out the form and submit
5. Check browser console and server logs

### Expected Success Flow

#### Server Logs (Successful Signup):
```
✅ Connected to PostgreSQL
✅ Users table initialized successfully
Creating user with email: test@example.com
Password hashed successfully
User created successfully in database: { id: 1, name: 'Test User', email: 'test@example.com' }
User created successfully: { id: 1, email: 'test@example.com' }
```

#### Frontend Response:
```json
{
  "success": true,
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Test User",
    "email": "test@example.com"
  }
}
```

### If Issues Persist

1. **Check all environment variables are set**
2. **Verify PostgreSQL is running and accessible**
3. **Check server logs for detailed error messages**
4. **Test API endpoints directly with curl or Postman**
5. **Ensure no firewall is blocking port 5000**
6. **Try restarting both backend and frontend servers**

### Quick Fix Checklist

- [ ] PostgreSQL is running
- [ ] Database credentials are correct in .env
- [ ] JWT_SECRET is set in .env
- [ ] Backend server is running on port 5000
- [ ] No port conflicts
- [ ] Database table exists
- [ ] Environment variables are loaded

### Contact Support

If you're still experiencing issues after following this guide:
1. Check the server logs for specific error messages
2. Verify your environment setup matches the requirements
3. Test with the provided test script
4. Ensure all dependencies are installed correctly
