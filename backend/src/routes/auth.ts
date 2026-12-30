import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { env } from '../config/env';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { cookieOptions, signToken } from '../utils/jwt';
import { AppError } from '../utils/errors';
import { getInitials, uniqueSlug } from '../utils/slug';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Za-z]/, 'Password must include at least one letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
  role: z.enum(['CANDIDATE', 'RECRUITER']).default('CANDIDATE'),
  phone: z.string().trim().max(30).optional(),
  companyName: z.string().trim().max(120).optional(),
  companyIndustry: z.string().trim().max(80).optional(),
  companyLocation: z.string().trim().max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100)
    .regex(/[A-Za-z]/, 'New password must include at least one letter')
    .regex(/[0-9]/, 'New password must include at least one number'),
});

const BRAND_COLORS = ['#172B4D', '#3478F6', '#0F4C81', '#1D4ED8', '#0E7490', '#334155'];

router.post(
  '/register',
  validateBody(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { fullName, email, password, role, phone, companyName, companyIndustry, companyLocation } =
        req.body as z.infer<typeof registerSchema>;

      const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
      if (existing) {
        throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const created = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            fullName,
            email,
            passwordHash,
            role: role as UserRole,
            phone: phone || null,
            lastLoginAt: new Date(),
          },
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            avatarUrl: true,
            phone: true,
            isActive: true,
            createdAt: true,
          },
        });

        let companyId: string | null = null;

        if (role === 'CANDIDATE') {
          await tx.candidateProfile.create({
            data: { userId: user.id },
          });
        } else if (role === 'RECRUITER') {
          if (companyName && companyName.trim().length >= 2) {
            const color = BRAND_COLORS[Math.floor(Math.random() * BRAND_COLORS.length)];
            const company = await tx.company.create({
              data: {
                name: companyName.trim(),
                slug: uniqueSlug(companyName),
                logoInitials: getInitials(companyName),
                brandColor: color,
                industry: companyIndustry?.trim() || 'Technology',
                description: `${companyName.trim()} is hiring top talent on CareerHub.`,
                location: companyLocation?.trim() || 'Remote',
              },
            });
            companyId = company.id;
          }

          await tx.recruiterProfile.create({
            data: {
              userId: user.id,
              companyId,
            },
          });
        }

        return { ...user, recruiterCompanyId: companyId };
      });

      const token = signToken({ sub: created.id, role: created.role, email: created.email });
      res.cookie(env.COOKIE_NAME, token, cookieOptions);

      return res.status(201).json({
        success: true,
        message: 'Account created successfully.',
        data: { user: created, token },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  validateBody(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body as z.infer<typeof loginSchema>;

      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          fullName: true,
          role: true,
          avatarUrl: true,
          phone: true,
          isActive: true,
          recruiterProfile: {
            select: {
              companyId: true,
              title: true,
              company: {
                select: { id: true, name: true, slug: true, logoInitials: true, brandColor: true },
              },
            },
          },
        },
      });

      if (!user) {
        throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
      }

      if (!user.isActive) {
        throw new AppError(
          'Your account has been deactivated. Please contact support.',
          403,
          'ACCOUNT_DISABLED'
        );
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      const token = signToken({ sub: user.id, role: user.role, email: user.email });
      res.cookie(env.COOKIE_NAME, token, cookieOptions);

      const safeUser = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        isActive: user.isActive,
        recruiterCompanyId: user.recruiterProfile?.companyId ?? null,
        company: user.recruiterProfile?.company ?? null,
      };

      return res.json({
        success: true,
        message: 'Signed in successfully.',
        data: { user: safeUser, token },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(env.COOKIE_NAME, { path: '/' });
  return res.json({ success: true, message: 'Signed out successfully.' });
});

router.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        avatarUrl: true,
        phone: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        recruiterProfile: {
          select: {
            title: true,
            department: true,
            companyId: true,
            company: {
              select: { id: true, name: true, slug: true, logoInitials: true, brandColor: true, verified: true },
            },
          },
        },
        candidateProfile: {
          select: {
            headline: true,
            location: true,
            skills: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found.', 404, 'NOT_FOUND');
    }

    return res.json({
      success: true,
      data: {
        user: {
          ...user,
          recruiterCompanyId: user.recruiterProfile?.companyId ?? null,
          company: user.recruiterProfile?.company ?? null,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/password',
  authenticate,
  validateBody(changePasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: { id: true, passwordHash: true },
      });
      if (!user) throw new AppError('User not found.', 404, 'NOT_FOUND');

      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        throw new AppError('Current password is incorrect.', 400, 'INVALID_PASSWORD');
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash },
      });

      return res.json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
