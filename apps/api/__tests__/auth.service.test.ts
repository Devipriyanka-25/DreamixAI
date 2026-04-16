/**
 * Authentication service tests
 */

import { AuthService } from '../src/services/auth.service';
import { ConflictError, AuthenticationError, ValidationError } from '../src/utils/errors';
import { signupSchema, loginSchema } from '../src/validators/auth.schema';

describe('Auth Service', () => {
  describe('Validation Schemas', () => {
    describe('signupSchema', () => {
      it('should validate correct signup data', () => {
        const validData = {
          email: 'user@example.com',
          name: 'John Doe',
          password: 'Secure123',
          confirmPassword: 'Secure123',
        };

        const result = signupSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });

      it('should reject weak password', () => {
        const invalidData = {
          email: 'user@example.com',
          name: 'John Doe',
          password: 'weak',
          confirmPassword: 'weak',
        };

        const result = signupSchema.safeParse(invalidData);
        expect(result.success).toBe(false);
      });

      it('should reject mismatched passwords', () => {
        const invalidData = {
          email: 'user@example.com',
          name: 'John Doe',
          password: 'Secure123',
          confirmPassword: 'Different123',
        };

        const result = signupSchema.safeParse(invalidData);
        expect(result.success).toBe(false);
      });

      it('should reject invalid email', () => {
        const invalidData = {
          email: 'not-an-email',
          name: 'John Doe',
          password: 'Secure123',
          confirmPassword: 'Secure123',
        };

        const result = signupSchema.safeParse(invalidData);
        expect(result.success).toBe(false);
      });
    });

    describe('loginSchema', () => {
      it('should validate correct login data', () => {
        const validData = {
          email: 'user@example.com',
          password: 'password123',
        };

        const result = loginSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });

      it('should reject invalid email', () => {
        const invalidData = {
          email: 'not-an-email',
          password: 'password123',
        };

        const result = loginSchema.safeParse(invalidData);
        expect(result.success).toBe(false);
      });

      it('should reject empty password', () => {
        const invalidData = {
          email: 'user@example.com',
          password: '',
        };

        const result = loginSchema.safeParse(invalidData);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('Error handling', () => {
    it('should handle ConflictError for duplicate email', () => {
      const error = new ConflictError('Email already registered');
      expect(error.statusCode).toBe(409);
      expect(error.code).toBe('CONFLICT');
      expect(error.message).toBe('Email already registered');
    });

    it('should handle AuthenticationError for invalid credentials', () => {
      const error = new AuthenticationError('Invalid email or password');
      expect(error.statusCode).toBe(401);
      expect(error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should handle ValidationError for invalid input', () => {
      const error = new ValidationError('Invalid input data');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
    });
  });
});
