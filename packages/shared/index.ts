export type UserRole = 'SENDER' | 'TRAVELER' | 'BOTH' | 'ADMIN';
export type ListingType = 'PACKAGE_REQUEST' | 'TRAVEL_PLAN';
export type PackageSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type ListingStatus = 'ACTIVE' | 'MATCHED' | 'COMPLETED' | 'CANCELLED';
export type MatchStatus = 'PENDING' | 'ACCEPTED' | 'IN_TRANSIT' | 'DELIVERED' | 'DISPUTED' | 'DECLINED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  profilePhotoUrl?: string;
  bio?: string;
  city?: string;
  country: string;
  emailVerified: boolean;
  idVerified: boolean;
  avgRating: number;
  reviewCount: number;
  role: UserRole;
  createdAt: string;
}

export interface Listing {
  id: string;
  userId: string;
  listingType: ListingType;
  originCity: string;
  originCountry: string;
  destCity: string;
  destCountry: string;
  travelDateFrom: string;
  travelDateTo?: string;
  packageSize?: PackageSize;
  packageDescription?: string;
  specialInstructions?: string;
  status: ListingStatus;
  createdAt: string;
  user?: Partial<User>;
}
