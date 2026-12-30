import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ApplicationStatus, JobStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';

const router = Router();

const createApplicationSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
  resumeId: z.string().optional().nullable(),
  coverLetter: z.string().trim().max(4000).optional().nullable(),
  expectedSalary: z.coerce.number().int().min(0).optional().nullable(),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
  recruiterNotes: z.string().trim().max(2000).optional().nullable(),
  interviewDate: z.string().optional().nullable(),
});

const applicationInclude = {
  job: {
    select: {
      id: true,
      title: true,
      slug: true,
      location: true,
      workMode: true,
      employmentType: true,
      salaryMin: true,
      salaryMax: true,
      salaryCurrency: true,
      category: true,
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          logoInitials: true,
          brandColor: true,
          location: true,
          verified: true,
        },
      },
    },
  },
  candidate: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      avatarUrl: true,
      candidateProfile: {
        select: {
          headline: true,
          location: true,
          skills: true,
          experienceYears: true,
          bio: true,
          portfolioUrl: true,
          linkedinUrl: true,
          githubUrl: true,
          education: true,
          workExperience: true,
        },
      },
    },
  },
  resume: {
    select: {
      id: true,
      fileName: true,
      fileSize: true,
      mimeType: true,
      uploadedAt: true,
    },
  },
} satisfies Prisma.JobApplicationInclude;

router.post(
  '/',
  authenticate,
  authorize('CANDIDATE'),
  validateBody(createApplicationSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { jobId, resumeId, coverLetter, expectedSalary } = req.body as z.infer<
        typeof createApplicationSchema
      >;

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        select: { id: true, status: true, title: true },
      });

      if (!job) throw new AppError('Job listing not found.', 404, 'JOB_NOT_FOUND');
      if (job.status !== JobStatus.ACTIVE) {
        throw new AppError('This job is no longer accepting applications.', 400, 'JOB_CLOSED');
      }

      const duplicate = await prisma.jobApplication.findUnique({
        where: { jobId_candidateId: { jobId, candidateId: req.user!.id } },
        select: { id: true },
      });
      if (duplicate) {
        throw new AppError(
          'You have already applied for this position.',
          409,
          'DUPLICATE_APPLICATION'
        );
      }

      let validResumeId: string | null = null;
      if (resumeId) {
        const resume = await prisma.resume.findFirst({
          where: { id: resumeId, candidateId: req.user!.id },
          select: { id: true },
        });
        if (!resume) {
          throw new AppError('Selected resume not found.', 404, 'RESUME_NOT_FOUND');
        }
        validResumeId = resume.id;
      } else {
        const primary = await prisma.resume.findFirst({
          where: { candidateId: req.user!.id },
          orderBy: [{ isPrimary: 'desc' }, { uploadedAt: 'desc' }],
          select: { id: true },
        });
        validResumeId = primary?.id ?? null;
      }

      const application = await prisma.jobApplication.create({
        data: {
          jobId,
          candidateId: req.user!.id,
          resumeId: validResumeId,
          coverLetter: coverLetter || null,
          expectedSalary: expectedSalary ?? null,
          status: ApplicationStatus.PENDING,
        },
        include: applicationInclude,
      });

      return res.status(201).json({
        success: true,
        message: 'Application submitted successfully.',
        data: application,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as ApplicationStatus | undefined;
    const jobId = (req.query.jobId as string)?.trim();
    const q = (req.query.q as string)?.trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const where: Prisma.JobApplicationWhereInput = {};

    if (req.user!.role === 'CANDIDATE') {
      where.candidateId = req.user!.id;
    } else if (req.user!.role === 'RECRUITER') {
      where.job = {
        OR: [
          { recruiterId: req.user!.id },
          ...(req.user!.recruiterCompanyId ? [{ companyId: req.user!.recruiterCompanyId }] : []),
        ],
      };
    }

    if (status && Object.values(ApplicationStatus).includes(status)) {
      where.status = status;
    }
    if (jobId) {
      where.jobId = jobId;
    }
    if (q) {
      where.AND = [
        {
          OR: [
            { job: { title: { contains: q, mode: 'insensitive' } } },
            { job: { company: { name: { contains: q, mode: 'insensitive' } } } },
            { candidate: { fullName: { contains: q, mode: 'insensitive' } } },
            { candidate: { email: { contains: q, mode: 'insensitive' } } },
          ],
        },
      ];
    }

    const [applications, total] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        include: applicationInclude,
        orderBy: { appliedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.jobApplication.count({ where }),
    ]);

    return res.json({
      success: true,
      data: applications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await prisma.jobApplication.findUnique({
      where: { id: req.params.id },
      include: {
        ...applicationInclude,
        job: {
          select: {
            ...applicationInclude.job.select,
            recruiterId: true,
            companyId: true,
          },
        },
      },
    });

    if (!application) {
      throw new AppError('Application not found.', 404, 'APPLICATION_NOT_FOUND');
    }

    const canAccess =
      req.user!.role === 'ADMIN' ||
      application.candidateId === req.user!.id ||
      application.job.recruiterId === req.user!.id ||
      (req.user!.recruiterCompanyId &&
        application.job.companyId === req.user!.recruiterCompanyId);

    if (!canAccess) {
      throw new AppError('You do not have permission to view this application.', 403, 'FORBIDDEN');
    }

    return res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id/status',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  validateBody(updateStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status, recruiterNotes, interviewDate } = req.body as z.infer<
        typeof updateStatusSchema
      >;

      const existing = await prisma.jobApplication.findUnique({
        where: { id: req.params.id },
        include: {
          job: { select: { recruiterId: true, companyId: true } },
        },
      });

      if (!existing) {
        throw new AppError('Application not found.', 404, 'APPLICATION_NOT_FOUND');
      }

      const canManage =
        req.user!.role === 'ADMIN' ||
        existing.job.recruiterId === req.user!.id ||
        (req.user!.recruiterCompanyId && existing.job.companyId === req.user!.recruiterCompanyId);

      if (!canManage) {
        throw new AppError(
          'You can only update applicants for your own company jobs.',
          403,
          'FORBIDDEN'
        );
      }

      const updated = await prisma.jobApplication.update({
        where: { id: req.params.id },
        data: {
          status,
          recruiterNotes: recruiterNotes !== undefined ? recruiterNotes : existing.recruiterNotes,
          interviewDate:
            interviewDate !== undefined
              ? interviewDate
                ? new Date(interviewDate)
                : null
              : existing.interviewDate,
        },
        include: applicationInclude,
      });

      return res.json({
        success: true,
        message: `Application status updated to ${status}.`,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
