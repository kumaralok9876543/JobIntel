# Dashboard Fix - Troubleshooting Guide

## Quick Console Test Commands

Open the browser DevTools (F12) and paste these commands in the console to test the APIs:

### Test 1: Get Job Matches
```javascript
const token = localStorage.getItem('token');
fetch('/api/ai/matches?limit=5&skip=0', {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log('Matches:', d))
.catch(e => console.error('Error:', e));
```

Expected response:
```json
{
  "matches": [...],
  "pagination": { "total": X, "limit": 5, "skip": 0, "pages": X }
}
```

### Test 2: Get Applications
```javascript
const token = localStorage.getItem('token');
const userId = 'YOUR_USER_ID'; // Get from localStorage or user state
fetch(`/api/applications?userId=${userId}`, {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log('Applications:', d))
.catch(e => console.error('Error:', e));
```

Expected response: Array of applications

### Test 3: Get User Data
```javascript
const token = localStorage.getItem('token');
const userId = 'YOUR_USER_ID';
fetch(`/api/users/${userId}`, {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log('User:', d))
.catch(e => console.error('Error:', e));
```

Expected response: User object with profileCompletion field

## What Changed in Dashboard

### Before ❌
```typescript
// Called non-existent endpoint
const statsRes = await fetch(`/api/users/${user?.id}/stats`, { headers });
// Missing skip parameter
const matchesRes = await fetch('/api/ai/matches?limit=5', { headers });
// Expected different response format
const matchesData = matchesRes.ok ? await matchesRes.json() : [];
setJobMatches(matchesData.matches || []);
```

### After ✅
```typescript
// Calls correct endpoint with both parameters
const matchesRes = await fetch('/api/ai/matches?limit=5&skip=0', { headers });

// Handles pagination response correctly
const matchesData = matchesRes.ok ? await matchesRes.json() : { matches: [], pagination: { total: 0 } };
setJobMatches(matchesData.matches || []);

// Gets profile data from correct endpoint
const userRes = await fetch(`/api/users/${user?.id}`, { headers });
const userData = userRes.ok ? await userRes.json() : null;
profileCompletion = userData.profileCompletion || 0;

// Better error handling
try { /* API call */ } catch (err) {
  console.warn('Failed to fetch:', err);
  // Continue with other fetches instead of stopping
}
```

## Common Issues & Solutions

### Issue: Still Seeing 400 Bad Request on /api/ai/matches
**Solution**: 
- Ensure you have uploaded a resume first (matches require resume embedding)
- Check console for warning: "No resume found. Please upload a resume first."
- Go to Profile → Resume and upload your resume

### Issue: Still Seeing 404 on /api/users/{id}/stats
**Solution**:
- This endpoint doesn't exist - we fixed the code to use `/api/users/{id}` instead
- Verify the new code is deployed (clear cache: Ctrl+Shift+Delete)
- Check browser Network tab - should see successful responses

### Issue: NaN in Status Badge
**Solution**:
- This was caused by undefined status field
- Fixed by adding type checking and default values
- Should now show proper status like "In Review" or "Pending"

### Issue: Dashboard Still Shows Mock Data
**Solution**:
- Make sure you're logged in with a real account
- Verify token is valid in localStorage
- Check Network tab to see if requests are failing
- Use console test commands above to debug

## Frontend Code Changes

### File: `/frontend/src/pages/DashboardPage.tsx`

**Interface Update**: JobMatch now correctly matches backend response
```typescript
interface JobMatch {
  matchId: string;
  jobId: string;
  job?: {
    title: string;
    company: string;
    location?: string;
    description?: string;
  };
  score: number;
  matchedAt: string;
}
```

**Fetch Logic**: Now handles all three API endpoints correctly
- `/api/ai/matches?limit=5&skip=0` → Uses `matchesData.matches`
- `/api/applications?userId={id}` → Uses array directly
- `/api/users/{id}` → Uses `userData.profileCompletion`

**Error Handling**: Individual try-catch for each API call
- If one fails, others continue
- Logs console warnings for debugging
- Shows user toast only if all fail
- Displays appropriate empty states

## Deployment Notes

✅ **No Backend Changes Needed**
- Backend API endpoints are working correctly
- No code changes required on backend
- Just frontend updates

✅ **Frontend Builds Successfully**
- 2588 modules compiled
- No TypeScript errors
- Ready to deploy

✅ **Next Steps**
1. Deploy frontend with these changes
2. Test dashboard with real data
3. Monitor console for any errors
4. Use console test commands if issues arise

## Performance Notes

- **Auto-refresh**: 30 seconds (configurable in useEffect)
- **API calls**: 3 parallel calls (matches, applications, user data)
- **Error tolerance**: Each API call independent - one failure doesn't block others
- **Loading state**: Shows spinner during initial load
- **Refresh button**: Manual refresh available anytime

## Questions?

Check the Network tab in DevTools:
1. Click to dashboard page
2. Open DevTools → Network tab
3. Look for requests to `/api/ai/matches`, `/api/applications`, `/api/users/...`
4. Check response status codes and data
5. Use console commands above to test individually
