# Resume Analysis Error Debugging Guide

## Error: "Failed to analyze resume. Please try again later."

This document helps diagnose and fix the analysis error.

### Possible Causes & Solutions

#### 1. Invalid or Expired Gemini API Key
**Symptoms:** Error occurs immediately when trying to analyze
**Solution:**
- Go to https://makersuite.google.com/app/apikey
- Create a new API key
- Update your `backend/.env` file with the new key:
  ```
  GEMINI_API_KEY=your_new_api_key_here
  ```
- Test with: `node backend/test-gemini.js`

#### 2. Gemini API Quota Exceeded
**Symptoms:** Error mentions quota or rate limit (429)
**Solution:**
- Wait 60 seconds and retry
- Check your usage at https://console.cloud.google.com
- Consider upgrading your plan for higher quotas

#### 3. Network/Connectivity Issues
**Symptoms:** Network error or connection timeout
**Solution:**
- Check your internet connection
- Try accessing Google in your browser
- Check if your firewall is blocking Google services

#### 4. File Size Too Large
**Symptoms:** Error after successful text extraction
**Solution:**
- Check the file size (max 10MB)
- Try with a smaller resume file

### Quick Diagnostic Steps

1. **Verify API Key:**
   ```bash
   cd backend
   node test-gemini.js
   ```

2. **Check Backend Logs:**
   - Start the backend: `npm run dev` (in backend folder)
   - Try uploading a file
   - Look for detailed error in the terminal output
   - Copy the error message for reference

3. **Test File Extraction:**
   - Try uploading a simple .txt file with a few lines
   - If it fails on extraction, the issue is with file processing
   - If it passes extraction, the issue is with Gemini API

4. **Check Environment Variables:**
   ```bash
   cd backend
   node -e "console.log('API Key present:', !!process.env.GEMINI_API_KEY); console.log('DB configured:', !!process.env.POSTGRES_DB);"
   ```

### Error Messages & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "GEMINI_API_KEY is not configured" | Missing API key | Add GEMINI_API_KEY to .env |
| "API key is invalid" | Invalid key | Get new key from Google AI Studio |
| "quota exceeded" | Rate limited | Wait or upgrade plan |
| "No response received" | API not responding | Check internet, retry |
| "authentication failed" | API key disabled | Generate new key |
| "Failed to parse JSON" | Bad Gemini response | Retry or contact support |

### Files to Check

- `backend/.env` - Verify GEMINI_API_KEY is set
- `backend/services/geminiService.js` - Contains API logic
- Backend console logs - Run with `NODE_DEBUG=* npm start`

### Contact Support

If the issue persists:
1. Run `node backend/test-gemini.js` and save the full output
2. Check the backend server logs
3. Visit https://support.google.com/gemini/answer for Gemini-specific issues
