import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { PrismaClient, UserRole } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// ── Validation schemas ────────────────────────────────────────
// Zod checks that the data coming in is the right shape
const registerSchema = z.object({
  fullName:  z.string().min(2, 'Name must be at least 2 characters'),
  email:     z.string().email('Invalid email address'),
  password:  z.string().min(8, 'Password must be at least 8 characters'),
  city:      z.string().optional(),
  country:   z.string().default('USA'),
  role:      z.enum(['SENDER', 'TRAVELER', 'BOTH']).default('BOTH'),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

// ── Helper: create JWT tokens ─────────────────────────────────
function createTokens(userId: string) {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
  return { accessToken, refreshToken };
}

// ── POST /api/auth/register ───────────────────────────────────
router.post('/register', async (req: Request, res: Response) => {
  try {
    // 1. Validate the incoming data
    const body = registerSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({
        error: body.error.errors[0].message,
      });
    }

    const { fullName, email, password, city, country, role } = body.data;

    // 2. Check if email is already taken
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // 3. Hash the password — NEVER store plain text
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Create the user in the database
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        city,
        country,
        role: role as UserRole,
        emailVerified: false, // they need to verify their email
      },
      select: {
        id: true, fullName: true, email: true,
        city: true, country: true, role: true,
        emailVerified: true, avgRating: true, reviewCount: true,
      },
    });

    // 5. In production we'd send a verification email here.
    //    For development, we skip this step.
    console.log(`✅ New user registered: ${email}`);

    return res.status(201).json({
      message: 'Account created successfully! Please check your email to verify your account.',
      user,
    });

  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────
router.post('/login', async (req: Request, res: Response) => {
  try {
    // 1. Validate
    const body = loginSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const { email, password } = body.data;

    // 2. Find the user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true, fullName: true, email: true, passwordHash: true,
        city: true, country: true, role: true,
        emailVerified: true, avgRating: true, reviewCount: true,
        isActive: true,
      },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    // 3. Check if account is active
    if (!user.isActive) {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
    }

    // 4. Compare password with the hashed version
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    // 5. Create JWT tokens
    const { accessToken, refreshToken } = createTokens(user.id);

    // 6. Set tokens as httpOnly cookies
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    // 7. Return the user and access token
    const { passwordHash: _, ...userWithoutPassword } = user;

    return res.json({
      message: 'Login successful',
      accessToken,
      user: userWithoutPassword,
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ── POST /api/auth/logout ─────────────────────────────────────
router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie('refreshToken');
  return res.json({ message: 'Logged out successfully.' });
});

// ── GET /api/auth/me ──────────────────────────────────────────
// Returns the currently logged-in user's info
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string) as { userId: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true, fullName: true, email: true,
        city: true, country: true, role: true, bio: true,
        profilePhotoUrl: true, emailVerified: true, idVerified: true,
        avgRating: true, reviewCount: true, createdAt: true,
      },
    });

    if (!user) return res.status(404).json({ error: 'User not found.' });

    return res.json({ user });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

export default router;
