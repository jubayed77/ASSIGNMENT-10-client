/**
 * action.ts (client-safe API layer)
 * - Express JWT auth: apiFetch attaches `Authorization: Bearer <token>` from localStorage.
 * - Protected endpoints use /me routes; the backend derives user identity from req.user.id.
 * - Public routes (listings, categories, public seller, reviews/seller, home/stats) stay open.
 * - All fetches use cache: "no-store".
 * - Core fetch/client helpers live in ./api.ts and are re-exported here.
 */
import { Category, Condition, Listing, ListingDetail, ListingStatus, Review } from "./types";
import {
  API_BASE,
  PLACEHOLDER_IMAGE,
  PLACEHOLDER_IMAGE_DETAIL,
  apiFetch,
  getToken,
  safeImageSrc,
} from "./api";

export { apiFetch, PLACEHOLDER_IMAGE, PLACEHOLDER_IMAGE_DETAIL, safeImageSrc };

/* ======================== Helpers ======================== */

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function errorStatus(error: unknown): number | undefined {
  return (error as { status?: number } | null)?.status;
}

function isGracefulStatus(error: unknown, statuses: number[] = [401, 404]): boolean {
  const status = errorStatus(error);
  return status !== undefined && statuses.includes(status);
}

function isDataUri(value: string): boolean {
  return /^data:/i.test(value.trim());
}

function cleanImageUrls(images?: string[]): string[] {
  return (Array.isArray(images) ? images : [])
    .map((img) => (typeof img === "string" ? img.trim() : ""))
    .filter((img) => Boolean(img) && !isDataUri(img));
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

type ApiListing = {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  category?: { _id?: string; name?: string; icon?: string } | string | null;
  condition?: Condition;
  location?: string;
  images?: string[];
  imageUrl?: string;
  status?: ListingStatus;
  views?: number;
  seller?: {
    _id?: string;
    id?: string;
    name?: string;
    avatarUrl?: string;
    profileImage?: string;
    verified?: boolean;
    rating?: number;
  } | null;
  createdAt?: string;
};

type ApiCategory = {
  _id?: string;
  id?: string;
  name?: string;
  icon?: string;
};

const FALLBACK_IMAGE = PLACEHOLDER_IMAGE;

function normalizeListing(item: ApiListing): Listing {
  const category =
    typeof item.category === "string"
      ? item.category
      : item.category?.name || "Uncategorized";

  const imageUrl = safeImageSrc(
    item.imageUrl || (Array.isArray(item.images) && item.images[0]) || FALLBACK_IMAGE,
    FALLBACK_IMAGE
  );

  const seller = item.seller
    ? {
        id: asString(item.seller._id ?? item.seller.id),
        name: asString(item.seller.name, "Seller"),
        avatarUrl: safeImageSrc(asString(item.seller.avatarUrl ?? item.seller.profileImage), "") || undefined,
        rating:
          typeof item.seller.rating === "number" ? item.seller.rating : undefined,
        verified: Boolean(item.seller.verified),
      }
    : undefined;

  return {
    id: asString(item._id ?? item.id),
    title: asString(item.title, "Untitled listing"),
    description: asString(item.description),
    price: asNumber(item.price),
    category,
    condition: (item.condition as Condition) ?? "Used",
    location: asString(item.location, "Bangladesh"),
    imageUrl,
    status: (item.status as ListingStatus) ?? "approved",
    views: asNumber(item.views),
    seller,
    createdAt: asString(item.createdAt),
  };
}

function normalizeCategory(item: ApiCategory): Category {
  return {
    id: asString(item._id ?? item.id),
    name: asString(item.name, "Category"),
    icon: asString(item.icon, "Smartphone"),
  };
}

/* ======================== Listings & Categories ======================== */

export async function fetchListings(
  params?: Record<string, string | number | undefined>
): Promise<{ items: Listing[]; total: number; page: number; totalPages: number }> {
  const search = new URLSearchParams();

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        search.set(key, String(value));
      }
    }
  }

  const query = search.toString();
  const res = await fetch(`${API_BASE}/listings${query ? `?${query}` : ""}`, {
    cache: "no-store", next: { revalidate: 0 },
  });

  if (!res.ok) throw new Error(`Failed to fetch listings (${res.status})`);

  const json = await res.json();
  const data = json?.data ?? {};
  const items = Array.isArray(data.items)
    ? data.items.map(normalizeListing)
    : [];

  return {
    items,
    total: asNumber(data.total, items.length),
    page: asNumber(data.page, 1),
    totalPages: asNumber(data.totalPages, 1),
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE}/categories`, { cache: "no-store", next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Failed to fetch categories (${res.status})`);

  const json = await res.json();
  const data = json?.data;
  const items = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : [];

  return items.map(normalizeCategory);
}

