import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { validateBody } from '../middleware/validate';

const router = Router();

const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

router.post(
  '/',
  validateBody(contactSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body as z.infer<typeof contactSchema>;
      const record = await prisma.contactMessage.create({
        data: {
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          subject: data.subject,
          message: data.message,
        },
        select: {
          id: true,
          subject: true,
          createdAt: true,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Thank you for reaching out. Our team will respond within 24 hours.',
        data: record,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
