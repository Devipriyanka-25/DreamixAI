# Critical Path QA Testing - Manual Walkthrough
## Step-by-Step Interactive Guide

**Start Time:** _______________  
**Environment:** http://localhost:3000  
**Browser:** Chrome/Edge/Firefox (F12 for dev tools)

---

## ✅ CRITICAL PATH 1: Landing Page Load & Navigation

### Step 1️⃣: Open Landing Page
1. Go to: **http://localhost:3000**
2. Wait for page to fully load (should take < 3 seconds)

**VERIFY:**
- [ ] Page displays with gradient background (slate gray)
- [ ] Large hero section visible at top
- [ ] No console errors (F12 → Console tab)
- [ ] Page includes:
  - [ ] AIVidStudio logo/branding
  - [ ] "Hero" section with main headline
  - [ ] "Features" grid section (6 cards)
  - [ ] "Stats" section with metrics
  - [ ] "Use Cases" section
  - [ ] Call-to-action buttons

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 2: Sign Up (New User)

### Step 2️⃣: Navigate to Signup
1. On landing page, click **"Get Started"** button (CTA)
2. Should redirect to: **http://localhost:3000/auth/signup**

**VERIFY:**
- [ ] URL changed to `/auth/signup`
- [ ] Form visible with fields:
  - [ ] Full Name input
  - [ ] Email Address input
  - [ ] Password input (shown as dots)
  - [ ] Create Account button
- [ ] Logo shown at top
- [ ] Text says "Get Started" / "Create your AIVidStudio account"
- [ ] No console errors

**Screenshot location:** _________________

### Step 3️⃣: Fill Signup Form
1. **Full Name:** Enter `John Developer`
2. **Email:** Enter `john@aividstudio.com`
3. **Password:** Enter `SecurePass123` (>= 8 chars, 1 uppercase, 1 number)
4. **Confirm Password:** Enter `SecurePass123`

**VERIFY (as you type):**
- [ ] Password strength indicator appears under password field
- [ ] Shows "strong" (green) for `SecurePass123`
- [ ] Fields accept input normally
- [ ] No validation errors appear while typing

**Screenshot location:** _________________

### Step 4️⃣: Submit Signup Form
1. Click **"Create Account"** button
2. Watch the button state

