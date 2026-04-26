import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// POST /api/reviews — submit a review after delivery
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { matchId, rating, comment } = req.body;

    if (!matchId || !rating) return res.status(400).json({ error: 'Match ID and rating required.' });
    if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5.' });

    // Get the match to find who to review
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        senderListing: true,
        travelerListing: true,
      },
    });

    if (!match) return res.status(404).json({ error: 'Match not found.' });
    if (match.status !== 'DELIVERED') return res.status(400).json({ error: 'Can only review after delivery.' });

    // Determine who is being reviewed
    const isSender = match.senderListing.userId === req.userId;
    const revieweeId = isSender ? match.travelerListing.userId : match.senderListing.userId;

    // Check for duplicate review
    const existing = await prisma.review.findFirst({
      where: { matchId, reviewerId: req.userId },
    });
    if (existing) return res.status(409).json({ error: 'You already reviewed this delivery.' });

    // Create the review
    const review = await prisma.review.create({
      data: {
        matchId,
        reviewerId: req.userId!,
        revieweeId,
        rating: parseInt(rating),
        comment,
      },
    });

    // Update the reviewee's average rating
    const allReviews = await prisma.review.findMany({ where: { revieweeId } });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await prisma.user.update({
      where: { id: revieweeId },
      data: { avgRating: Math.round(avgRating * 10) / 10, reviewCount: allReviews.length },
    });

    return res.status(201).json({ review });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to submit review.' });
  }
});

// GET /api/reviews/user/:userId — get all reviews for a user
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { revieweeId: req.params.userId },
      include: { reviewer: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ reviews });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch reviews.' });
  }
});

export default router;
