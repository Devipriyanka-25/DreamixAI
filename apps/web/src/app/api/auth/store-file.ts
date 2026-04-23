/**
 * Simple in-memory user store for development
 * Pre-populated with test user on startup
 */

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

// Global store object to persist across requests
globalThis.userStore = globalThis.userStore || new Map<string, User>();
const users = globalThis.userStore as Map<string, User>;

// Initialize with test user (only once on first import)
if (users.size === 0) {
  const testUser: User = {
    id: 'test-user-id',
    name: 'Test User',
    email: 'test@example.com',
    password: 'TestPassword123',
    createdAt: new Date().toISOString(),
  };

  users.set('test@example.com', testUser);
  console.log('[Auth Store] ✅ Initialized with test user: test@example.com / TestPassword123');
  console.log(`[Auth Store] Total users: ${users.size}`);
} else {
  console.log(`[Auth Store] Store already initialized. Users: ${Array.from(users.keys()).join(', ')}`);
}

// Normalize email for consistent lookup
function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function addUser(user: Omit<User, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) {
  const normalizedEmail = normalizeEmail(user.email);
  const newUser: User = {
    id: user.id || Math.random().toString(36).substring(7),
    name: user.name,
    email: normalizedEmail,
    password: user.password.trim(),
    createdAt: user.createdAt || new Date().toISOString(),
  };
  users.set(normalizedEmail, newUser);
  console.log(`[Auth] User registered: ${normalizedEmail}`);
  console.log(`[Auth] Total users in store: ${users.size}`);
  return newUser;
}

export function findUserByEmail(email: string) {
  const normalizedEmail = normalizeEmail(email);
  console.log(`[Auth] Looking for user: ${normalizedEmail}`);
  console.log(`[Auth] Available users: ${Array.from(users.keys()).join(', ')}`);
  
  const user = users.get(normalizedEmail);
  if (user) {
    console.log(`[Auth] ✓ Found user: ${normalizedEmail}`);
  } else {
    console.log(`[Auth] ✗ User not found: ${normalizedEmail}`);
  }
  return user;
}

export function getUserWithoutPassword(email: string) {
  const normalizedEmail = normalizeEmail(email);
  const user = users.get(normalizedEmail);
  if (!user) return null;
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export function userExists(email: string) {
  return users.has(normalizeEmail(email));
}

export function getAllUsers() {
  const result: any[] = [];
  users.forEach((user) => {
    const { password, ...userWithoutPassword } = user;
    result.push(userWithoutPassword);
  });
  return result;
}
