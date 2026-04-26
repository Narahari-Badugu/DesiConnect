import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// GET /api/messages/:matchId — get all messages in a conversation
router.get('/:matchId', requireAuth, async (req: Request, res: Response) => {
  try {
    const match = await prisma.match.findUnique({
      where: { id: req.params.matchId },
      include: {
        senderListing: { include: { user: { select: { id: true, fullName: true } } } },
        travelerListing: { include: { user: { select: { id: true, fullName: true } } } },
      },
    });

    if (!match) return res.status(404).json({ error: 'Conversation not found.' });

    const messages = await prisma.message.findMany({
      where: { matchId: req.params.matchId },
      include: { sender: { select: { id: true, fullName: true } } },
      orderBy: { sentAt: 'asc' },
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: { matchId: req.params.matchId, senderId: { not: req.userId }, isRead: false },
      data: { isRead: true },
    });

    return res.json({ messages, match });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch messages.' });
  }
});

// POST /api/messages/:matchId — send a message
router.post('/:matchId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Message cannot be empty.' });

    const message = await prisma.message.create({
      data: {
        matchId: req.params.matchId,
        senderId: req.userId!,
        content: content.trim(),
      },
      include: { sender: { select: { id: true, fullName: true } } },
    });

    return res.status(201).json({ message });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to send message.' });
  }
});

export default router;
