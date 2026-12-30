import { Router, Request, Response, NextFunction } from 'express';
import { ApplicationStatus, JobStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get(
  '/dashboard',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const jobScope =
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

      const [
        totalJobs,
        activeJobs,
        totalApplicants,
        shortlistedCount,
        interviewCount,
        hiredCount,
        viewsAgg,
        statusBreakdown,
        topJobs,
        recentApplicants,
        company,
      ] = await Promise.all([
        prisma.job.count({ where: jobScope }),
        prisma.job.count({ where: { ...jobScope, status: JobStatus.ACTIVE } }),
        prisma.jobApplication.count({ where: { job: jobScope } }),
        prisma.jobApplication.count({
          where: { job: jobScope, status: ApplicationStatus.SHORTLISTED },
        }),
        prisma.jobApplication.count({
          where: { job: jobScope, status: ApplicationStatus.INTERVIEW },
        }),
        prisma.jobApplication.count({
          where: { job: jobScope, status: ApplicationStatus.HIRED },
        }),
        prisma.job.aggregate({ where: jobScope, _sum: { viewsCount: true } }),
        prisma.jobApplication.groupBy({
          by: ['status'],
          where: { job: jobScope },
          _count: { id: true },
        }),
        prisma.job.findMany({
          where: jobScope,
          select: {
            id: true,
            title: true,
            category: true,
            location: true,
            status: true,
            viewsCount: true,
            createdAt: true,
            _count: { select: { applications: true } },
          },
          orderBy: { viewsCount: 'desc' },
          take: 6,
        }),
        prisma.jobApplication.findMany({
          where: { job: jobScope },
          include: {
            job: { select: { id: true, title: true } },
            candidate: {
              select: {
                id: true,
                fullName: true,
                email: true,
                candidateProfile: { select: { headline: true, location: true } },
              },
            },
            resume: { select: { id: true, fileName: true } },
          },
          orderBy: { appliedAt: 'desc' },
          take: 6,
        }),
        req.user!.recruiterCompanyId
          ? prisma.company.findUnique({
              where: { id: req.user!.recruiterCompanyId },
              select: {
                id: true,
                name: true,
                slug: true,
                industry: true,
                location: true,
                verified: true,
                logoInitials: true,
                brandColor: true,
              },
            })
          : Promise.resolve(null),
      ]);

      const pipeline = Object.values(ApplicationStatus).map((st) => ({
        status: st,
        count: statusBreakdown.find((b) => b.status === st)?._count.id ?? 0,
      }));

      const jobPerformance = topJobs.map((j) => ({
        id: j.id,
        title: j.title.length > 22 ? `${j.title.slice(0, 22)}...` : j.title,
        fullTitle: j.title,
        views: j.viewsCount,
        applicants: j._count.applications,
        conversionRate:
          j.viewsCount > 0 ? Number(((j._count.applications / j.viewsCount) * 100).toFixed(1)) : 0,
        status: j.status,
      }));

      return res.json({
        success: true,
        data: {
          company,
          stats: {
            totalJobs,
            activeJobs,
            totalApplicants,
            shortlisted: shortlistedCount,
            interviews: interviewCount,
            hired: hiredCount,
            totalViews: viewsAgg._sum.viewsCount ?? 0,
          },
          pipeline,
          jobPerformance,
          recentApplicants,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  '/analytics',
  authenticate,
  authorize('RECRUITER', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const jobScope =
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

      const [jobs, applications] = await Promise.all([
        prisma.job.findMany({
          where: jobScope,
          select: {
            id: true,
            title: true,
            category: true,
            viewsCount: true,
            status: true,
            createdAt: true,
            _count: { select: { applications: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.jobApplication.findMany({
          where: { job: jobScope },
          select: { status: true, appliedAt: true },
          orderBy: { appliedAt: 'asc' },
        }),
      ]);

      const categoryMap = new Map<string, { category: string; jobs: number; applicants: number }>();
      for (const job of jobs) {
        const current = categoryMap.get(job.category) ?? {
          category: job.category,
          jobs: 0,
          applicants: 0,
        };
        current.jobs += 1;
        current.applicants += job._count.applications;
        categoryMap.set(job.category, current);
      }

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlyMap = new Map<string, number>();
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        monthlyMap.set(`${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, 0);
      }
      for (const app of applications) {
        const d = new Date(app.appliedAt);
        const key = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
        if (monthlyMap.has(key)) {
          monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + 1);
        }
      }

      return res.json({
        success: true,
        data: {
          byCategory: Array.from(categoryMap.values()),
          monthlyApplications: Array.from(monthlyMap.entries()).map(([month, count]) => ({
            month,
            applications: count,
          })),
          topJobs: jobs.slice(0, 8).map((j) => ({
            id: j.id,
            title: j.title,
            category: j.category,
            status: j.status,
            views: j.viewsCount,
            applicants: j._count.applications,
            conversionRate:
              j.viewsCount > 0 ? Number(((j._count.applications / j.viewsCount) * 100).toFixed(1)) : 0,
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
