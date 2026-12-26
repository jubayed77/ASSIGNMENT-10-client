import { Category, Condition, Listing, ListingDetail, ListingStatus, Review } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export type ApiError = {
  success: false;
  message: string;
  error?: { details?: Array<{ field?: string; message?: string }> };
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  role: "user" | "seller" | "admin";
  sellerStatus?: "pending" | "approved" | "rejected";
  isActive?: boolean;
};

export type AuthResponse = {
  success: true;
  data: { token: string; user: AuthUser };
};

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const row = document.cookie.split("; ").find((r) => r.startsWith(`${name}=`));
  if (!row) return null;
  const value = row.slice(name.length + 1);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Write the proxy-visible cookies from the current auth state. */
export function syncAuthCookies(token: string, user: AuthUser) {
  if (typeof document === "undefined") return;
  // Non-httpOnly cookie so the Next proxy can do presence checks.
  document.cookie = `bechedaw_token=${encodeURIComponent(token)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
  document.cookie = `bechedaw_role=${encodeURIComponent(user.role)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
  document.cookie = `bechedaw_seller_status=${encodeURIComponent(user.sellerStatus ?? "")}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  const local = localStorage.getItem("bechedaw_token");
  if (local) return local;
  // Self-heal: cookie still valid but localStorage missing (e.g. cleared site
  // data). Without this, the proxy lets the client into /dashboard while the
  // client bounces back to /login — an infinite redirect loop.
  const cookie = getCookieValue("bechedaw_token");
  if (cookie) {
    localStorage.setItem("bechedaw_token", cookie);
    return cookie;
  }
  return null;
}

export function storeAuth(token: string, user: AuthUser) {
  localStorage.setItem("bechedaw_token", token);
  localStorage.setItem("bechedaw_user", JSON.stringify(user));
  syncAuthCookies(token, user);
}

export function clearAuth() {
  localStorage.removeItem("bechedaw_token");
  localStorage.removeItem("bechedaw_user");
  document.cookie = "bechedaw_token=; path=/; max-age=0";
  document.cookie = "bechedaw_role=; path=/; max-age=0";
  document.cookie = "bechedaw_seller_status=; path=/; max-age=0";
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("bechedaw_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, cache: "no-store" });
  const json = await parseJsonSafe(res);

  if (!res.ok) {
    const message = (json && (json.message || json.error?.message)) || `Request failed (${res.status})`;
    const err = new Error(message) as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json as T;
}

export async function loginApi(payload: { email: string; password: string }): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const message = json?.message || "Invalid email or password";
    const err = new Error(message) as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json as AuthResponse;
}

export async function registerApi(payload: {
  name: string;
  email: string;
  password: string;
  profileImage?: string;
  role: "user" | "seller";
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const message = json?.message || "Registration failed";
    const err = new Error(message) as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json as AuthResponse;
}

export async function getMeApi(): Promise<{ success: true; data: AuthUser }> {
  return apiFetch<{ success: true; data: AuthUser }>("/auth/me", { method: "GET" });
}

export async function logoutApi(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    // best-effort
  }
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

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function normalizeListing(item: ApiListing): Listing {
  const category =
    typeof item.category === "string"
      ? item.category
      : item.category?.name || "Uncategorized";

  const imageUrl =
    item.imageUrl || (Array.isArray(item.images) && item.images[0]) || FALLBACK_IMAGE;

  const seller = item.seller
    ? {
        id: asString(item.seller._id ?? item.seller.id),
        name: asString(item.seller.name, "Seller"),
        avatarUrl: asString(item.seller.avatarUrl ?? item.seller.profileImage),
        rating: typeof item.seller.rating === "number" ? item.seller.rating : undefined,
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

export function normalizeCategory(item: ApiCategory): Category {
  return {
    id: asString(item._id ?? item.id),
    name: asString(item.name, "Category"),
    icon: asString(item.icon, "Smartphone"),
  };
}

export async function fetchListings(
  params?: Record<string, string | number | undefined>
): Promise<{ items: Listing[]; total: number; page: number; totalPages: number }> {
  const search = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") search.set(key, String(value));
    }
  }

  const query = search.toString();
  const res = await fetch(`${API_BASE}/listings${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch listings (${res.status})`);
  }

  const json = await res.json();
  const data = json?.data ?? {};
  const items = Array.isArray(data.items) ? data.items.map(normalizeListing) : [];

  return {
    items,
    total: asNumber(data.total, items.length),
    page: asNumber(data.page, 1),
    totalPages: asNumber(data.totalPages, 1),
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE}/categories`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch categories (${res.status})`);
  }
  const json = await res.json();
  const data = json?.data;
  const items = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
  return items.map(normalizeCategory);
}

/* -------------------------------------------------------------------------- */
/* Public homepage summary (featured listings + popular categories + stats)    */
/* -------------------------------------------------------------------------- */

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

export type HomeSummary = {
  featuredListings: Listing[];
  popularCategories: Category[];
  stats: HomeStats;
  recentMembers: CommunityMember[];
};

/** GET /home/summary — real server data for the homepage sections. */
export async function fetchHomeSummary(): Promise<HomeSummary> {
  const res = await fetch(`${API_BASE}/home/summary`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch home summary (${res.status})`);
  }
  const json = await res.json();
  const data = (json?.data ?? {}) as Record<string, unknown>;

  const listings = Array.isArray(data.featuredListings)
    ? (data.featuredListings as ApiListing[]).map(normalizeListing)
    : [];
  const categories = Array.isArray(data.popularCategories)
    ? (data.popularCategories as ApiCategory[]).map(normalizeCategory)
    : [];
  const s = (data.stats ?? {}) as Record<string, unknown>;

  const recentMembers = Array.isArray(data.recentMembers)
    ? (data.recentMembers as Array<Record<string, unknown>>).map((m) => ({
        id: String(m.id ?? m._id ?? ""),
        name: String(m.name ?? "User"),
        photoURL: String(m.photoURL ?? ""),
        role: String(m.role ?? "user"),
      }))
    : [];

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

/* -------------------------------------------------------------------------- */
/* Public categories (with listing counts) + public site stats                 */
/* -------------------------------------------------------------------------- */

export type PublicCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  listingCount: number;
};

