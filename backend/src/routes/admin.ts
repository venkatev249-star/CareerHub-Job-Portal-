import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ApplicationStatus, ContactStatus, JobStatus, Prisma, UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';

const router = Router();

// All admin routes strictly require ADMIN role
router.use(authenticate, authorize('ADMIN'));

router.get('/analytics', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalCandidates,
      totalRecruiters,
      totalAdmins,
      totalCompanies,
      totalJobs,
      totalActiveJobs,
      totalApplications,
      unreadMessages,
      jobsByCategory,
      applicationsByStatus,
      recentUsers,
      recentJobs,
      allApps,
      allJobsDates,
    ] = await Promise.all([
      prisma.user.count({ where: { role: UserRole.CANDIDATE } }),
      prisma.user.count({ where: { role: UserRole.RECRUITER } }),
      prisma.user.count({ where: { role: UserRole.ADMIN } }),
      prisma.company.count(),
      prisma.job.count(),
      prisma.job.count({ where: { status: JobStatus.ACTIVE } }),
      prisma.jobApplication.count(),
      prisma.contactMessage.count({ where: { status: ContactStatus.NEW } }),
      prisma.job.groupBy({
        by: ['category'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 8,
      }),
      prisma.jobApplication.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      prisma.user.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.job.findMany({
        select: {
          id: true,
          title: true,
          category: true,
          status: true,
          createdAt: true,
          company: { select: { name: true } },
          _count: { select: { applications: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.jobApplication.findMany({ select: { appliedAt: true } }),
      prisma.job.findMany({ select: { createdAt: true } }),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrend: { month: string; jobs: number; applications: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      const jobsCount = allJobsDates.filter((j) => {
        const jd = new Date(j.createdAt);
        return jd.getMonth() === d.getMonth() && jd.getFullYear() === d.getFullYear();
      }).length;
      const appsCount = allApps.filter((a) => {
        const ad = new Date(a.appliedAt);
        return ad.getMonth() === d.getMonth() && ad.getFullYear() === d.getFullYear();
      }).length;
      monthlyTrend.push({ month: label, jobs: jobsCount, applications: appsCount });
    }

    return res.json({
      success: true,
      data: {
        stats: {
          totalCandidates,
          totalRecruiters,
          totalAdmins,
          totalUsers: totalCandidates + totalRecruiters + totalAdmins,
          totalCompanies,
          totalJobs,
          totalActiveJobs,
          totalApplications,
          unreadMessages,
        },
        monthlyTrend,
        jobsByCategory: jobsByCategory.map((c) => ({
          category: c.category,
          count: c._count.id,
        })),
        applicationsByStatus: Object.values(ApplicationStatus).map((status) => ({
          status,
          count: applicationsByStatus.find((a) => a.status === status)?._count.id ?? 0,
        })),
        recentUsers,
        recentJobs,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string)?.trim();
    const role = req.query.role as UserRole | undefined;
    const active = req.query.active as string | undefined;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));

    const where: Prisma.UserWhereInput = {};
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (role && Object.values(UserRole).includes(role)) {
      where.role = role;
    }
    if (active === 'true') where.isActive = true;
    if (active === 'false') where.isActive = false;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          phone: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          recruiterProfile: { select: { company: { select: { name: true } } } },
          _count: {
            select: {
              applications: true,
              postedJobs: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return res.json({
      success: true,
      data: users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/users/:id/status',
  validateBody(z.object({ isActive: z.boolean() })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body as { isActive: boolean };

      if (id === req.user!.id && !isActive) {
        throw new AppError('You cannot deactivate your own admin account.', 400, 'SELF_DISABLE');
      }

      const updated = await prisma.user.update({
        where: { id },
        data: { isActive },
        select: { id: true, fullName: true, email: true, role: true, isActive: true },
      });

      return res.json({
        success: true,
        message: `User ${isActive ? 'activated' : 'deactivated'} successfully.`,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/jobs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string)?.trim();
    const status = req.query.status as JobStatus | undefined;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));

    const where: Prisma.JobWhereInput = {};
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { company: { name: { contains: q, mode: 'insensitive' } } },
        { category: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (status && Object.values(JobStatus).includes(status)) {
      where.status = status;
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          company: { select: { id: true, name: true, logoInitials: true, brandColor: true } },
          recruiter: { select: { id: true, fullName: true, email: true } },
          _count: { select: { applications: true } },
        },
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
});

router.patch(
  '/jobs/:id/status',
  validateBody(
    z.object({
      status: z.nativeEnum(JobStatus).optional(),
      isFeatured: z.boolean().optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status, isFeatured } = req.body as { status?: JobStatus; isFeatured?: boolean };
      const updated = await prisma.job.update({
        where: { id: req.params.id },
        data: {
          ...(status !== undefined ? { status } : {}),
          ...(isFeatured !== undefined ? { isFeatured } : {}),
        },
        select: { id: true, title: true, status: true, isFeatured: true },
      });
      return res.json({
        success: true,
        message: 'Job moderation updated.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/companies', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string)?.trim();
    const where: Prisma.CompanyWhereInput = q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { industry: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {};

    const companies = await prisma.company.findMany({
      where,
      include: {
        _count: { select: { jobs: true, recruiters: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: companies });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/companies/:id/verify',
  validateBody(z.object({ verified: z.boolean() })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { verified } = req.body as { verified: boolean };
      const company = await prisma.company.update({
        where: { id: req.params.id },
        data: { verified },
        select: { id: true, name: true, verified: true },
      });
      return res.json({
        success: true,
        message: `Company ${verified ? 'verified' : 'unverified'}.`,
        data: company,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/applications', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as ApplicationStatus | undefined;
    const q = (req.query.q as string)?.trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const where: Prisma.JobApplicationWhereInput = {};
    if (status && Object.values(ApplicationStatus).includes(status)) {
      where.status = status;
    }
    if (q) {
      where.OR = [
        { candidate: { fullName: { contains: q, mode: 'insensitive' } } },
        { job: { title: { contains: q, mode: 'insensitive' } } },
        { job: { company: { name: { contains: q, mode: 'insensitive' } } } },
      ];
    }

    const [applications, total] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        include: {
          candidate: { select: { id: true, fullName: true, email: true } },
          job: {
            select: {
              id: true,
              title: true,
              company: { select: { name: true } },
            },
          },
        },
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

router.get('/messages', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/messages/:id/status',
  validateBody(z.object({ status: z.nativeEnum(ContactStatus) })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = req.body as { status: ContactStatus };
      const message = await prisma.contactMessage.update({
        where: { id: req.params.id },
        data: { status },
      });
      return res.json({ success: true, data: message });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
