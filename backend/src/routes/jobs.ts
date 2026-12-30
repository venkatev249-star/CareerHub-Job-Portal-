import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  EmploymentType,
  ExperienceLevel,
  JobStatus,
  Prisma,
  WorkMode,
} from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';
import { uniqueSlug } from '../utils/slug';

const router = Router();

const jobSchema = z.object({
  title: z.string().trim().min(3, 'Job title must be at least 3 characters').max(140),
  description: z.string().trim().min(30, 'Description must be at least 30 characters'),
  responsibilities: z.array(z.string().trim().min(2)).default([]),
  requiredSkills: z.array(z.string().trim().min(1)).default([]),
  qualifications: z.array(z.string().trim().min(2)).default([]),
  benefits: z.array(z.string().trim().min(2)).default([]),
  category: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  workMode: z.nativeEnum(WorkMode).default(WorkMode.HYBRID),
  employmentType: z.nativeEnum(EmploymentType).default(EmploymentType.FULL_TIME),
  experienceLevel: z.nativeEnum(ExperienceLevel).default(ExperienceLevel.MID),
  salaryMin: z.coerce.number().int().min(0),
  salaryMax: z.coerce.number().int().min(0),
  salaryCurrency: z.string().trim().min(3).max(5).default('USD'),
  status: z.nativeEnum(JobStatus).optional(),
  applicationDeadline: z.string().optional().nullable(),
  companyId: z.string().optional(),
  isFeatured: z.boolean().optional(),
}).refine((data) => data.salaryMax >= data.salaryMin, {
  message: 'Maximum salary must be greater than or equal to minimum salary.',
  path: ['salaryMax'],
});

const jobSelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  responsibilities: true,
  requiredSkills: true,
  qualifications: true,
  benefits: true,
  category: true,
  location: true,
  workMode: true,
  employmentType: true,
  experienceLevel: true,
  salaryMin: true,
  salaryMax: true,
  salaryCurrency: true,
  status: true,
  isFeatured: true,
  viewsCount: true,
  applicationDeadline: true,
  createdAt: true,
  updatedAt: true,
  recruiterId: true,
  company: {
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      logoInitials: true,
      brandColor: true,
      industry: true,
      location: true,
      employeeCount: true,
      verified: true,
      website: true,
    },
  },
  _count: {
    select: {
      applications: true,
    },
  },
} satisfies Prisma.JobSelect;