export async function fetchPublicCategories(): Promise<PublicCategory[]> {
  const res = await fetch(`${API_BASE}/categories/public`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch categories (${res.status})`);
  }
  const json = await res.json();
  const data = json?.data;
  const items: unknown[] = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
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

export type PublicStats = {
  listings: number;
  sellers: number;
  members: number;
  categories: number;
};

export async function fetchPublicStats(): Promise<PublicStats> {
  const res = await fetch(`${API_BASE}/analytics/public`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch stats (${res.status})`);
  }
  const json = await res.json();
  const d = (json?.data ?? {}) as Record<string, unknown>;
  return {
    listings: asNumber(d.listings),
    sellers: asNumber(d.sellers),
    members: asNumber(d.members),
    categories: asNumber(d.categories),
  };
}

/* -------------------------------------------------------------------------- */
/* Listing details + related API helpers                                      */
/* -------------------------------------------------------------------------- */

const FALLBACK_IMAGE_DETAIL =
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=1200";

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

export function normalizeListingDetail(item: ApiListingDetail): ListingDetail {
  const images = Array.isArray(item.images) && item.images.length > 0
    ? item.images.filter((img): img is string => typeof img === "string" && img.length > 0)
    : item.imageUrl
      ? [item.imageUrl]
      : [FALLBACK_IMAGE_DETAIL];

  const categoryName =
    typeof item.category === "string"
      ? item.category
      : item.category?.name || "Uncategorized";

  const categoryId =
    asString(item.categoryId) ||
    (typeof item.category === "object" && item.category ? asString(item.category._id ?? (item.category as { id?: string }).id) : "");

  const sellerId =
    asString(item.sellerId) ||
    (item.seller ? asString(item.seller._id ?? item.seller.id) : "");

  const seller = item.seller
    ? {
        id: sellerId,
        name: asString(item.seller.name, "Seller"),
        avatarUrl: asString(item.seller.avatarUrl ?? item.seller.profileImage),
        rating: typeof item.seller.rating === "number" ? item.seller.rating : undefined,
        verified:
          Boolean(item.seller.verified) ||
          item.seller.sellerStatus === "approved",
        businessName: asString(item.seller.businessName) || undefined,
        businessDescription: asString(item.seller.businessDescription) || undefined,
        memberSince: asString(item.seller.memberSince ?? item.seller.createdAt) || undefined,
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
  const res = await fetch(`${API_BASE}/listings/${encodeURIComponent(id)}`, { cache: "no-store" });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const message = json?.message || `Failed to fetch listing (${res.status})`;
    const err = new Error(message) as Error & { status?: number; data?: unknown };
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
    if (!res.ok) return null;
    const data = json?.data ?? json;
    return normalizeCategory(data as ApiCategory);
  } catch {
    return null;
  }
}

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