export type PublicCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  listingCount: number;
};

export async function fetchPublicCategories(): Promise<PublicCategory[]> {
  const res = await fetch(`${API_BASE}/categories/public`, { cache: "no-store", next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Failed to fetch categories (${res.status})`);

  const json = await res.json();
  const data = json?.data;
  const items: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : [];

  return items.map((raw) => {
    const item = (raw ?? {}) as Record<string, unknown>;
    return {
      id: asString(item._id ?? item.id),
      name: asString(item.name, "Category"),
      description: asString(item.description),
      icon: asString(item.icon, "Smartphone"),
      image: asString(item.image),
      listingCount: asNumber(item.listingCount),
    };
  });
}

/* ======================== Home & Community Stats ======================== */

export type HomeStats = {
  totalListings: number;
  totalSellers: number;
  totalAdmins: number;
  totalUsers: number;
  totalCommunity: number;
  totalOrders: number;
  members: number;
  averageRating: number;
  totalReviews: number;
};

export type CommunityMember = {
  id: string;
  name: string;
  photoURL: string;
  role: string;
};

export type CommunityStats = {
  totalUsers: number;
  totalSellers: number;
  totalAdmins: number;
  totalCommunityMembers: number;
  liveListings: number;
  verifiedSellers: number;
  recentAvatars: CommunityMember[];
};

export type HomeSummary = {
  featuredListings: Listing[];
  popularCategories: Category[];
  stats: HomeStats;
  recentMembers: CommunityMember[];
};

export async function fetchHomeSummary(): Promise<HomeSummary> {
  const res = await fetch(`${API_BASE}/home/summary`, { cache: "no-store", next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Failed to fetch home summary (${res.status})`);

  const json = await res.json();
  const data = (json?.data ?? {}) as Record<string, unknown>;

  const listings = Array.isArray(data.featuredListings)
    ? (data.featuredListings as ApiListing[]).map(normalizeListing)
    : [];

  const categories = Array.isArray(data.popularCategories)
    ? (data.popularCategories as ApiCategory[]).map(normalizeCategory)
    : [];

  const s = (data.stats ?? {}) as Record<string, unknown>;

  const recentRaw = Array.isArray(data.recentMembers)
    ? data.recentMembers
    : Array.isArray(s.recentMembers)
      ? s.recentMembers
      : [];

  const recentMembers = (recentRaw as Array<Record<string, unknown>>).map((m) => ({
    id: String(m.id ?? m._id ?? ""),
    name: String(m.name ?? "User"),
    photoURL: String(m.photoURL ?? m.avatarUrl ?? m.profileImage ?? ""),
    role: String(m.role ?? "user"),
  }));

  return {
    featuredListings: listings,
    popularCategories: categories,
    stats: {
      totalListings: asNumber(s.totalListings),
      totalSellers: asNumber(s.totalSellers),
      totalAdmins: asNumber(s.totalAdmins),
      totalUsers: asNumber(s.totalUsers),
      totalCommunity: asNumber(s.totalCommunity),
      totalOrders: asNumber(s.totalOrders),
      members: asNumber(s.members),
      averageRating: asNumber(s.averageRating),
      totalReviews: asNumber(s.totalReviews),
    },
    recentMembers,
  };
}

export async function fetchCommunityStats(): Promise<CommunityStats> {
  const res = await fetch(`${API_BASE}/stats/community`, { cache: "no-store", next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Failed to fetch community stats (${res.status})`);

  const json = await res.json();
  const d = (json?.data ?? {}) as Record<string, unknown>;

  const recentAvatars = Array.isArray(d.recentAvatars)
    ? (d.recentAvatars as Array<Record<string, unknown>>).map((m) => ({
        id: String(m.id ?? m._id ?? ""),
        name: String(m.name ?? "User"),
        photoURL: String(m.avatarUrl ?? m.photoURL ?? m.profileImage ?? ""),
        role: String(m.role ?? "user"),
      }))
    : [];

  return {
    totalUsers: asNumber(d.totalUsers),
    totalSellers: asNumber(d.totalSellers),
    totalAdmins: asNumber(d.totalAdmins),
    totalCommunityMembers: asNumber(d.totalCommunityMembers),
    liveListings: asNumber(d.liveListings),
    verifiedSellers: asNumber(d.verifiedSellers),
    recentAvatars,
  };
}

/* ======================== Public Stats ======================== */

export type PublicStats = {
  listings: number;
  sellers: number;
  members: number;
  categories: number;
};

export async function fetchPublicStats(): Promise<PublicStats> {
  const res = await fetch(`${API_BASE}/analytics/public`, { cache: "no-store", next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Failed to fetch stats (${res.status})`);

  const json = await res.json();
  const d = (json?.data ?? {}) as Record<string, unknown>;

  return {
    listings: asNumber(d.listings),
    sellers: asNumber(d.sellers),
    members: asNumber(d.members),
    categories: asNumber(d.categories),
  };
}

/* ======================== Listing Detail ======================== */

const FALLBACK_IMAGE_DETAIL = PLACEHOLDER_IMAGE_DETAIL;

type ApiListingDetail = ApiListing & {
  categoryId?: string;
  sellerId?: string;
  featured?: boolean;
  updatedAt?: string;
  seller?: (NonNullable<ApiListing["seller"]> & {
    businessName?: string;
    businessDescription?: string;
    memberSince?: string;
    createdAt?: string;
    sellerStatus?: string;
  }) | null;
};

function normalizeListingDetail(item: ApiListingDetail): ListingDetail {
  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
          .filter((img): img is string => typeof img === "string" && img.length > 0)
          .map((img) => safeImageSrc(img, FALLBACK_IMAGE_DETAIL))
      : [safeImageSrc(item.imageUrl, FALLBACK_IMAGE_DETAIL)];

  const categoryName =
    typeof item.category === "string"
      ? item.category
      : item.category?.name || "Uncategorized";

  const categoryId =
    asString(item.categoryId) ||
    (typeof item.category === "object" && item.category
      ? asString(
          item.category._id ?? (item.category as { id?: string }).id
        )
      : "");

  const sellerId =
    asString(item.sellerId) ||
    (item.seller ? asString(item.seller._id ?? item.seller.id) : "");

  const seller = item.seller
    ? {
        id: sellerId,
        name: asString(item.seller.name, "Seller"),
        avatarUrl: safeImageSrc(asString(item.seller.avatarUrl ?? item.seller.profileImage), "") || undefined,
        rating:
          typeof item.seller.rating === "number"
            ? item.seller.rating
            : undefined,
        verified:
          Boolean(item.seller.verified) ||
          item.seller.sellerStatus === "approved",
        businessName: asString(item.seller.businessName) || undefined,
        businessDescription:
          asString(item.seller.businessDescription) || undefined,
        memberSince:
          asString(item.seller.memberSince ?? item.seller.createdAt) ||
          undefined,
      }
    : undefined;

  return {
    id: asString(item._id ?? item.id),
    title: asString(item.title, "Untitled listing"),
    description: asString(item.description),
    images,
    price: asNumber(item.price),
    categoryId,
    categoryName,
    condition: (item.condition as Condition) ?? "Used",
    location: asString(item.location, "Bangladesh"),
    sellerId,
    seller,
    status: (item.status as ListingStatus) ?? "approved",
    featured: Boolean(item.featured),
    views: asNumber(item.views),
    createdAt: asString(item.createdAt),
    updatedAt: asString(item.updatedAt) || undefined,
  };
}

export async function fetchListingById(id: string): Promise<ListingDetail> {
  const res = await fetch(
    `${API_BASE}/listings/${encodeURIComponent(id)}`,
    { cache: "no-store", next: { revalidate: 0 } }
  );

  const json = await parseJsonSafe(res);

  if (!res.ok) {
    const message =
      json?.message || `Failed to fetch listing (${res.status})`;
    const err = new Error(message) as Error & {
      status?: number;
      data?: unknown;
    };
    err.status = res.status;
    err.data = json;
    throw err;
  }

  const data = json?.data ?? json;
  return normalizeListingDetail(data as ApiListingDetail);
}

export async function fetchCategoryById(id: string): Promise<Category | null> {
  if (!id) return null;
  try {
    const res = await fetch(`${API_BASE}/categories/${encodeURIComponent(id)}`, { cache: "no-store" });
    const json = await parseJsonSafe(res);
    if (!res.ok) return null; // 404 -> treat as uncategorized gracefully
    const data = json?.data ?? json;
    return normalizeCategory(data as ApiCategory);
  } catch {
    return null;
  }
}

/* ======================== Seller Public & Reviews ======================== */

export type SellerPublicProfile = {
  id: string;
  name: string;
  avatarUrl?: string;
  businessName?: string;
  businessDescription?: string;
  sellerStatus?: string;
  memberSince?: string;
  verified?: boolean;
};

export async function fetchSellerPublic(
  id: string
): Promise<SellerPublicProfile | null> {
  if (!id) return null;

  try {
    // Public seller route only. A 404 means the referenced seller is missing
    // (legacy/seed data) — callers render "Unknown seller" gracefully.
    const res = await fetch(
      `${API_BASE}/users/public/${encodeURIComponent(id)}`,
      { cache: "no-store", next: { revalidate: 0 } }
    );
    if (!res.ok) return null;

    const json = await parseJsonSafe(res);
    const d = (json?.data ?? json) as Record<string, unknown>;
    if (!d) return null;

    return {
      id: asString(d._id ?? d.id ?? id),
      name: asString(d.name, "Seller"),
      avatarUrl: asString(d.profileImage ?? d.avatarUrl) || undefined,
      businessName: asString(d.businessName) || undefined,
      businessDescription: asString(d.businessDescription) || undefined,
      sellerStatus: asString(d.sellerStatus) || undefined,
      memberSince: asString(d.createdAt ?? d.memberSince) || undefined,
      verified: d.sellerStatus === "approved" || Boolean(d.verified),
    };
  } catch {
    return null;
  }
}

function normalizeReview(item: Record<string, unknown>): Review {
  const reviewer = (item.reviewer ?? item.user ?? item.buyer) as
    | Record<string, unknown>
    | undefined;

  return {
    id: asString(item._id ?? item.id),
    reviewerName: asString(
      reviewer?.name ?? item.reviewerName ?? item.name,
      "Buyer"
    ),
    reviewerAvatar:
      asString(
        reviewer?.profileImage ?? reviewer?.avatarUrl ?? item.reviewerAvatar
      ) || undefined,
    rating: Math.max(1, Math.min(5, asNumber(item.rating, 5))),
    comment: asString(item.comment ?? item.review ?? ""),
    createdAt: asString(item.createdAt),
  };
}

export async function fetchSellerReviews(
  sellerId: string,
  params?: { page?: number; limit?: number }
): Promise<{ items: Review[]; total: number; average: number }> {
  if (!sellerId) return { items: [], total: 0, average: 0 };

  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  const query = search.toString();

  const res = await fetch(
    `${API_BASE}/reviews/seller/${encodeURIComponent(sellerId)}${query ? `?${query}` : ""}`,
    { cache: "no-store", next: { revalidate: 0 } }
  );

  const json = await parseJsonSafe(res);
  if (!res.ok) return { items: [], total: 0, average: 0 };

  const data = json?.data ?? {};
  const rawItems = Array.isArray(data)
    ? data
    : Array.isArray(data.items)
      ? data.items
      : Array.isArray(data.reviews)
        ? data.reviews
        : [];

  const items = rawItems.map((r: Record<string, unknown>) =>
    normalizeReview(r)
  );
  const total = asNumber(data.total, items.length);

  const average =
    typeof data.averageRating === "number"
      ? data.averageRating
      : typeof data.average === "number"
        ? data.average
        : items.length > 0
          ? items.reduce((sum: number, r: Review) => sum + r.rating, 0) /
            items.length
          : 0;

  return { items, total, average };
}

/* ======================== Wishlist (auth: /users/me/wishlist) ======================== */
// Express JWT contract: GET/POST/DELETE /users/me/wishlist(/:listingId).
// Backend derives the user from the Bearer token (req.user.id) — no userId in URL.

export async function getWishlist(): Promise<Listing[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/users/me/wishlist", { method: "GET" });
    const data = (json as { data?: unknown }).data;
    return (Array.isArray(data) ? data : []).map((item) => normalizeListing(item as ApiListing));
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}
export async function getMyWishlistListingsAction(): Promise<Listing[]> { return getWishlist(); }

export async function fetchWishlist(): Promise<string[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/users/me/wishlist", { method: "GET" });
    const data = (json as { data?: unknown }).data;
    const items = Array.isArray(data) ? data : Array.isArray((data as { items?: unknown[] })?.items) ? (data as { items: unknown[] }).items : [];
    return items.map((item) => {
      if (typeof item === "string") return item;
      const obj = item as Record<string, unknown>;
      const listing = obj.listing as Record<string, unknown> | undefined;
      return asString(obj.listingId ?? obj._id ?? obj.id ?? listing?._id ?? listing?.id);
    }).filter(Boolean);
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}

export async function addToWishlist(listingId: string): Promise<void> {
  if (!getToken()) throw new Error("Please log in to save items.");
  await apiFetch(`/users/me/wishlist/${encodeURIComponent(listingId)}`, { method: "POST" });
}
export async function removeFromWishlist(listingId: string): Promise<void> {
  if (!getToken()) throw new Error("Please log in to continue.");
  await apiFetch(`/users/me/wishlist/${encodeURIComponent(listingId)}`, { method: "DELETE" });
}

/* ======================== Orders & Payments ======================== */

export type CreateOrderPayload = { listingId: string; shippingAddress: string };
export type CreateOrderResponse = { success: boolean; data: { _id?: string; id?: string; status?: string; paymentStatus?: string } };
export type CreateOrderActionResult =
  | { success: true; data: { id: string; status: string; paymentStatus: string }; error: null }
  | { success: false; data: null; error: string };

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderActionResult> {
  try {
    if (!getToken()) return { success: false, data: null, error: "Please log in to place an order." };
    // buyerId is derived from the JWT on the backend (req.user.id).
    const json = await apiFetch<CreateOrderResponse>("/orders", {
      method: "POST",
      body: JSON.stringify({ listingId: payload.listingId, shippingAddress: payload.shippingAddress }),
    });
    const d = json.data ?? (json as unknown as Record<string, unknown>);
    const id = asString((d as Record<string, unknown>)._id ?? (d as Record<string, unknown>).id);
    if (!id) return { success: false, data: null, error: "Order was created but no order ID was returned." };
    return {
      success: true,
      data: {
        id,
        status: asString((d as Record<string, unknown>).status, "pending"),
        paymentStatus: asString((d as Record<string, unknown>).paymentStatus, "unpaid"),
      },
      error: null,
    };
  } catch (error) {
    const status = errorStatus(error);
    if (status === 401) return { success: false, data: null, error: "Please log in to place an order." };
    return { success: false, data: null, error: error instanceof Error ? error.message : "Could not create order." };
  }
}

export type CheckoutSessionResponse = { checkoutUrl: string; sessionId?: string; orderId?: string; amount?: number };
export async function createCheckoutSession(orderId: string): Promise<CheckoutSessionResponse> {
  const json = await apiFetch<{ success: boolean; data: CheckoutSessionResponse }>("/payments/create-checkout", { method: "POST", body: JSON.stringify({ orderId }) });
  const d = (json as { data?: CheckoutSessionResponse }).data ?? (json as unknown as CheckoutSessionResponse);
  return { checkoutUrl: asString((d as CheckoutSessionResponse).checkoutUrl), sessionId: asString((d as CheckoutSessionResponse).sessionId) || undefined, orderId: asString((d as CheckoutSessionResponse).orderId) || undefined, amount: typeof (d as CheckoutSessionResponse).amount === "number" ? (d as CheckoutSessionResponse).amount : undefined };
}

export type UserAnalytics = { totalOrders: number; totalSpent: number; wishlistCount: number };
export type MyOrder = { id: string; amount: number; status: string; paymentStatus: string; shippingAddress: string; createdAt: string; listing: { id: string; title: string; images?: string[]; price?: number } | null };
export type MyPayment = { id: string; orderId: string; transactionId: string; amount: number; method: string; status: string; createdAt: string };

const EMPTY_USER_ANALYTICS: UserAnalytics = { totalOrders: 0, totalSpent: 0, wishlistCount: 0 };

export async function getMyAnalytics(): Promise<UserAnalytics> {
  if (!getToken()) return { ...EMPTY_USER_ANALYTICS };
  try {
    const json = await apiFetch<{ success: boolean; data: Partial<UserAnalytics> }>("/analytics/user/me", { method: "GET" });
    const d = json?.data ?? {};
    return { totalOrders: asNumber(d.totalOrders), totalSpent: asNumber(d.totalSpent), wishlistCount: asNumber(d.wishlistCount) };
  } catch (error) {
    if (isGracefulStatus(error)) return { ...EMPTY_USER_ANALYTICS };
    throw error;
  }
}
export async function fetchUserAnalytics(): Promise<UserAnalytics> { return getMyAnalytics(); }

export async function getSellerAnalytics(): Promise<Record<string, unknown> | null> {
  if (!getToken()) return null;
  try {
    const json = await apiFetch<{ success: boolean; data: Record<string, unknown> }>("/analytics/seller/me", { method: "GET" });
    return (json?.data ?? null) as Record<string, unknown> | null;
  } catch (error) {
    if (isGracefulStatus(error)) return null;
    throw error;
  }
}

function normalizeMyOrder(raw: Record<string, unknown>): MyOrder {
  const listing = (raw.listing ?? null) as Record<string, unknown> | null;
  const images = listing && Array.isArray(listing.images) ? (listing.images as string[]) : undefined;
  return {
    id: asString(raw._id ?? raw.id),
    amount: asNumber(raw.amount),
    status: asString(raw.status, "pending"),
    paymentStatus: asString(raw.paymentStatus, "unpaid"),
    shippingAddress: asString(raw.shippingAddress),
    createdAt: asString(raw.createdAt),
    listing: listing ? { id: asString(listing._id ?? listing.id), title: asString(listing.title, "Untitled listing"), images, price: typeof listing.price === "number" ? listing.price : undefined } : null,
  };
}

export async function getOrdersMe(): Promise<MyOrder[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/orders/me", { method: "GET" });
    return (Array.isArray(json?.data) ? json.data : []).map((item) => normalizeMyOrder(item as Record<string, unknown>));
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}
export async function fetchMyOrders(): Promise<MyOrder[]> { return getOrdersMe(); }

export async function getSellerOrders(): Promise<Record<string, unknown>[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/orders/seller/me", { method: "GET" });
    return Array.isArray(json?.data) ? (json.data as Record<string, unknown>[]) : [];
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}

function normalizeMyPayment(raw: Record<string, unknown>): MyPayment {
  return { id: asString(raw._id ?? raw.id), orderId: asString((raw.orderId as string) ?? ""), transactionId: asString(raw.transactionId, "—"), amount: asNumber(raw.amount), method: asString(raw.method, "card"), status: asString(raw.status, "pending"), createdAt: asString(raw.createdAt) };
}

export async function getMyPayments(): Promise<MyPayment[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/payments/me", { method: "GET" });
    return (Array.isArray(json?.data) ? json.data : []).map((item) => normalizeMyPayment(item as Record<string, unknown>));
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}
export async function fetchMyPayments(): Promise<MyPayment[]> { return getMyPayments(); }

export type OrderDetail = MyOrder & { sellerName: string; buyerName: string };
export async function fetchOrderById(id: string): Promise<OrderDetail> {
  const json = await apiFetch<{ success: boolean; data: Record<string, unknown> }>(`/orders/${encodeURIComponent(id)}`, { method: "GET" });
  const raw = (json?.data ?? {}) as Record<string, unknown>;
  const seller = (raw.seller ?? null) as Record<string, unknown> | null;
  const buyer = (raw.buyer ?? null) as Record<string, unknown> | null;
  return { ...normalizeMyOrder(raw), sellerName: seller ? asString(seller.name, "Seller") : "", buyerName: buyer ? asString(buyer.name, "Buyer") : "" };
}

// Card is the only payment method exposed in the UI (bKash/Nagad options removed).
export type PaymentMethodId = "card";
export const PAYMENT_METHOD_LABEL = "Card";
export async function confirmMockPayment(params: { orderId: string; secret: string; method: PaymentMethodId; sessionId?: string }): Promise<void> {
  await apiFetch("/payments/callback", { method: "POST", headers: { "x-callback-secret": params.secret }, body: JSON.stringify({ orderId: params.orderId, status: "paid", gatewayResponse: { method: params.method, sessionId: params.sessionId ?? "", gateway: "mock" } }) });
}

/* ======================== Seller / Listings / Reviews ======================== */

export async function getMySellerApplication(): Promise<Record<string, unknown> | null> {
  if (!getToken()) return null;
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/seller-applications/me", { method: "GET" });
    return (json?.data ?? null) as Record<string, unknown> | null;
  } catch (error) {
    if (isGracefulStatus(error)) return null;
    throw error;
  }
}
export async function fetchMySellerApplication(): Promise<Record<string, unknown> | null> { return getMySellerApplication(); }

export async function createSellerApplication(payload: { businessName: string; businessDescription: string; nidOrDocument: string }): Promise<void> {
  if (!getToken()) throw new Error("Please log in to continue.");
  // userId is derived from the JWT on the backend (req.user.id).
  await apiFetch("/seller-applications", { method: "POST", body: JSON.stringify({ businessName: payload.businessName, businessDescription: payload.businessDescription, nidOrDocument: payload.nidOrDocument }) });
}
export async function submitSellerApplication(payload: { businessName: string; businessDescription: string; nidOrDocument: string }): Promise<void> { return createSellerApplication(payload); }

export async function getSellerListings(): Promise<Listing[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/listings/seller/me", { method: "GET" });
    return (Array.isArray(json?.data) ? (json.data as ApiListing[]) : []).map(normalizeListing);
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}

export async function createListing(payload: { title: string; description: string; price: number; categoryId: string; condition: string; location: string; images: string[] }): Promise<Record<string, unknown>> {
  if (!getToken()) throw new Error("Please log in to continue.");
  // sellerId is derived from the JWT on the backend; base64 data URIs are never sent/stored.
  const json = await apiFetch<{ success: boolean; data: Record<string, unknown> }>("/listings", { method: "POST", body: JSON.stringify({ ...payload, images: cleanImageUrls(payload.images) }) });
  return (json?.data ?? {}) as Record<string, unknown>;
}

export async function getMyReviews(): Promise<Record<string, unknown>[]> {
  if (!getToken()) return [];
  try {
    const json = await apiFetch<{ success: boolean; data: unknown }>("/reviews/me", { method: "GET" });
    return Array.isArray(json?.data) ? (json.data as Record<string, unknown>[]) : [];
  } catch (error) {
    if (isGracefulStatus(error)) return [];
    throw error;
  }
}

export async function createReview(payload: { orderId: string; rating: number; comment: string }): Promise<void> {
  if (!getToken()) throw new Error("Please log in to continue.");
  // reviewerId is derived from the JWT on the backend (req.user.id).
  await apiFetch("/reviews", { method: "POST", body: JSON.stringify({ orderId: payload.orderId, rating: payload.rating, comment: payload.comment }) });
}

export async function askBechedawAssistant(message: string, history: { role: "user" | "assistant"; content: string }[] = []): Promise<{ reply: string; recommendedListingIds: string[] }> {
  const json = await apiFetch<{ success: boolean; data: { reply: string; recommendedListingIds: string[] } }>("/ai/chat", { method: "POST", body: JSON.stringify({ message, history }) });
  return json.data;
}

/* ======================== Server Action Wrappers ======================== */

export type ActionResult<T> =
  | { success: true; data: T; error: null }
  | { success: false; data: null; error: string };

export type HomePageData = {
  home: HomeSummary | null;
  categories: Category[];
  community: CommunityStats | null;
};

export async function getHomePageDataAction(): Promise<HomePageData> {
  const [homeResult, categoriesResult, communityResult] =
    await Promise.allSettled([
      fetchHomeSummary(),
      fetchCategories(),
      fetchCommunityStats(),
    ]);

  return {
    home: homeResult.status === "fulfilled" ? homeResult.value : null,
    categories:
      categoriesResult.status === "fulfilled" ? categoriesResult.value : [],
    community:
      communityResult.status === "fulfilled" ? communityResult.value : null,
  };
}

export type ListingsPageData = {
  items: Listing[];
  categories: Category[];
  error: string | null;
};

export async function getListingsPageDataAction(params?: {
  sort?: string;
  limit?: number;
}): Promise<ListingsPageData> {
  try {
    const [listingsResult, categoriesResult] = await Promise.allSettled([
      fetchListings({
        limit: params?.limit ?? 50,
        sort: params?.sort ?? "newest",
      }),
      fetchCategories(),
    ]);

    return {
      items:
        listingsResult.status === "fulfilled"
          ? listingsResult.value.items
          : [],
      categories:
        categoriesResult.status === "fulfilled" ? categoriesResult.value : [],
      error:
        listingsResult.status === "rejected"
          ? "Couldn't load listings from the server."
          : null,
    };
  } catch (error) {
    console.error("[action] getListingsPageDataAction failed", error);
    return {
      items: [],
      categories: [],
      error: "Couldn't load listings from the server.",
    };
  }
}

export async function getCategoriesAction(): Promise<Category[]> {
  try {
    return await fetchCategories();
  } catch (error) {
    console.error("[action] getCategoriesAction failed", error);
    return [];
  }
}

export async function getPublicCategoriesAction(): Promise<{
  items: PublicCategory[];
  error: string | null;
}> {
  try {
    const items = await fetchPublicCategories();
    return { items, error: null };
  } catch (error) {
    console.error("[action] getPublicCategoriesAction failed", error);
    return { items: [], error: "Couldn't load categories." };
  }
}

export async function getCommunityStatsAction(): Promise<CommunityStats | null> {
  try {
    return await fetchCommunityStats();
  } catch (error) {
    console.error("[action] getCommunityStatsAction failed", error);
    return null;
  }
}

export async function getPublicStatsAction(): Promise<PublicStats | null> {
  try {
    return await fetchPublicStats();
  } catch (error) {
    console.error("[action] getPublicStatsAction failed", error);
    return null;
  }
}