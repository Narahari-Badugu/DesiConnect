/**
 * SEED FILE — fills your database with sample data so you can
 * test the app without manually creating accounts.
 * Run with: npm run db:seed
 */

import { PrismaClient, UserRole, ListingType, PackageSize } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a test admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@mydesiconnect.com' },
    update: {},
    create: {
      email: 'admin@mydesiconnect.com',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      role: UserRole.ADMIN,
      emailVerified: true,
      country: 'USA',
      city: 'New York',
    },
  });

  // Create a test sender (someone who needs to send a package)
  const senderPassword = await bcrypt.hash('test123', 12);
  const sender = await prisma.user.upsert({
    where: { email: 'priya@test.com' },
    update: {},
    create: {
      email: 'priya@test.com',
      passwordHash: senderPassword,
      fullName: 'Priya Sharma',
      role: UserRole.SENDER,
      emailVerified: true,
      country: 'USA',
      city: 'Dallas',
      bio: 'Missing mom\'s homemade pickles and need to send gifts back home!',
      avgRating: 4.8,
      reviewCount: 12,
    },
  });

  // Create a test traveler (someone who is flying to India)
  const travelerPassword = await bcrypt.hash('test123', 12);
  const traveler = await prisma.user.upsert({
    where: { email: 'arjun@test.com' },
    update: {},
    create: {
      email: 'arjun@test.com',
      passwordHash: travelerPassword,
      fullName: 'Arjun Patel',
      role: UserRole.TRAVELER,
      emailVerified: true,
      idVerified: true,
      country: 'USA',
      city: 'Houston',
      bio: 'Frequent flyer between Houston and Mumbai. Happy to help the community!',
      avgRating: 4.9,
      reviewCount: 27,
    },
  });

  // Create a package request listing
  await prisma.listing.upsert({
    where: { id: 'seed-listing-1' },
    update: {},
    create: {
      id: 'seed-listing-1',
      userId: sender.id,
      listingType: ListingType.PACKAGE_REQUEST,
      originCity: 'Dallas',
      originCountry: 'USA',
      destCity: 'Mumbai',
      destCountry: 'India',
      travelDateFrom: new Date('2024-04-15'),
      travelDateTo: new Date('2024-04-30'),
      packageSize: PackageSize.MEDIUM,
      packageDescription: 'Dry snacks and sweets (halwa, murukku), some vitamins, one small kurta',
      specialInstructions: 'Please handle gently. I can drop off anywhere in Dallas/Fort Worth.',
      safetyAcknowledged: true,
    },
  });

  // Create a travel plan listing
  await prisma.listing.upsert({
    where: { id: 'seed-listing-2' },
    update: {},
    create: {
      id: 'seed-listing-2',
      userId: traveler.id,
      listingType: ListingType.TRAVEL_PLAN,
      originCity: 'Houston',
      originCountry: 'USA',
      destCity: 'Mumbai',
      destCountry: 'India',
      travelDateFrom: new Date('2024-04-20'),
      packageSize: PackageSize.MEDIUM,
      packageDescription: 'I have space for 1 medium bag or 2 small packages',
      specialInstructions: 'I fly direct Houston to Mumbai via Air India. Will need to meet 2 days before flight.',
      safetyAcknowledged: true,
    },
  });

  console.log('✅ Seed complete!');
  console.log('   Admin:    admin@mydesiconnect.com / admin123');
  console.log('   Sender:   priya@test.com / test123');
  console.log('   Traveler: arjun@test.com / test123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
