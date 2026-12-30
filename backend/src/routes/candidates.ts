import fs from 'fs';
import path from 'path';
import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ApplicationStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { resumeUpload } from '../middleware/upload';
import { AppError } from '../utils/errors';

const router = Router();

const educationItemSchema = z.object({
  id: z.string().optional(),
  institution: z.string().trim().min(1),
  degree: z.string().trim().min(1),
  field: z.string().trim().optional().default(''),
  startYear: z.string().trim().optional().default(''),
  endYear: z.string().trim().optional().default(''),
  grade: z.string().trim().optional().default(''),
});

const experienceItemSchema = z.object({
  id: z.string().optional(),
  company: z.string().trim().min(1),
  role: z.string().trim().min(1),
  location: z.string().trim().optional().default(''),
  startDate: z.string().trim().optional().default(''),
  endDate: z.string().trim().optional().default(''),
  current: z.boolean().optional().default(false),
  description: z.string().trim().optional().default(''),
});

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional().nullable(),
  headline: z.string().trim().max(160).optional().nullable(),
  bio: z.string().trim().max(2500).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  portfolioUrl: z.string().trim().max(255).optional().nullable(),
  linkedinUrl: z.string().trim().max(255).optional().nullable(),
  githubUrl: z.string().trim().max(255).optional().nullable(),
  skills: z.array(z.string().trim().min(1)).max(40).optional(),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
  expectedSalaryMin: z.coerce.number().int().min(0).optional().nullable(),
  expectedSalaryMax: z.coerce.number().int().min(0).optional().nullable(),
  availability: z.string().trim().max(60).optional().nullable(),
  education: z.array(educationItemSchema).optional(),
  workExperience: z.array(experienceItemSchema).optional(),
});

function calculateProfileCompletion(data: {
  fullName?: string | null;
  phone?: string | null;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  skills?: string[];
  education?: unknown;
  workExperience?: unknown;
  hasResume?: boolean;
}): number {
  const checks = [
    Boolean(data.fullName?.trim()),
    Boolean(data.phone?.trim()),
    Boolean(data.headline?.trim()),
    Boolean(data.bio?.trim()),
    Boolean(data.location?.trim()),
    Boolean(data.skills && data.skills.length > 0),
    Array.isArray(data.education) && data.education.length > 0,
    Array.isArray(data.workExperience) && data.workExperience.length > 0,
    Boolean(data.hasResume),
  ];
  const score = checks.filter(Boolean).length;
  return Math.round((score / checks.length) * 100);
}