**VERIFY:**
- [ ] Button shows loading state (might say "Creating..." or show spinner)
- [ ] Form is disabled (can't click again)
- [ ] After 1-2 seconds: **Page shows success message:**
  ```
  ✓ Account created successfully! Please log in.
  ```
- [ ] Success message has green background
- [ ] Form clears
- [ ] Page auto-redirects to login page after 2-3 seconds

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 3: Log In (Existing User)

### Step 5️⃣: Login Page Loads
- After signup, should be at: **http://localhost:3000/auth/login**
- OR go there manually

**VERIFY:**
- [ ] URL is `/auth/login`
- [ ] Green success banner showing: "✓ Account created successfully! Please log in."
- [ ] Login form visible with:
  - [ ] Email Address input
  - [ ] Password input
  - [ ] Sign In button
  - [ ] "Forgot?" link
  - [ ] Sign up link at bottom

**Screenshot location:** _________________

### Step 6️⃣: Fill Login Form
**Method A: Using new account (just created)**
1. Email: `john@aividstudio.com`
2. Password: `SecurePass123`

**OR Method B: Using test account (pre-populated)**
1. Email: `test@example.com`
2. Password: `TestPassword123`

**VERIFY:**
- [ ] Inputs accept text
- [ ] Password shows as dots/bullets
- [ ] No validation errors while typing

**Screenshot location:** _________________

### Step 7️⃣: Submit Login Form
1. Click **"Sign In"** button

**VERIFY (watch the browser console with F12 → Console open):**
- [ ] Console shows: `[Login] Form submitted with: {email: '...', password: '***'}`
- [ ] Console shows: `[Login] Sending login request...`
- [ ] Button changes to loading state: "⏳ Signing in..."
- [ ] After 1-2 seconds, console shows: `[Login] Response received: 200`
- [ ] Console shows: `[Login] Redirecting to dashboard...`
- [ ] Page redirects to: **http://localhost:3000/dashboard**

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 4: Dashboard Access

### Step 8️⃣: Verify Dashboard
- Should be at: **http://localhost:3000/dashboard**

**VERIFY:**
- [ ] URL is `/dashboard`
- [ ] Sidebar visible on LEFT side (dark background) with:
  - [ ] AIVidStudio logo
  - [ ] Menu items:
    - [ ] 📊 Dashboard
    - [ ] 📹 History
    - [ ] ⚙️ Settings
  - [ ] Logout button at bottom (🚪)
- [ ] Main content area on RIGHT with:
  - [ ] "Dashboard" heading
  - [ ] "Welcome back!" subheading
  - [ ] 4 stat cards showing:
    - [ ] Total Videos: 24
    - [ ] Credits Used: 480
    - [ ] Total Duration: 2h 45m
    - [ ] Credits Remaining: 520
  - [ ] "Recent Videos" section showing 3 sample videos
  - [ ] "Quick Create" panel
  - [ ] "Credits" info card with gradient background
- [ ] No console errors

**Screenshot location:** _________________

### Step 9️⃣: Test Navigation
1. Click **"Settings"** in sidebar
   - Should go to `/dashboard/settings`
   - Sidebar still visible
   - Click back or use sidebar to return

2. Click **"History"** in sidebar
   - Should go to `/dashboard/history`
   - Sidebar still visible
   - Click back or use sidebar to return

3. Click **"Dashboard"** in sidebar
   - Should return to `/dashboard`

**VERIFY:**
- [ ] All navigation links work
- [ ] URL changes correctly
- [ ] Sidebar persists on all pages
- [ ] Can navigate between pages smoothly

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 5: Logout & Session Clear

### Step 🔟: Perform Logout
1. On dashboard, look at sidebar
2. Scroll down to bottom if needed
3. Click **"Logout"** button (🚪)

**VERIFY (watch console):**
- [ ] Console shows: `[Auth] Processing logout`
- [ ] Button responds to click
- [ ] Page redirects to: **http://localhost:3000** (home)
- [ ] Session cookie is cleared (auth_session removed)
- [ ] No errors in console

**Screenshot location:** _________________

### Step 1️⃣1️⃣: Verify Session Cleared
1. Try to go directly to: **http://localhost:3000/dashboard**
2. Should redirect to login page automatically

**VERIFY:**
- [ ] URL changes from `/dashboard` to `/auth/login`
- [ ] Dashboard data NOT visible
- [ ] Login form shown
- [ ] Console shows redirect logs

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 6: Re-Login & Session Persistence

### Step 1️⃣2️⃣: Login Again
1. On login page, enter credentials:
   - Email: `test@example.com`
   - Password: `TestPassword123`
2. Click **"Sign In"**

**VERIFY:**
- [ ] Successfully redirects to dashboard
- [ ] Session restored
- [ ] Dashboard content loads

**Screenshot location:** _________________

### Step 1️⃣3️⃣: Test Page Refresh
1. On dashboard, press **F5** (refresh page)
2. Wait for page to reload

**VERIFY:**
- [ ] Page reloads
- [ ] Still on `/dashboard` (session cookie preserved)
- [ ] NOT redirected to login
- [ ] Dashboard content intact
- [ ] Sidebar present

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 7: Responsive Design Check

### Step 1️⃣4️⃣: Test Mobile View
1. Press **F12** to open Developer Tools
2. Click device toggle (top-left of DevTools)
3. Select **iPhone 12** or **Pixel 5**
4. Navigate through all pages:
   - [ ] Landing page
   - [ ] Signup form
   - [ ] Login form
   - [ ] Dashboard

**VERIFY:**
- [ ] All text readable (no tiny fonts)
- [ ] No horizontal scroll needed
- [ ] Buttons clickable and sized appropriately
- [ ] Sidebar collapses/shows toggle on mobile
- [ ] Forms stack vertically
- [ ] Images/cards responsive

**Screenshot location:** _________________

### Step 1️⃣5️⃣: Test Tablet View
1. In DevTools, select **iPad** or **Galaxy Tab**
2. Check same pages

**VERIFY:**
- [ ] Layout adapts properly
- [ ] Content readable
- [ ] Grid layouts adjust (2 columns for tablets)

**Screenshot location:** _________________

### Step 1️⃣6️⃣: Test Desktop View
1. Set DevTools to full desktop width (1920px)
2. Check same pages

**VERIFY:**
- [ ] Full layout visible
- [ ] No awkward spacing
- [ ] All features accessible

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## ✅ CRITICAL PATH 8: Error Handling

### Step 1️⃣7️⃣: Test Invalid Login
1. Go to: **http://localhost:3000/auth/login**
2. Enter:
   - Email: `wrong@example.com`
   - Password: `WrongPass123`
3. Click "Sign In"

**VERIFY:**
- [ ] Red error banner shows: "✕ Invalid email or password"
- [ ] NOT redirected to dashboard
- [ ] Form remains visible for retry
- [ ] Console shows attempt (no 500 error)

**Screenshot location:** _________________

### Step 1️⃣8️⃣: Test Duplicate Signup
1. Go to: **http://localhost:3000/auth/signup**
2. Try to signup with email that already exists:
   - Email: `test@example.com` (pre-existing)
   - Password: `TestPassword123`
3. Click "Create Account"

**VERIFY:**
- [ ] Red error banner shows: "✕ Email already registered"
- [ ] Form stays on signup
- [ ] Can retry with different email

**Screenshot location:** _________________

**Result:** ✅ PASS / ❌ FAIL / 🟡 ISSUES

**Notes:** ___________________________________________________________________________

---

## CONSOLE VALIDATION (F12 → Console Tab)

Open DevTools Console and check for these issues:

**❌ RED FLAGS (Critical - Must Fix):**
- [ ] Any RED error messages
- [ ] "Cannot find module" errors
- [ ] "undefined is not a function" errors
- [ ] Network 500 errors
- [ ] Uncaught errors

**🟡 YELLOW FLAGS (Warnings - Review):**
- [ ] Deprecated warnings
- [ ] `console.warn()` messages
- [ ] Performance hints

**✅ EXPECTED (Green - Good):**
- [ ] `[Auth Store] Initialized with test user...`
- [ ] `[Login] Form submitted with...`
- [ ] `[Auth] Login successful...`
- [ ] Network 200/201 responses

**Screenshot location:** _________________

---

## NETWORK VALIDATION (F12 → Network Tab)

1. Open DevTools
2. Go to **Network** tab
3. Clear network log
4. Perform login flow

**VERIFY API Calls:**
- [ ] `POST /api/auth/login` → Status **200**
- [ ] `GET /api/users/profile` → Status **200**
- [ ] All responses include user data

**Screenshot location:** _________________

---

## FINAL SUMMARY

### ✅ Must Pass (All Critical Paths)
- [ ] Landing page loads correctly
- [ ] Signup creates new account
- [ ] Login with credentials works
- [ ] Dashboard loads after login
- [ ] Navigation works between pages
- [ ] Logout clears session
- [ ] Protected routes enforce authentication
- [ ] Responsive design works
- [ ] No console errors
- [ ] API endpoints respond with 200/201

### 🟡 Should Check
- [ ] Page load times (< 3 seconds)
- [ ] Button hover effects
- [ ] Form validation messages
- [ ] Error message styling

---

## TEST REPORT

| Critical Path | Status | Time Started | Time Completed | Duration |
|---------------|--------|--------------|-----------------|----------|
| 1. Landing Page | ☐ Pass | ____________ | ____________ | ______ |
| 2. Signup | ☐ Pass | ____________ | ____________ | ______ |
| 3. Login | ☐ Pass | ____________ | ____________ | ______ |
| 4. Dashboard | ☐ Pass | ____________ | ____________ | ______ |
| 5. Logout | ☐ Pass | ____________ | ____________ | ______ |
| 6. Re-login | ☐ Pass | ____________ | ____________ | ______ |
| 7. Responsive | ☐ Pass | ____________ | ____________ | ______ |
| 8. Error Handling | ☐ Pass | ____________ | ____________ | ______ |

---

## ISSUES ENCOUNTERED

| Step | Issue | Type | Severity | Resolution |
|------|-------|------|----------|-----------|
| | | | | |
| | | | | |

---

## SIGN-OFF

**Tester Name:** _________________________  
**Date:** ________________________________  
**Start Time:** __________ **End Time:** __________  
**Total Duration:** ____________________  

**Overall Result:**
- ☐ ✅ **ALL PASS** - Application ready for Phase 5
- ☐ 🟡 **PASS WITH ISSUES** - Issues listed above, can proceed with noted items
- ☐ ❌ **FAIL** - Critical issues present, requires fixes before proceeding

**Recommendation:**
_________________________________________________________________
_________________________________________________________________

---
