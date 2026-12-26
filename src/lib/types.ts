export type Condition = "New" | "Like New" | "Used" | "Refurbished";

export type ListingStatus = "pending" | "approved" | "rejected" | "sold";

export interface Seller {
  id: string;
  name: string;
  avatarUrl?: string;
  rating?: number;
  verified?: boolean;
  businessName?: string;
  businessDescription?: string;
  memberSince?: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: Condition;
  location: string;
  imageUrl: string;
  status: ListingStatus;
  views: number;
  seller?: Seller;
  createdAt: string;
}

/** Full listing shape used by the listing details page. */
export interface ListingDetail {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName: string;
  condition: Condition;
  location: string;
  sellerId: string;
  seller?: Seller;
  status: ListingStatus;
  featured: boolean;
  views: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Review {
  id: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  avatarUrl: string;
  rating: number;
  quote: string;
}

export const CONDITION_STYLES: Record<Condition, string> = {
  New: "bg-emerald-100 text-emerald-700",
  "Like New": "bg-[#0F766E]/10 text-[#0F766E]",
  Used: "bg-amber-100 text-amber-700",
  Refurbished: "bg-slate-200 text-slate-700",
};
