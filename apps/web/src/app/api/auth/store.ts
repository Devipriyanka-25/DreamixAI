/**
 * In-memory user store for development
 * This is shared between signup and login endpoints
 */

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

// Global in-memory store
let users = new Map<string, User>();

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
  return newUser;
}

export function findUserByEmail(email: string) {
  const normalizedEmail = normalizeEmail(email);
  const user = users.get(normalizedEmail);
  if (user) {
    console.log(`[Auth] Found user: ${normalizedEmail}`);
  } else {
    console.log(`[Auth] User not found: ${normalizedEmail}, available: ${Array.from(users.keys()).join(', ')}`);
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

export function resetStore() {
  users.clear();
}