export async function fetchSellerPublic(id: string): Promise<SellerPublicProfile | null> {
  if (!id) return null;
  // Try public endpoint first, then fall back to generic (may fail if protected).
  const candidates = [`/users/public/${encodeURIComponent(id)}`, `/users/${encodeURIComponent(id)}`];
  for (const path of candidates) {
    try {
      const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
      const json = await parseJsonSafe(res);
      if (!res.ok) continue;
      const d = json?.data ?? json;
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
      // try next
    }
  }
  return null;
}

function normalizeReview(item: Record<string, unknown>): Review {
  const reviewer = (item.reviewer ?? item.user ?? item.buyer) as Record<string, unknown> | undefined;
  return {
    id: asString(item._id ?? item.id),
    reviewerName: asString(reviewer?.name ?? item.reviewerName ?? item.name, "Buyer"),
    reviewerAvatar: asString(reviewer?.profileImage ?? reviewer?.avatarUrl ?? item.reviewerAvatar) || undefined,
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
    { cache: "no-store" }
  );
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    // Reviews are non-critical; return empty on failure.
    return { items: [], total: 0, average: 0 };
  }
  const data = json?.data ?? {};
  const rawItems = Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : Array.isArray(data.reviews) ? data.reviews : [];
  const items = rawItems.map((r: Record<string, unknown>) => normalizeReview(r));
  const total = asNumber(data.total, items.length);
  const average =
    typeof data.averageRating === "number"
      ? data.averageRating
      : typeof data.average === "number"
        ? data.average
        : items.length > 0
          ? items.reduce((sum: number, r: Review) => sum + r.rating, 0) / items.length
          : 0;
  return { items, total, average };
}

export async function fetchWishlist(): Promise<string[]> {
  const json = await apiFetch<{ success: boolean; data: unknown }>("/users/me/wishlist", { method: "GET" });
  const data = (json as { data?: unknown }).data;
  const items = Array.isArray(data)
    ? data
    : Array.isArray((data as { items?: unknown[] })?.items)
      ? (data as { items: unknown[] }).items
      : [];
  return items
    .map((item) => {
      if (typeof item === "string") return item;
      const obj = item as Record<string, unknown>;
      const listing = obj.listing as Record<string, unknown> | undefined;
      return asString(obj.listingId ?? obj._id ?? obj.id ?? listing?._id ?? listing?.id);
    })
    .filter(Boolean);
}

export async function addToWishlist(listingId: string): Promise<void> {
  await apiFetch(`/users/me/wishlist/${encodeURIComponent(listingId)}`, { method: "POST" });
}

export async function removeFromWishlist(listingId: string): Promise<void> {
  await apiFetch(`/users/me/wishlist/${encodeURIComponent(listingId)}`, { method: "DELETE" });
}

export type CreateOrderPayload = { listingId: string; shippingAddress: string };
export type CreateOrderResponse = { success: boolean; data: { _id?: string; id?: string; status?: string; paymentStatus?: string } };

export async function createOrder(payload: CreateOrderPayload): Promise<{ id: string; status: string; paymentStatus: string }> {
  const json = await apiFetch<CreateOrderResponse>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const d = json.data ?? (json as unknown as Record<string, unknown>);
  const id = asString((d as Record<string, unknown>)._id ?? (d as Record<string, unknown>).id);
  return {
    id,
    status: asString((d as Record<string, unknown>).status, "pending"),
    paymentStatus: asString((d as Record<string, unknown>).paymentStatus, "unpaid"),
  };
}

export type CheckoutSessionResponse = {
  checkoutUrl: string;
  sessionId?: string;
  orderId?: string;
  amount?: number;
};

