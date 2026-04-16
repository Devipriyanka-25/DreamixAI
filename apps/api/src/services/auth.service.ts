/**
 * Authentication service
 * @description Handles user signup, login, password reset, and email verification
 */

import bcryptjs from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { SignupInput, LoginInput, UpdateProfileInput } from '../validators/auth.schema';
import {
  ConflictError,
  AuthenticationError,
  NotFoundError,
  ValidationError,
} from '../utils/errors';
import logger from '../utils/logger';

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Sign up a new user
   */
  async signup(data: SignupInput) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(data.password, 10);

    try {
      // Create user
      const user = await this.prisma.user.create({
        data: {
          email: data.email.toLowerCase(),
          name: data.name,
          password: hashedPassword,
          role: 'user',
          credits: 10, // Welcome credits
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      });

      logger.info({ userId: user.id }, 'User registered successfully');

      // Generate verification code (in real app, send via email)
      // For MVP, we'll auto-verify after signup
      await this.prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true },
      });

      return user;
    } catch (error) {
      logger.error({ error }, 'Signup failed');
      throw new Error('Failed to create user');
    }
  }

  /**
   * Login user
   */
  async login(data: LoginInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (!user) {
      // Don't reveal whether email exists for security
      throw new AuthenticationError('Invalid email or password');
    }

    // Check if user is deleted (soft delete)
    if (user.deletedAt) {
      throw new AuthenticationError('Account has been deleted');
    }

    // Verify password
    const isPasswordValid = await bcryptjs.compare(data.password, user.password);

    if (!isPasswordValid) {
      logger.warn({ email: data.email }, 'Invalid password attempt');
      throw new AuthenticationError('Invalid email or password');
    }

    logger.info({ userId: user.id }, 'User logged in successfully');

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
        credits: true,
        subscriptionPlan: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: UpdateProfileInput) {
    const user = await this.getUserById(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // If changing email, check if it's already in use
    if (data.email && data.email !== user.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: data.email.toLowerCase() },
      });

      if (existingUser) {
        throw new ConflictError('Email already in use');
      }
    }

    // If changing password, verify current password
    if (data.newPassword) {
      if (!data.currentPassword) {
        throw new ValidationError('Current password required to change password');
      }

      const currentUser = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!currentUser) {
        throw new NotFoundError('User not found');
      }

      const isPasswordValid = await bcryptjs.compare(
        data.currentPassword,
        currentUser.password
      );

      if (!isPasswordValid) {
        throw new AuthenticationError('Current password is incorrect');
      }
    }

    const hashedNewPassword = data.newPassword
      ? await bcryptjs.hash(data.newPassword, 10)
      : undefined;

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        email: data.email ? data.email.toLowerCase() : undefined,
        password: hashedNewPassword,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
        credits: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    logger.info({ userId }, 'User profile updated');

    return updatedUser;
  }

  /**
   * Delete user account
   */
  async deleteAccount(userId: string) {
    const user = await this.getUserById(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Soft delete
    await this.prisma.user.update({
      where: { id: userId },
      data: { deletedAt: new Date() },
    });

    logger.info({ userId }, 'User account deleted');

    return { success: true };
  }

  /**
   * Verify email (placeholder for email verification logic)
   */
  async verifyEmail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.emailVerified) {
      throw new ValidationError('Email already verified');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { emailVerified: true },
    });

    logger.info({ userId }, 'Email verified');

    return { success: true };
  }
}
