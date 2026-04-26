import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Express's Request type to include our user info
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/**
 * requireAuth middleware
 * Add this to any route that needs the user to be logged in.
 * Example: router.get('/my-listings', requireAuth, getMyListings)
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    // Check Authorization header first, then cookie
    const authHeader = req.headers.authorization;
    let token: string | undefined;

    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ error: 'You must be logged in to do this.' });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET as string
    ) as { userId: string };

    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please log in again.' });
  }
}

/**
 * requireAdmin middleware
 * Add this to admin-only routes.
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { role: true },
    });

    if (user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    next();
  } catch {
    return res.status(500).json({ error: 'Server error.' });
  }
}
