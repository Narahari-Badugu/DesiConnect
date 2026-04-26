import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient, ListingType, PackageSize, ListingStatus } from '@prisma/client';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// ── Validation schema for creating a listing ─────────────────
const createListingSchema = z.object({
  listingType:          z.enum(['PACKAGE_REQUEST', 'TRAVEL_PLAN']),
  originCity:           z.string().min(1),
  originCountry:        z.string().min(1),
  destCity:             z.string().min(1),
  destCountry:          z.string().min(1),
  travelDateFrom:       z.string(),
  travelDateTo:         z.string().optional(),
  packageSize:          z.enum(['SMALL', 'MEDIUM', 'LARGE']).optional(),
  packageDescription:   z.string().max(500).optional(),
  specialInstructions:  z.string().max(300).optional(),
  safetyAcknowledged:   z.boolean(),
});

// ── GET /api/listings — browse all active listings ────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, originCountry, destCountry, page = '1' } = req.query;

    const pageNum  = parseInt(page as string, 10) || 1;
    const pageSize = 12;
    const skip     = (pageNum - 1) * pageSize;

    const where: Record<string, unknown> = { status: ListingStatus.ACTIVE };
    if (type)          where.listingType    = type;
    if (originCountry) where.originCountry = originCountry;
    if (destCountry)   where.destCountry   = destCountry;

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          user: {
            select: {
              id: true, fullName: true, profilePhotoUrl: true,
              avgRating: true, reviewCount: true,
              emailVerified: true, idVerified: true,
              city: true, country: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.listing.count({ where }),
    ]);

    return res.json({
      listings,
      pagination: {
        page:       pageNum,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch listings.' });
  }
});

// ── GET /api/listings/:id — single listing detail ─────────────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true, fullName: true, profilePhotoUrl: true, bio: true,
            avgRating: true, reviewCount: true,
            emailVerified: true, idVerified: true,
            city: true, country: true, createdAt: true,
          },
        },
      },
    });

    if (!listing) return res.status(404).json({ error: 'Listing not found.' });

    return res.json({ listing });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch listing.' });
  }
});

// ── POST /api/listings — create a listing (must be logged in) ─
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const body = createListingSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ error: body.error.errors[0].message });
    }

    if (!body.data.safetyAcknowledged) {
      return res.status(400).json({ error: 'You must acknowledge the safety rules.' });
    }

    const listing = await prisma.listing.create({
      data: {
        userId:               req.userId!,
        listingType:          body.data.listingType as ListingType,
        originCity:           body.data.originCity,
        originCountry:        body.data.originCountry,
        destCity:             body.data.destCity,
        destCountry:          body.data.destCountry,
        travelDateFrom:       new Date(body.data.travelDateFrom),
        travelDateTo:         body.data.travelDateTo ? new Date(body.data.travelDateTo) : null,
        packageSize:          body.data.packageSize as PackageSize | undefined,
        packageDescription:   body.data.packageDescription,
        specialInstructions:  body.data.specialInstructions,
        safetyAcknowledged:   true,
      },
      include: {
        user: {
          select: { id: true, fullName: true, avgRating: true },
        },
      },
    });

    return res.status(201).json({ listing });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create listing.' });
  }
});

// ── DELETE /api/listings/:id — cancel your own listing ────────
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const listing = await prisma.listing.findUnique({ where: { id: req.params.id } });

    if (!listing) return res.status(404).json({ error: 'Listing not found.' });
    if (listing.userId !== req.userId) {
      return res.status(403).json({ error: 'You can only delete your own listings.' });
    }

    await prisma.listing.update({
      where: { id: req.params.id },
      data: { status: ListingStatus.CANCELLED },
    });

    return res.json({ message: 'Listing cancelled.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete listing.' });
  }
});

// ── GET /api/listings/matches/:id — find matches for a listing ─
router.get('/matches/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
    });

    if (!listing) return res.status(404).json({ error: 'Listing not found.' });

    // Find opposite type listings on the same route, within 14 days
    const oppositeType = listing.listingType === 'PACKAGE_REQUEST'
      ? ListingType.TRAVEL_PLAN
      : ListingType.PACKAGE_REQUEST;

    const dateMin = new Date(listing.travelDateFrom);
    dateMin.setDate(dateMin.getDate() - 14);

    const dateMax = new Date(listing.travelDateFrom);
    dateMax.setDate(dateMax.getDate() + 14);

    const matches = await prisma.listing.findMany({
      where: {
        listingType:    oppositeType,
        originCountry:  listing.originCountry,
        destCountry:    listing.destCountry,
        status:         ListingStatus.ACTIVE,
        travelDateFrom: { gte: dateMin, lte: dateMax },
        userId:         { not: listing.userId },
      },
      include: {
        user: {
          select: {
            id: true, fullName: true, profilePhotoUrl: true,
            avgRating: true, reviewCount: true,
            emailVerified: true, idVerified: true,
            city: true,
          },
        },
      },
      orderBy: [
        { user: { avgRating: 'desc' } },
        { travelDateFrom: 'asc' },
      ],
      take: 20,
    });

    return res.json({ matches });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to find matches.' });
  }
});

export default router;
