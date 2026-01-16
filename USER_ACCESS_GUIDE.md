# 🎯 How Users Access the Professional Resume Upload System

## 🌐 Access Points

### Method 1: From Header Dropdown Menu
```
1. User logged in ✓
2. Click user profile icon in top right
3. Select "Profile & Resume" from dropdown
4. Lands on: /profile/resume
```

### Method 2: From Mobile Menu
```
1. User logged in ✓
2. Click hamburger menu (top right)
3. Scroll down
4. Tap "Profile & Resume"
5. Lands on: /profile/resume
```

### Method 3: Direct URL
```
/profile/resume       → Resume & Skills (Default landing page)
/profile/preferences  → AI Preferences
/profile/account      → Account Settings
```

---

## 📍 Page Structure & Navigation

### Landing Page: Resume & Skills (`/profile/resume`)
```
┌─────────────────────────────────────────────────────────┐
│                 PROFILE DASHBOARD                       │
├────────────────┬──────────────────────────────────────┤
│                │                                      │
│   SIDEBAR      │         MAIN CONTENT                 │
│                │                                      │
│ 📄 Resume ✓   │   Resume & Skills                     │
│ ⚡ AI Prefs    │   ─────────────────                  │
│ 👤 Account    │                                      │
│               │   Upload your resume to enable       │
│ ─────────     │   AI-powered job matching            │
│               │                                      │
│ 🚪 Logout    │   ┌─────────────────────────────────┐│
│               │   │ 📄 Easy Upload                  ││
│               │   │ 🤖 AI Analysis                  ││
│               │   │ ⚡ Smart Matching               ││
│               │   └─────────────────────────────────┘│
│               │                                      │
│               │   ┌─────────────────────────────────┐│
│               │   │  Drag & drop resume here        ││
│               │   │  or click to browse             ││
│               │   │  (PDF, DOCX, Max 5MB)          ││
│               │   └─────────────────────────────────┘│
│               │                                      │
│               │   Currently Uploaded:               │
│               │   📄 resume.pdf                     │
│               │   Updated: Jan 16, 2026             │
│               │   ✓ Ready for job matching          │
│               │   Skills: React, TypeScript, UI...  │
│               │                                      │
└────────────────┴──────────────────────────────────────┘
```

### Page 2: AI Preferences (`/profile/preferences`)
```
User Action: Click "⚡ AI Prefs" in sidebar

Content:
├── AI Matching Toggle (On/Off)
├── Experience Level Dropdown
│   ├── Fresher (0 years)
│   ├── 1-2 years
│   ├── 3-5 years ← User selects
│   ├── 6-10 years
│   └── 10+ years
│
├── Preferred Job Roles (Multi-select)
│   ├── ✓ Frontend Developer
│   ├── ✓ Full Stack Developer
│   ├── Backend Developer
│   ├── Data Scientist
│   └── ... (12 total options)
│
├── "5 role(s) selected" indicator
├── Save Preferences button
│
└── Info boxes:
    ├── 🎯 How Matching Works
    ├── 📊 Match Scoring (0-100)
    ├── 🔔 Notifications
    └── ⚙️ Privacy
```

### Page 3: Account Settings (`/profile/account`)
```
User Action: Click "👤 Account" in sidebar

Sections:
├── Account Information
│   ├── Email: user@example.com [Copy]
│   ├── Name: John Doe
│   ├── Account Type: ✨ Premium
│   ├── Created: January 15, 2026
│   └── Last Login: 5 minutes ago
│
├── Email Preferences
│   ├── ☑ Job Matches
│   ├── ☑ Important Updates
│   └── ☐ Marketing Emails
│   [Save Preferences]
│
├── Security
│   ├── [🔐 Change Password]
│   ├── [🔑 Two-Factor Authentication]
│   └── [📱 Active Sessions]
│
├── Danger Zone
│   ├── [🗑️ Clear Search History]
│   ├── [🚪 Logout from All Devices]
│   └── [❌ Delete Account]
│
└── Help & Support
    └── [Contact Support]
```

---

## 🚀 Complete User Journey

### New User Journey
```
1. User lands on app
2. Clicks "Sign In" or "Get Started"
3. Logs in successfully
4. Lands on Jobs page
5. User clicks dropdown → "Profile & Resume"
6. Lands on /profile/resume page
7. Sees upload area and feature cards
8. Drags resume file or clicks to browse
9. Selects resume.pdf (5MB limit, PDF/DOCX only)
10. Uploads successfully
11. System shows "Processing..."
12. After 3-5 seconds: "Ready for matching!"
13. User sees detected skills displayed
14. User clicks "⚡ AI Prefs" tab
15. Sets experience level: "3-5 years"
16. Selects 5 preferred job roles
17. Enables AI matching toggle
18. Clicks "Save Preferences"
19. System confirms: "Preferences saved!"
20. User can now see matched jobs
```

### Returning User Journey
```
1. User logs in
2. Clicks dropdown → "Profile & Resume"
3. System shows:
   - Current resume file
   - Current preferences
   - Match status
4. User can:
   - Update resume
   - Change preferences
   - View account info
   - Manage notifications
5. User exits and browses matched jobs
```

---

## 🎨 Visual Location Guide

### Where Each Feature Is Located

