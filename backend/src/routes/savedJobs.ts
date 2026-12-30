import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';

const router = Router();

const saveJobSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
});

router.post(
  '/',
  authenticate,
  validateBody(saveJobSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { jobId } = req.body as z.infer<typeof saveJobSchema>;

      const job = await prisma.job.findUnique({ where: { id: jobId }, select: { id: true } });
      if (!job) throw new AppError('Job listing not found.', 404, 'JOB_NOT_FOUND');

      const existing = await prisma.savedJob.findUnique({
        where: { userId_jobId: { userId: req.user!.id, jobId } },
      });

      if (existing) {
        return res.json({
          success: true,
          message: 'Job is already in your saved list.',
          data: existing,
        });
      }

      const saved = await prisma.savedJob.create({
        data: { userId: req.user!.id, jobId },
      });

      return res.status(201).json({
        success: true,
        message: 'Job saved to your bookmarks.',
        data: saved,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const saved = await prisma.savedJob.findMany({
      where: { userId: req.user!.id },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                slug: true,
                logoUrl: true,
                logoInitials: true,
                brandColor: true,
                location: true,
                verified: true,
              },
            },
            _count: { select: { applications: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const jobIds = saved.map((s) => s.jobId);
    const applied =
      jobIds.length > 0
        ? await prisma.jobApplication.findMany({
            where: { candidateId: req.user!.id, jobId: { in: jobIds } },
            select: { jobId: true },
          })
        : [];
    const appliedSet = new Set(applied.map((a) => a.jobId));

    return res.json({
      success: true,
      data: saved.map((s) => ({
        id: s.id,
        jobId: s.jobId,
        createdAt: s.createdAt,
        job: {
          ...s.job,
          applicantCount: s.job._count.applications,
          isSaved: true,
          hasApplied: appliedSet.has(s.jobId),
        },
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const saved = await prisma.savedJob.findFirst({
      where: {
        userId: req.user!.id,
        OR: [{ id }, { jobId: id }],
      },
    });

    if (!saved) {
      throw new AppError('Saved job not found.', 404, 'NOT_FOUND');
    }

    await prisma.savedJob.delete({ where: { id: saved.id } });
    return res.json({ success: true, message: 'Removed from saved jobs.' });
  } catch (err) {
    next(err);
  }
});

export default router;