router.get('/categories', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const grouped = await prisma.job.groupBy({
      by: ['category'],
      where: { status: JobStatus.ACTIVE },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });

    const data = grouped.map((g) => ({
      name: g.category,
      count: g._count.id,
    }));

    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get(
  '/mine',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
      const status = req.query.status as JobStatus | undefined;
      const q = (req.query.q as string)?.trim();

      const where: Prisma.JobWhereInput =
        req.user!.role === 'ADMIN'
          ? {}
          : {
              OR: [
                { recruiterId: req.user!.id },
                ...(req.user!.recruiterCompanyId
                  ? [{ companyId: req.user!.recruiterCompanyId }]
                  : []),
              ],
            };

      if (status && Object.values(JobStatus).includes(status)) {
        where.status = status;
      }

      if (q) {
        where.AND = [
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { location: { contains: q, mode: 'insensitive' } },
              { category: { contains: q, mode: 'insensitive' } },
            ],
          },
        ];
      }

      const [jobs, total] = await Promise.all([
        prisma.job.findMany({
          where,
          select: jobSelect,
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.job.count({ where }),
      ]);

      return res.json({
        success: true,
        data: jobs,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string)?.trim();
    const company = (req.query.company as string)?.trim();
    const companyId = (req.query.companyId as string)?.trim();
    const location = (req.query.location as string)?.trim();
    const category = (req.query.category as string)?.trim();
    const experienceLevel = req.query.experienceLevel as ExperienceLevel | undefined;
    const employmentType = req.query.employmentType as EmploymentType | undefined;
    const workMode = req.query.workMode as WorkMode | undefined;
    const salaryMin = req.query.salaryMin ? Number(req.query.salaryMin) : undefined;
    const salaryMax = req.query.salaryMax ? Number(req.query.salaryMax) : undefined;
    const featured = req.query.featured === 'true';
    const sort = (req.query.sort as string) || 'newest';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 9));

    const where: Prisma.JobWhereInput = { status: JobStatus.ACTIVE };

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { company: { name: { contains: q, mode: 'insensitive' } } },
        { requiredSkills: { hasSome: [q] } },
      ];
    }

    if (company) {
      where.company = { name: { contains: company, mode: 'insensitive' } };
    }
    if (companyId) {
      where.companyId = companyId;
    }
    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }
    if (category && category !== 'All') {
      where.category = { equals: category, mode: 'insensitive' };
    }
    if (experienceLevel && Object.values(ExperienceLevel).includes(experienceLevel)) {
      where.experienceLevel = experienceLevel;
    }
    if (employmentType && Object.values(EmploymentType).includes(employmentType)) {
      where.employmentType = employmentType;
    }
    if (workMode && Object.values(WorkMode).includes(workMode)) {
      where.workMode = workMode;
    }
    if (salaryMin !== undefined && !Number.isNaN(salaryMin) && salaryMin > 0) {
      where.salaryMax = { gte: salaryMin };
    }
    if (salaryMax !== undefined && !Number.isNaN(salaryMax) && salaryMax > 0) {
      where.salaryMin = { lte: salaryMax };
    }
    if (featured) {
      where.isFeatured = true;
    }

    let orderBy: Prisma.JobOrderByWithRelationInput[] = [{ createdAt: 'desc' }];
    if (sort === 'salary_desc') orderBy = [{ salaryMax: 'desc' }, { createdAt: 'desc' }];
    if (sort === 'salary_asc') orderBy = [{ salaryMin: 'asc' }, { createdAt: 'desc' }];
    if (sort === 'popular') orderBy = [{ viewsCount: 'desc' }, { createdAt: 'desc' }];
    if (sort === 'featured') orderBy = [{ isFeatured: 'desc' }, { createdAt: 'desc' }];

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        select: jobSelect,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.job.count({ where }),
    ]);

    let savedIds = new Set<string>();
    let appliedIds = new Set<string>();

    if (req.user && jobs.length > 0) {
      const jobIds = jobs.map((j) => j.id);
      const [saved, applied] = await Promise.all([
        prisma.savedJob.findMany({
          where: { userId: req.user.id, jobId: { in: jobIds } },
          select: { jobId: true },
        }),
        prisma.jobApplication.findMany({
          where: { candidateId: req.user.id, jobId: { in: jobIds } },
          select: { jobId: true },
        }),
      ]);
      savedIds = new Set(saved.map((s) => s.jobId));
      appliedIds = new Set(applied.map((a) => a.jobId));
    }

    const enriched = jobs.map((job) => ({
      ...job,
      applicantCount: job._count.applications,
      isSaved: savedIds.has(job.id),
      hasApplied: appliedIds.has(job.id),
    }));

    return res.json({
      success: true,
      data: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const job = await prisma.job.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      select: {
        ...jobSelect,
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
            logoUrl: true,
            logoInitials: true,
            brandColor: true,
            industry: true,
            description: true,
            location: true,
            employeeCount: true,
            foundedYear: true,
            website: true,
            verified: true,
            _count: {
              select: {
                jobs: { where: { status: JobStatus.ACTIVE } },
              },
            },
          },
        },
      },
    });

    if (!job) {
      throw new AppError('Job listing not found.', 404, 'JOB_NOT_FOUND');
    }

    // Increment view count asynchronously
    prisma.job
      .update({ where: { id: job.id }, data: { viewsCount: { increment: 1 } } })
      .catch(() => undefined);

    let isSaved = false;
    let hasApplied = false;
    let applicationStatus: string | null = null;

    if (req.user) {
      const [saved, app] = await Promise.all([
        prisma.savedJob.findUnique({
          where: { userId_jobId: { userId: req.user.id, jobId: job.id } },
          select: { id: true },
        }),
        prisma.jobApplication.findUnique({
          where: { jobId_candidateId: { jobId: job.id, candidateId: req.user.id } },
          select: { id: true, status: true },
        }),
      ]);
      isSaved = Boolean(saved);
      hasApplied = Boolean(app);
      applicationStatus = app?.status ?? null;
    }

    const relatedJobs = await prisma.job.findMany({
      where: {
        status: JobStatus.ACTIVE,
        id: { not: job.id },
        OR: [{ category: job.category }, { companyId: job.company.id }],
      },
      select: jobSelect,
      take: 3,
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: {
        ...job,
        applicantCount: job._count.applications,
        isSaved,
        hasApplied,
        applicationStatus,
        relatedJobs,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  validateBody(jobSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof jobSchema>;
      let companyId = req.user!.role === 'ADMIN' ? body.companyId : req.user!.recruiterCompanyId;

      if (!companyId) {
        throw new AppError(
          'Please complete your company profile before posting a job.',
          400,
          'COMPANY_REQUIRED'
        );
      }

      const companyExists = await prisma.company.findUnique({
        where: { id: companyId },
        select: { id: true },
      });
      if (!companyExists) {
        throw new AppError('Associated company not found.', 404, 'COMPANY_NOT_FOUND');
      }

      const job = await prisma.job.create({
        data: {
          companyId,
          recruiterId: req.user!.id,
          title: body.title,
          slug: uniqueSlug(body.title),
          description: body.description,
          responsibilities: body.responsibilities,
          requiredSkills: body.requiredSkills,
          qualifications: body.qualifications,
          benefits: body.benefits,
          category: body.category,
          location: body.location,
          workMode: body.workMode,
          employmentType: body.employmentType,
          experienceLevel: body.experienceLevel,
          salaryMin: body.salaryMin,
          salaryMax: body.salaryMax,
          salaryCurrency: body.salaryCurrency,
          status:
            body.status && ['ACTIVE', 'DRAFT', 'PAUSED'].includes(body.status)
              ? body.status
              : JobStatus.ACTIVE,
          isFeatured: req.user!.role === 'ADMIN' ? Boolean(body.isFeatured) : false,
          applicationDeadline: body.applicationDeadline ? new Date(body.applicationDeadline) : null,
        },
        select: jobSelect,
      });

      return res.status(201).json({
        success: true,
        message: 'Job posting published successfully.',
        data: job,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/:id',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  validateBody(jobSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const body = req.body as z.infer<typeof jobSchema>;

      const existing = await prisma.job.findUnique({ where: { id } });
      if (!existing) throw new AppError('Job listing not found.', 404, 'JOB_NOT_FOUND');

      const ownsJob =
        req.user!.role === 'ADMIN' ||
        existing.recruiterId === req.user!.id ||
        (req.user!.recruiterCompanyId && existing.companyId === req.user!.recruiterCompanyId);

      if (!ownsJob) {
        throw new AppError('You can only edit jobs belonging to your company.', 403, 'FORBIDDEN');
      }

      const updated = await prisma.job.update({
        where: { id },
        data: {
          title: body.title,
          description: body.description,
          responsibilities: body.responsibilities,
          requiredSkills: body.requiredSkills,
          qualifications: body.qualifications,
          benefits: body.benefits,
          category: body.category,
          location: body.location,
          workMode: body.workMode,
          employmentType: body.employmentType,
          experienceLevel: body.experienceLevel,
          salaryMin: body.salaryMin,
          salaryMax: body.salaryMax,
          salaryCurrency: body.salaryCurrency,
          status: body.status ?? existing.status,
          isFeatured: req.user!.role === 'ADMIN' && body.isFeatured !== undefined ? body.isFeatured : existing.isFeatured,
          applicationDeadline: body.applicationDeadline ? new Date(body.applicationDeadline) : null,
        },
        select: jobSelect,
      });

      return res.json({
        success: true,
        message: 'Job posting updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/:id',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const existing = await prisma.job.findUnique({ where: { id } });
      if (!existing) throw new AppError('Job listing not found.', 404, 'JOB_NOT_FOUND');

      const ownsJob =
        req.user!.role === 'ADMIN' ||
        existing.recruiterId === req.user!.id ||
        (req.user!.recruiterCompanyId && existing.companyId === req.user!.recruiterCompanyId);

      if (!ownsJob) {
        throw new AppError('You can only delete jobs belonging to your company.', 403, 'FORBIDDEN');
      }

      await prisma.job.delete({ where: { id } });
      return res.json({ success: true, message: 'Job posting deleted successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