**Resume Upload** ← First Tab
```
/profile/resume
├── Feature overview cards
├── Drag-and-drop area
├── Uploaded file display
├── Skills preview
└── Delete button
```

**AI Preferences** ← Second Tab
```
/profile/preferences
├── AI toggle switch
├── Experience level
├── Job role selection
├── Save button
└── How it works info
```

**Account Settings** ← Third Tab
```
/profile/account
├── Account info display
├── Email preferences
├── Security options
├── Danger zone
└── Support contact
```

---

## 💡 Key User Actions

### Upload Resume
1. Navigate to `/profile/resume`
2. Drag PDF/DOCX file into upload area OR click "Browse"
3. File uploads (max 5MB)
4. System processes resume (AI extracts skills)
5. Status updates to "Ready for matching"
6. Skills are displayed

### Update Preferences
1. Navigate to `/profile/preferences`
2. Toggle "AI Job Matching" on/off
3. Select experience level from dropdown
4. Click preferred job roles (multi-select)
5. Click "Save Preferences"
6. System confirms save

### Manage Account
1. Navigate to `/profile/account`
2. View email address (click copy icon)
3. Check account type (Free/Premium)
4. Update email preferences
5. Access security settings
6. Delete account in danger zone

### Logout
Option 1: From Profile Page
- Sidebar footer → Click "Logout"

Option 2: From Any Page
- Header dropdown → "Logout"

Option 3: From Mobile
- Hamburger menu → "Logout"

---

## 📱 Mobile Experience

### Mobile Menu Access
```
┌─────────────────────────────┐
│ ☰                           │ ← Click hamburger
├─────────────────────────────┤
│ 📄 Jobs                     │
│ 💼 Pricing                  │
│ ═════════════════════ ← Divider
│ 👤 Dashboard                │
│ 👤 Profile & Resume    ← Our Feature
│ ═════════════════════ ← Divider
│ 🚪 Logout                   │
│ ← Back to Jobs
└─────────────────────────────┘
```

### Mobile Profile Layout
```
Each tap navigates within sidebar
│
├─ Tap "Profile & Resume" → /profile/resume
│  └─ Upload area, skills, etc.
│
├─ Tap "AI Preferences" → /profile/preferences
│  └─ Toggle, roles, experience
│
├─ Tap "Account" → /profile/account
│  └─ Email, preferences, security
│
└─ All pages fully responsive
```

---

## 🔐 Access Control

### Who Can Access Profile Pages?
```
✓ Authenticated users (logged in)
✓ Users with "user" role
✗ Unauthenticated users (redirected to login)
✗ Non-existent routes (404 page shown)
```

### Authentication Required
- All routes under `/profile/*` are protected
- Invalid token = redirected to `/login`
- JWT token checked on every request
- Automatic logout on token expiry

---

## 🎯 Quick Reference

| Feature | URL | Tab/Menu | Access |
|---------|-----|----------|--------|
| Resume Upload | `/profile/resume` | Resume & Skills | Sidebar |
| AI Preferences | `/profile/preferences` | AI Preferences | Sidebar |
| Account Settings | `/profile/account` | Account | Sidebar |
| Default Landing | `/profile` | - | Auto-redirects to resume |

---

## 🌟 What's Available

### User Can Do
✅ Upload resume (PDF/DOCX, max 5MB)
✅ View uploaded resume details
✅ See detected skills
✅ Delete resume
✅ Set experience level
✅ Choose preferred job roles
✅ Toggle AI matching on/off
✅ Save preferences
✅ View account information
✅ Copy email address
✅ Check account type (Free/Premium)
✅ View login history
✅ Update email preferences
✅ Logout

### Coming Soon
⏳ Change password
⏳ Two-factor authentication
⏳ Active sessions management
⏳ Delete account functionality
⏳ Resume download
⏳ Search history management

---

## 📞 Support Resources

**In-App Help**
- Each page has tips and explanatory sections
- Info boxes explain features
- Clear error messages guide users
- Toast notifications confirm actions

**Contact Support**
- "Contact Support" button on Account page
- Help section on each page
- Tooltips on hover for more info

---

## ✨ Professional Features Included

🎨 **Beautiful Sidebar Navigation**
- Just like admin panel
- Professional color scheme
- Active route highlighting
- Collapse/expand functionality

🚀 **Smart File Upload**
- Drag and drop support
- File validation
- Size limits enforced
- Progress indicators

🤖 **AI Matching Setup**
- Easy preference configuration
- Multiple role selection
- Experience level setting
- Clear explanations

👤 **Account Management**
- Complete user information
- Email preferences
- Security settings
- Account deletion option

📱 **Mobile Optimized**
- Responsive design
- Touch-friendly buttons
- Drawer navigation
- Works on all devices

---

## 🎉 Summary

**Where Users Go**: `https://yourapp.com/profile/resume`

**What They See**: 
- Professional sidebar with 3 sections
- Beautiful resume upload interface
- AI matching preferences
- Complete account settings

**How They Navigate**:
- Desktop: Click sidebar items
- Mobile: Tap hamburger menu

**What They Can Do**:
- Upload resume for AI matching
- Configure job preferences
- Manage account settings
- Browse matched jobs

---

**Status**: ✅ Ready for Users
**Date**: January 16, 2026
**Build**: Production Ready
