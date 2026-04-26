import { Router, Request, Response } from 'express';
import { PrismaClient, MatchStatus } from '@prisma/client';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// POST /api/matches — create a connection request
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { senderListingId, travelerListingId } = req.body;

    if (!senderListingId || !travelerListingId) {
      return res.status(400).json({ error: 'Both listing IDs required.' });
    }

    const match = await prisma.match.create({
      data: {
        senderListingId,
        travelerListingId,
        initiatedById: req.userId!,
        status: MatchStatus.PENDING,
      },
    });

    return res.status(201).json({ match });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create match.' });
  }
});

// GET /api/matches — get my matches
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { senderListing: { userId: req.userId } },
          { travelerListing: { userId: req.userId } },
        ],
      },
      include: {
        senderListing: { include: { user: { select: { id: true, fullName: true, avgRating: true } } } },
        travelerListing: { include: { user: { select: { id: true, fullName: true, avgRating: true } } } },
        initiatedBy: { select: { id: true, fullName: true } },
      },
      orderBy: { matchedAt: 'desc' },
    });

    return res.json({ matches });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch matches.' });
  }
});

// PUT /api/matches/:id/status — update match status
router.put('/:id/status', requireAuth, async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const match = await prisma.match.update({
      where: { id: req.params.id },
      data: {
        status: status as MatchStatus,
        deliveredAt: status === 'DELIVERED' ? new Date() : undefined,
      },
    });
    return res.json({ match });
  } catch {
    return res.status(500).json({ error: 'Failed to update match.' });
  }
});

export default router;
