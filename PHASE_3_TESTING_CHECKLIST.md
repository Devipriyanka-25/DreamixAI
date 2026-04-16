/**
 * Manual testing checklist for Phase 3
 * Follow these steps to verify all auth functionality works
 */

# Phase 3: Authentication Testing Checklist

## Prerequisites
- [ ] Docker containers running (postgres, redis, minio)
- [ ] Environment variables configured (.env.local)
- [ ] Database migrations run
- [ ] API and Web servers running

## Signup Flow
- [ ] Navigate to http://localhost:3000/auth/signup
- [ ] Fill in valid signup form
- [ ] Should redirect to dashboard
- [ ] Can see username in top bar
- [ ] DB should have new user record

## Login Flow
- [ ] Logout if already logged in
- [ ] Navigate to http://localhost:3000/auth/login
- [ ] Enter registered email and password
- [ ] Should redirect to dashboard
- [ ] Session persists on page refresh

## Protected Routes
- [ ] Try accessing /dashboard without login - should redirect to /auth/login
- [ ] Try accessing /auth/login while authenticated - should redirect to /dashboard
- [ ] After logout, dashboard should be inaccessible

## User Profile
- [ ] Navigate to /dashboard/settings
- [ ] Should see current user name and email
- [ ] Update name and click save
- [ ] Changes should persist
- [ ] Error message on invalid email (duplicate)

## Credits Display
- [ ] Dashboard should show credits balance
- [ ] New users start with 10 welcome credits
- [ ] Click to view credit history

## Logout
- [ ] Click logout in sidebar
- [ ] Should redirect to home page
- [ ] Session should be cleared
- [ ] Accessing dashboard should require login again

## API Endpoints
### Signup
```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "password": "Password123",
    "confirmPassword": "Password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:3001/api/users/profile \
  -H "Authorization: Bearer <token>"
```

### Update Profile
```bash
curl -X PATCH http://localhost:3001/api/users/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "Updated Name"
  }'
```

### Get Credits
```bash
curl -X GET http://localhost:3001/api/users/credits \
  -H "Authorization: Bearer <token>"
```

## Error Scenarios
- [ ] Signup with existing email - should return 409 Conflict
- [ ] Login with wrong password - should return 401 Unauthorized
- [ ] Access protected endpoint without token - should return 401
- [ ] Access admin endpoint as regular user - should return 403 Forbidden

## Database Verification
```sql
-- Check users created
SELECT id, email, name, role, credits, created_at FROM "User";

-- Check audit logs
SELECT * FROM "AuditLog" ORDER BY created_at DESC LIMIT 10;

-- Check email verified status
SELECT id, email, email_verified FROM "User";
```

## Performance Checks
- [ ] Signup completes in < 2 seconds
- [ ] Login completes in < 1 second
- [ ] Dashboard loads in < 2 seconds
- [ ] Profile update completes in < 1 second