export async function createCheckoutSession(orderId: string): Promise<CheckoutSessionResponse> {
  const json = await apiFetch<{ success: boolean; data: CheckoutSessionResponse }>("/payments/create-checkout", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
  const d = (json as { data?: CheckoutSessionResponse }).data ?? (json as unknown as CheckoutSessionResponse);
  return {
    checkoutUrl: asString((d as CheckoutSessionResponse).checkoutUrl),
    sessionId: asString((d as CheckoutSessionResponse).sessionId) || undefined,
    orderId: asString((d as CheckoutSessionResponse).orderId) || undefined,
    amount: typeof (d as CheckoutSessionResponse).amount === "number" ? (d as CheckoutSessionResponse).amount : undefined,
  };
}

/* -------------------------------------------------------------------------- */
/* User dashboard (GET /analytics/user/me, /orders/me, /payments/me)          */
/* -------------------------------------------------------------------------- */

export type UserAnalytics = {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
};

export type MyOrder = {
  id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: string;
  createdAt: string;
  listing: { id: string; title: string; images?: string[]; price?: number } | null;
};

export type MyPayment = {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
};

export async function fetchUserAnalytics(): Promise<UserAnalytics> {
  const json = await apiFetch<{ success: boolean; data: Partial<UserAnalytics> }>("/analytics/user/me", { method: "GET" });
  const d = json?.data ?? {};
  return {
    totalOrders: asNumber(d.totalOrders),
    totalSpent: asNumber(d.totalSpent),
    wishlistCount: asNumber(d.wishlistCount),
  };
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
    listing: listing
      ? {
          id: asString(listing._id ?? listing.id),
          title: asString(listing.title, "Untitled listing"),
          images,
          price: typeof listing.price === "number" ? listing.price : undefined,
        }
      : null,
  };
}

export async function fetchMyOrders(): Promise<MyOrder[]> {
  const json = await apiFetch<{ success: boolean; data: unknown }>("/orders/me", { method: "GET" });
  const data = json?.data;
  const items = Array.isArray(data) ? data : [];
  return items.map((item) => normalizeMyOrder(item as Record<string, unknown>));
}

function normalizeMyPayment(raw: Record<string, unknown>): MyPayment {
  return {
    id: asString(raw._id ?? raw.id),
    orderId: asString((raw.orderId as string) ?? ""),
    transactionId: asString(raw.transactionId, "—"),
    amount: asNumber(raw.amount),
    method: asString(raw.method, "card"),
    status: asString(raw.status, "pending"),
    createdAt: asString(raw.createdAt),
  };
}

export async function fetchMyPayments(): Promise<MyPayment[]> {
  const json = await apiFetch<{ success: boolean; data: unknown }>("/payments/me", { method: "GET" });
  const data = json?.data;
  const items = Array.isArray(data) ? data : [];
  return items.map((item) => normalizeMyPayment(item as Record<string, unknown>));
}

/* -------------------------------------------------------------------------- */
/* Order detail + mock gateway payment (payment/mock, /success, /cancel)       */
/* -------------------------------------------------------------------------- */

export type OrderDetail = MyOrder & {
  sellerName: string;
  buyerName: string;
};

/** GET /orders/:id — populated order (listing + buyer + seller). Auth required. */
export async function fetchOrderById(id: string): Promise<OrderDetail> {
  const json = await apiFetch<{ success: boolean; data: Record<string, unknown> }>(
    `/orders/${encodeURIComponent(id)}`,
    { method: "GET" }
  );
  const raw = (json?.data ?? {}) as Record<string, unknown>;
  const seller = (raw.seller ?? null) as Record<string, unknown> | null;
  const buyer = (raw.buyer ?? null) as Record<string, unknown> | null;
  return {
    ...normalizeMyOrder(raw),
    sellerName: seller ? asString(seller.name, "Seller") : "",
    buyerName: buyer ? asString(buyer.name, "Buyer") : "",
  };
}

export type PaymentMethodId = "bkash" | "nagad" | "card";

/**
 * Confirms a mock-gateway payment (POST /payments/callback).
 * The mock checkout redirect carries a one-off `secret` which must be sent as
 * the `x-callback-secret` header — the server rejects forged callbacks.
 * The transaction ID is generated server-side; amount is read from the DB.
 */
export async function confirmMockPayment(params: {
  orderId: string;
  secret: string;
  method: PaymentMethodId;
  sessionId?: string;
}): Promise<void> {
  await apiFetch("/payments/callback", {
    method: "POST",
    headers: { "x-callback-secret": params.secret },
    body: JSON.stringify({
      orderId: params.orderId,
      status: "paid",
      gatewayResponse: {
        method: params.method,
        sessionId: params.sessionId ?? "",
        gateway: "mock",
      },
    }),
  });
}
