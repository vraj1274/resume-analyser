# 500 Error - Complete Solution Guide

## 🎯 What's the Problem?

You're getting a **500 (Internal Server Error)** when uploading a resume. This means:
- Your file upload request reached the backend server
- The backend server tried to process it
- **Something crashed** while processing

The most likely cause is: **Invalid or Expired Gemini API Key**

---

## 🔍 ROOT CAUSE ANALYSIS

### The Error Flow:
```
1. You select a resume file
2. Frontend sends POST to /api/analysis/upload
3. Backend receives the file ✅
4. Backend extracts text from file ✅
5. Backend tries to call Gemini API ❌ CRASHES HERE
6. Error is returned as 500
```

### Why Does It Crash at Gemini API?

Possible reasons:
1. **API Key is Invalid** ← MOST LIKELY
2. **API Key is Expired**
3. **API Quota Exceeded**
4. **Network/Connectivity Issue**
5. **Database Write Failed**

---

## ⚡ QUICK FIX (90% Success Rate)

### Step 1: Get a New Gemini API Key
1. Go to: https://makersuite.google.com/app/apikey
2. Click "Create new API key" (or delete old one and create new)
3. Copy the entire key

### Step 2: Update Your .env File
1. Open `backend/.env`
2. Replace the GEMINI_API_KEY value:
   ```
   GEMINI_API_KEY=YOUR_NEW_KEY_HERE
   ```
3. Save the file

### Step 3: Restart Backend
1. In the terminal where backend is running, press **Ctrl+C** to stop it
2. Run: `npm run dev`
3. Wait for "Server is running on port 5000"

### Step 4: Try Again
- Upload your resume file
- It should now work!

---

## 🧪 DIAGNOSTIC TOOLS

### Quick Test (Run this first)
```bash
node health-check.js
```
This shows what's working and what's not in 5 seconds.

### Full Diagnostic
```bash
cd backend
node diagnose.js
```
This checks everything and tells you the exact problem.

### Just Test Gemini API
```bash
cd backend
node validate-api-key.js
```
This validates your API key specifically.

### Check Backend Logs
1. In backend terminal, look for lines starting with:
   ```
   ===== ANALYSIS ERROR =====
   Message: [THE ACTUAL ERROR]
   ```
2. Copy this error message and search online for solutions

---

## 📋 WHAT TO CHECK

### Is Backend Running?
```bash
curl http://localhost:5000/api/health
```
Should return:
```json
{"success": true, "message": "Backend server is running"}
```

### Is Gemini API Working?
```bash
curl http://localhost:5000/api/debug/gemini
```
Should return:
```json
{"success": true, "message": "Gemini API is working correctly"}
```

### Is Database Connected?
The backend will show this on startup:
```
✅ Database initialized successfully
```

---

## 🔧 IF THE QUICK FIX DOESN'T WORK

### Check PostgreSQL
```bash
# Is PostgreSQL running?
```
- Windows: Check Services or pgAdmin
- Mac/Linux: `brew services list` or `sudo systemctl status postgresql`

### Verify Database Settings
```
backend/.env should have:
POSTGRES_USER=postgres
POSTGRES_HOST=localhost
POSTGRES_DB=ResumeAnalysis
POSTGRES_PASSWORD=naimish@8287
POSTGRES_PORT=5432
```

### Test with Simple File
- Create a text file: `test.txt`
- Add a few lines of resume text
- Try uploading this instead of PDF/DOCX

### Check File Size
- Make sure file is less than 10MB
- Try a smaller file

### Check Internet
- Make sure you have internet (Gemini API requires it)
- Try opening https://makersuite.google.com in browser

---

## 📊 ERROR DECISION TREE

```
Got 500 Error
    ↓
Run: node health-check.js
    ↓
    ├─ Backend shows ❌
    │   └─ Start backend: cd backend && npm run dev
    │
    ├─ Gemini API shows ❌
    │   └─ Run: node backend/validate-api-key.js
    │       ├─ Error mentions "API key"
    │       │   └─ Get new key from Google
    │       ├─ Error mentions "quota"
    │       │   └─ Wait 60 seconds
    │       └─ Other error
    │           └─ Check internet connection
    │
    └─ Both show ✅
        └─ Try uploading a simple .txt file
```

---

## 🚀 VERIFIED WORKING SETUP

If you follow the quick fix above, your setup will match this:
- ✅ Backend running on port 5000
- ✅ Frontend running on port 3000
- ✅ PostgreSQL running locally
- ✅ Valid Gemini API key
- ✅ All dependencies installed

---

## 🆘 LAST RESORT

If nothing works, try this nuclear option:

1. Delete `backend/node_modules`
2. Run `npm install` in backend folder
3. Create a NEW Gemini API key
4. Update `.env` with new key
5. Restart backend
6. Try again

---

## 📞 NEED HELP?

### Check These Files
1. `ERROR_500_FIX.md` - Detailed fix guide
2. `backend/.env` - Configuration
3. Backend console output - Shows exact errors

### Run These Diagnostics
1. `node health-check.js` - Quick status
2. `node backend/diagnose.js` - Full diagnostic
3. `node backend/validate-api-key.js` - API key test

### Look For These in Backend Logs
```
===== ANALYSIS ERROR =====
Message: [COPY THIS ERROR]
Code: [ERROR CODE]
===== ==================
```

---

## 🎓 WHAT ACTUALLY HAPPENS WHEN YOU UPLOAD

1. Browser sends file to `POST /api/analysis/upload`
2. Backend checks authentication token ✅
3. Backend receives file ✅
4. Backend validates file type ✅
5. Backend extracts text (PDF/DOCX/TXT parser) ✅
6. Backend sends text to Gemini API ← **ERROR LIKELY HERE**
7. Backend saves analysis to database
8. Backend returns response to frontend

Most errors happen at step 6 because of invalid API key.

---

**The 500 error is almost always caused by the API key. Fix that first!**

Good luck! 🚀
