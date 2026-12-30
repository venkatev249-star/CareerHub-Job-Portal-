import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { JobStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';
import { getInitials, uniqueSlug } from '../utils/slug';

const router = Router();

const companySchema = z.object({
  name: z.string().trim().min(2, 'Company name is required').max(120),
  industry: z.string().trim().min(2, 'Industry is required').max(80),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(3000),
  website: z.string().trim().max(255).optional().nullable(),
  location: z.string().trim().min(2, 'Location is required').max(120),
  employeeCount: z.string().trim().max(40).default('50-200'),
  foundedYear: z.coerce.number().int().min(1800).max(2030).optional().nullable(),
  brandColor: z.string().trim().max(20).optional(),
  logoUrl: z.string().trim().max(500).optional().nullable(),
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string)?.trim();
    const industry = (req.query.industry as string)?.trim();
    const location = (req.query.location as string)?.trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

    const where: Prisma.CompanyWhereInput = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { industry: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (industry && industry !== 'All') {
      where.industry = { equals: industry, mode: 'insensitive' };
    }
    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }

    const [companies, total, industriesRaw] = await Promise.all([
      prisma.company.findMany({
        where,
        select: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
          logoInitials: true,
          brandColor: true,
          industry: true,
          description: true,
          website: true,
          location: true,
          employeeCount: true,
          foundedYear: true,
          verified: true,
          _count: {
            select: {
              jobs: { where: { status: JobStatus.ACTIVE } },
            },
          },
        },
        orderBy: [{ verified: 'desc' }, { name: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.company.count({ where }),
      prisma.company.findMany({
        select: { industry: true },
        distinct: ['industry'],
        orderBy: { industry: 'asc' },
      }),
    ]);

    const data = companies.map((c) => ({
      ...c,
      activeJobCount: c._count.jobs,
    }));

    return res.json({
      success: true,
      data,
      industries: industriesRaw.map((i) => i.industry),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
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
      const recruiter = await prisma.recruiterProfile.findUnique({
        where: { userId: req.user!.id },
        include: {
          company: {
            include: {
              _count: {
                select: {
                  jobs: true,
                },
              },
            },
          },
        },
      });

      return res.json({
        success: true,
        data: recruiter?.company ?? null,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/mine',
  authenticate,
  authorize('RECRUITER'),
  validateBody(companySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof companySchema>;
      const recruiter = await prisma.recruiterProfile.findUnique({
        where: { userId: req.user!.id },
      });

      if (recruiter?.companyId) {
        const updated = await prisma.company.update({
          where: { id: recruiter.companyId },
          data: {
            name: body.name,
            logoInitials: getInitials(body.name),
            industry: body.industry,
            description: body.description,
            website: body.website || null,
            location: body.location,
            employeeCount: body.employeeCount,
            foundedYear: body.foundedYear ?? null,
            ...(body.brandColor ? { brandColor: body.brandColor } : {}),
            ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl || null } : {}),
          },
        });
        return res.json({
          success: true,
          message: 'Company profile updated successfully.',
          data: updated,
        });
      }

      const created = await prisma.$transaction(async (tx) => {
        const company = await tx.company.create({
          data: {
            name: body.name,
            slug: uniqueSlug(body.name),
            logoInitials: getInitials(body.name),
            brandColor: body.brandColor || '#172B4D',
            industry: body.industry,
            description: body.description,
            website: body.website || null,
            location: body.location,
            employeeCount: body.employeeCount,
            foundedYear: body.foundedYear ?? null,
            logoUrl: body.logoUrl || null,
          },
        });

        await tx.recruiterProfile.upsert({
          where: { userId: req.user!.id },
          update: { companyId: company.id },
          create: { userId: req.user!.id, companyId: company.id },
        });

        return company;
      });

      return res.status(201).json({
        success: true,
        message: 'Company profile created successfully.',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const company = await prisma.company.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        jobs: {
          where: { status: JobStatus.ACTIVE },
          orderBy: { createdAt: 'desc' },
          include: {
            _count: { select: { applications: true } },
            company: {
              select: {
                id: true,
                name: true,
                slug: true,
                logoInitials: true,
                brandColor: true,
                verified: true,
              },
            },
          },
        },
        _count: {
          select: { jobs: { where: { status: JobStatus.ACTIVE } } },
        },
      },
    });

    if (!company) {
      throw new AppError('Company not found.', 404, 'COMPANY_NOT_FOUND');
    }

    return res.json({
      success: true,
      data: {
        ...company,
        activeJobCount: company._count.jobs,
        jobs: company.jobs.map((j) => ({
          ...j,
          applicantCount: j._count.applications,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