router.get(
  '/profile',
  authenticate,
  authorize('CANDIDATE', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          avatarUrl: true,
          candidateProfile: true,
          resumes: { orderBy: [{ isPrimary: 'desc' }, { uploadedAt: 'desc' }] },
        },
      });

      if (!user) throw new AppError('User not found.', 404, 'NOT_FOUND');

      const profile = user.candidateProfile;
      const profileCompletion = calculateProfileCompletion({
        fullName: user.fullName,
        phone: user.phone,
        headline: profile?.headline,
        bio: profile?.bio,
        location: profile?.location,
        skills: profile?.skills,
        education: profile?.education,
        workExperience: profile?.workExperience,
        hasResume: user.resumes.length > 0,
      });

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            avatarUrl: user.avatarUrl,
          },
          profile: profile ?? {
            headline: '',
            bio: '',
            location: '',
            portfolioUrl: '',
            linkedinUrl: '',
            githubUrl: '',
            skills: [],
            experienceYears: 0,
            expectedSalaryMin: null,
            expectedSalaryMax: null,
            availability: 'Immediate',
            education: [],
            workExperience: [],
          },
          resumes: user.resumes,
          profileCompletion,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/profile',
  authenticate,
  authorize('CANDIDATE'),
  validateBody(profileUpdateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof profileUpdateSchema>;

      await prisma.$transaction(async (tx) => {
        if (body.fullName !== undefined || body.phone !== undefined) {
          await tx.user.update({
            where: { id: req.user!.id },
            data: {
              ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
              ...(body.phone !== undefined ? { phone: body.phone || null } : {}),
            },
          });
        }

        const profileData: Prisma.CandidateProfileUpdateInput = {
          ...(body.headline !== undefined ? { headline: body.headline } : {}),
          ...(body.bio !== undefined ? { bio: body.bio } : {}),
          ...(body.location !== undefined ? { location: body.location } : {}),
          ...(body.portfolioUrl !== undefined ? { portfolioUrl: body.portfolioUrl || null } : {}),
          ...(body.linkedinUrl !== undefined ? { linkedinUrl: body.linkedinUrl || null } : {}),
          ...(body.githubUrl !== undefined ? { githubUrl: body.githubUrl || null } : {}),
          ...(body.skills !== undefined ? { skills: body.skills } : {}),
          ...(body.experienceYears !== undefined ? { experienceYears: body.experienceYears } : {}),
          ...(body.expectedSalaryMin !== undefined
            ? { expectedSalaryMin: body.expectedSalaryMin }
            : {}),
          ...(body.expectedSalaryMax !== undefined
            ? { expectedSalaryMax: body.expectedSalaryMax }
            : {}),
          ...(body.availability !== undefined ? { availability: body.availability } : {}),
          ...(body.education !== undefined
            ? { education: body.education as Prisma.InputJsonValue }
            : {}),
          ...(body.workExperience !== undefined
            ? { workExperience: body.workExperience as Prisma.InputJsonValue }
            : {}),
        };

        await tx.candidateProfile.upsert({
          where: { userId: req.user!.id },
          update: profileData,
          create: {
            userId: req.user!.id,
            headline: body.headline || null,
            bio: body.bio || null,
            location: body.location || null,
            portfolioUrl: body.portfolioUrl || null,
            linkedinUrl: body.linkedinUrl || null,
            githubUrl: body.githubUrl || null,
            skills: body.skills ?? [],
            experienceYears: body.experienceYears ?? 0,
            expectedSalaryMin: body.expectedSalaryMin ?? null,
            expectedSalaryMax: body.expectedSalaryMax ?? null,
            availability: body.availability || 'Immediate',
            education: (body.education ?? []) as Prisma.InputJsonValue,
            workExperience: (body.workExperience ?? []) as Prisma.InputJsonValue,
          },
        });
      });

      const updated = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          avatarUrl: true,
          candidateProfile: true,
          resumes: { orderBy: [{ isPrimary: 'desc' }, { uploadedAt: 'desc' }] },
        },
      });

      const profileCompletion = calculateProfileCompletion({
        fullName: updated?.fullName,
        phone: updated?.phone,
        headline: updated?.candidateProfile?.headline,
        bio: updated?.candidateProfile?.bio,
        location: updated?.candidateProfile?.location,
        skills: updated?.candidateProfile?.skills,
        education: updated?.candidateProfile?.education,
        workExperience: updated?.candidateProfile?.workExperience,
        hasResume: (updated?.resumes.length ?? 0) > 0,
      });

      return res.json({
        success: true,
        message: 'Profile updated successfully.',
        data: {
          user: {
            id: updated!.id,
            fullName: updated!.fullName,
            email: updated!.email,
            phone: updated!.phone,
            avatarUrl: updated!.avatarUrl,
          },
          profile: updated!.candidateProfile,
          resumes: updated!.resumes,
          profileCompletion,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  '/dashboard',
  authenticate,
  authorize('CANDIDATE'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const [user, totalApplications, savedJobsCount, interviewsCount, statusBreakdown, recentApps, recentSaved] =
        await Promise.all([
          prisma.user.findUnique({
            where: { id: userId },
            select: {
              fullName: true,
              phone: true,
              candidateProfile: true,
              _count: { select: { resumes: true } },
            },
          }),
          prisma.jobApplication.count({ where: { candidateId: userId } }),
          prisma.savedJob.count({ where: { userId } }),
          prisma.jobApplication.count({
            where: { candidateId: userId, status: ApplicationStatus.INTERVIEW },
          }),
          prisma.jobApplication.groupBy({
            by: ['status'],
            where: { candidateId: userId },
            _count: { id: true },
          }),
          prisma.jobApplication.findMany({
            where: { candidateId: userId },
            include: {
              job: {
                select: {
                  id: true,
                  title: true,
                  location: true,
                  workMode: true,
                  salaryMin: true,
                  salaryMax: true,
                  company: { select: { name: true, logoInitials: true, brandColor: true } },
                },
              },
            },
            orderBy: { updatedAt: 'desc' },
            take: 6,
          }),
          prisma.savedJob.findMany({
            where: { userId },
            include: {
              job: {
                select: {
                  id: true,
                  title: true,
                  location: true,
                  company: { select: { name: true } },
                },
              },
            },
            orderBy: { createdAt: 'desc' },
            take: 4,
          }),
        ]);

      const profileCompletion = calculateProfileCompletion({
        fullName: user?.fullName,
        phone: user?.phone,
        headline: user?.candidateProfile?.headline,
        bio: user?.candidateProfile?.bio,
        location: user?.candidateProfile?.location,
        skills: user?.candidateProfile?.skills,
        education: user?.candidateProfile?.education,
        workExperience: user?.candidateProfile?.workExperience,
        hasResume: (user?._count.resumes ?? 0) > 0,
      });

      const statusCounts = statusBreakdown.reduce<Record<string, number>>((acc, row) => {
        acc[row.status] = row._count.id;
        return acc;
      }, {});

      return res.json({
        success: true,
        data: {
          stats: {
            profileCompletion,
            totalApplications,
            savedJobs: savedJobsCount,
            interviews: interviewsCount,
            resumes: user?._count.resumes ?? 0,
          },
          statusCounts,
          recentApplications: recentApps,
          recentSaved,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  '/resumes',
  authenticate,
  authorize('CANDIDATE'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resumes = await prisma.resume.findMany({
        where: { candidateId: req.user!.id },
        orderBy: [{ isPrimary: 'desc' }, { uploadedAt: 'desc' }],
      });
      return res.json({ success: true, data: resumes });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/resumes',
  authenticate,
  authorize('CANDIDATE'),
  resumeUpload.single('resume'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new AppError('Please attach a PDF, DOC, or DOCX resume file.', 400, 'FILE_REQUIRED');
      }

      const existingCount = await prisma.resume.count({
        where: { candidateId: req.user!.id },
      });

      const resume = await prisma.resume.create({
        data: {
          candidateId: req.user!.id,
          fileName: path.basename(req.file.originalname),
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
          fileSize: req.file.size,
          filePath: req.file.path,
          isPrimary: existingCount === 0,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Resume uploaded successfully.',
        data: resume,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/resumes/:id/primary',
  authenticate,
  authorize('CANDIDATE'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resume = await prisma.resume.findFirst({
        where: { id: req.params.id, candidateId: req.user!.id },
      });
      if (!resume) throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');

      await prisma.$transaction([
        prisma.resume.updateMany({
          where: { candidateId: req.user!.id },
          data: { isPrimary: false },
        }),
        prisma.resume.update({
          where: { id: resume.id },
          data: { isPrimary: true },
        }),
      ]);

      return res.json({ success: true, message: 'Primary resume updated.' });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/resumes/:id',
  authenticate,
  authorize('CANDIDATE'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resume = await prisma.resume.findFirst({
        where: { id: req.params.id, candidateId: req.user!.id },
      });
      if (!resume) throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');

      await prisma.resume.delete({ where: { id: resume.id } });

      if (fs.existsSync(resume.filePath)) {
        fs.unlink(resume.filePath, () => undefined);
      }

      if (resume.isPrimary) {
        const nextResume = await prisma.resume.findFirst({
          where: { candidateId: req.user!.id },
          orderBy: { uploadedAt: 'desc' },
        });
        if (nextResume) {
          await prisma.resume.update({
            where: { id: nextResume.id },
            data: { isPrimary: true },
          });
        }
      }

      return res.json({ success: true, message: 'Resume deleted successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  '/resumes/:id/download',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resume = await prisma.resume.findUnique({
        where: { id: req.params.id },
      });
      if (!resume) throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');

      let authorized =
        req.user!.role === 'ADMIN' || resume.candidateId === req.user!.id;

      if (!authorized && req.user!.role === 'RECRUITER') {
        const matchingApp = await prisma.jobApplication.findFirst({
          where: {
            candidateId: resume.candidateId,
            job: {
              OR: [
                { recruiterId: req.user!.id },
                ...(req.user!.recruiterCompanyId
                  ? [{ companyId: req.user!.recruiterCompanyId }]
                  : []),
              ],
            },
          },
          select: { id: true },
        });
        authorized = Boolean(matchingApp);
      }

      if (!authorized) {
        throw new AppError('You do not have permission to download this resume.', 403, 'FORBIDDEN');
      }

      if (!fs.existsSync(resume.filePath)) {
        throw new AppError('Resume file is missing on server.', 404, 'FILE_MISSING');
      }

      return res.download(resume.filePath, resume.fileName);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
