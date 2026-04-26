import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

const updateProfileSchema = z.object({
  fullName:  z.string().min(2).optional(),
  bio:       z.string().max(300).optional(),
  city:      z.string().optional(),
  country:   z.string().optional(),
  phone:     z.string().optional(),
});

// GET /api/users/:id — public profile
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true, fullName: true, profilePhotoUrl: true, bio: true,
        city: true, country: true, emailVerified: true, idVerified: true,
        avgRating: true, reviewCount: true, role: true, createdAt: true,
        reviewsReceived: {
          select: {
            rating: true, comment: true, createdAt: true,
            reviewer: { select: { id: true, fullName: true, profilePhotoUrl: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!user) return res.status(404).json({ error: 'User not found.' });

    return res.json({ user });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch user.' });
  }
});

// PUT /api/users/me — update own profile
router.put('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const body = updateProfileSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ error: body.error.errors[0].message });
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: body.data,
      select: {
        id: true, fullName: true, email: true, bio: true,
        city: true, country: true, profilePhotoUrl: true,
        emailVerified: true, idVerified: true,
        avgRating: true, reviewCount: true, role: true,
      },
    });

    return res.json({ user });
  } catch {
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// GET /api/users/me/listings — own listings
router.get('/me/listings', requireAuth, async (req: Request, res: Response) => {
  try {
    const listings = await prisma.listing.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ listings });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch listings.' });
  }
});

export default router;
