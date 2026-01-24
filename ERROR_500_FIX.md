# 500 Internal Server Error - Root Cause Analysis

## What's Causing the Error?

You're getting a **500 (Internal Server Error)** when trying to upload a resume file. This means the backend server is crashing while processing your request.

### Most Common Causes (In Order of Likelihood)

#### 1. **INVALID or EXPIRED Gemini API Key** ⚠️ MOST LIKELY
- Your API key in `.env` might be invalid
- The API key might be expired
- The API key might have special restrictions

**How to fix:**
1. Go to: https://makersuite.google.com/app/apikey
2. Delete the old key
3. Create a NEW API key
4. Update `backend/.env`:
   ```
   GEMINI_API_KEY=your_new_key_here
   ```
5. Restart the backend server
6. Try uploading again

#### 2. **Gemini API Quota Exceeded**
- You've made too many API requests in a short time
- The free tier has rate limits

**How to fix:**
- Wait 60 seconds and try again
- Check your usage: https://console.cloud.google.com
- Consider upgrading to a paid plan

#### 3. **Database Connection Failed**
- PostgreSQL server is not running
- Database credentials are wrong
- Database doesn't exist

**How to fix:**
1. Make sure PostgreSQL is running
2. Verify credentials in `backend/.env`:
   ```
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=naimish@8287
   POSTGRES_HOST=localhost
   POSTGRES_PORT=5432
   ```
3. Ensure database exists

#### 4. **File Processing Error**
- The uploaded file can't be read
- The file is corrupted
- Unsupported file type

**How to fix:**
- Try uploading a simple `.txt` file with just 2-3 lines of text
- Make sure file is not corrupted
- Only PDF, DOCX, and TXT are supported

---

## How to Diagnose the Exact Problem

### Quick Diagnostic Test

Run this command in the `backend` folder:

```bash
node diagnose.js
```

This will check:
- ✅ Environment variables
- ✅ Node dependencies
- ✅ Gemini API key validity
- ✅ Database connection

### Check Backend Server Logs

1. Open a terminal in the `backend` folder
2. Run: `npm run dev`
3. Try uploading a resume file in the browser
4. **Look at the terminal output** - it will show the exact error

The logs will show something like:
```
===== ANALYSIS ERROR =====
Message: [ACTUAL ERROR HERE]
Code: [ERROR CODE]
===== ==================
```

### Test Gemini API Only

If you want to test just the Gemini API:

```bash
node validate-api-key.js
```

This will tell you if your API key is valid.

---

## Error Messages & What They Mean

| Backend Error | Meaning | Solution |
|---|---|---|
| `GEMINI_API_KEY is not configured` | API key missing from .env | Add GEMINI_API_KEY to backend/.env |
| `invalid API key` | API key is wrong or expired | Get new key from Google AI Studio |
| `quota exceeded` | Too many API requests | Wait or upgrade plan |
| `ECONNREFUSED` | Can't connect to database | Start PostgreSQL |
| `password authentication failed` | Wrong DB password | Check POSTGRES_PASSWORD in .env |
| `does not exist` | Database not created | Create database in PostgreSQL |
| `network error` | Internet connectivity issue | Check internet connection |

---

## Step-by-Step Fix Guide

### If you get "Failed to analyze resume":

1. **First**, run the diagnostic:
   ```bash
   cd backend
   node diagnose.js
   ```

2. **Check the output** - it will tell you exactly what's wrong

3. **Fix based on the error:**
   - If API key error → Update GEMINI_API_KEY
   - If DB error → Check PostgreSQL is running
   - If network error → Check internet

4. **Restart the backend:**
   ```bash
   npm run dev
   ```

5. **Try uploading again**

---

## Still Not Working?

If the diagnostic passes but you still get 500 error:

1. Make sure you're uploading a valid resume file
2. Try with a simple `.txt` file first
3. Check the backend terminal for error messages
4. Make sure the file is not too large (max 10MB)

---

## Commands to Remember

```bash
# Run diagnostic test
node backend/diagnose.js

# Validate API key
node backend/validate-api-key.js

# Check health of backend
curl http://localhost:5000/api/health

# Check Gemini API
curl http://localhost:5000/api/debug/gemini

# Start backend in debug mode
cd backend && npm run dev
```

---

## Getting New API Keys

### For Gemini API:
- Go to: https://makersuite.google.com/app/apikey
- Click "Create new API key"
- Copy and paste into `backend/.env`

### For PostgreSQL Help:
- Docs: https://www.postgresql.org/docs/
- Windows installer: https://www.enterprisedb.com/downloads/postgres-postgresql-downloads
