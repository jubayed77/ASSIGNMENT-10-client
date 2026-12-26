"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, MapPin, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { fetchCategories, fetchListings } from "@/lib/api";
import { Category, Condition, Listing } from "@/lib/types";

const CONDITIONS: Condition[] = ["New", "Like New", "Used", "Refurbished"];
const LOCATIONS = ["All locations", "Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const;
const PAGE_SIZE = 8;
const MIN_PRICE = 0;
const MAX_PRICE = 100000;

function parseNumber(value: string | null, fallback: number) {
  if (value === null || value === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

type FilterPanelProps = {
  categories: Category[];
  selectedCategories: string[];
  onToggleCategory: (id: string) => void;
  onClearCategories: () => void;
  selectedConditions: Condition[];
  onToggleCondition: (c: Condition) => void;
  priceRange: [number, number];
  onPriceRangeChange: (v: [number, number]) => void;
  location: string;
  onLocationChange: (v: string) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
};

function FilterPanel({
  categories,
  selectedCategories,
  onToggleCategory,
  onClearCategories,
  selectedConditions,
  onToggleCondition,
  priceRange,
  onPriceRangeChange,
  location,
  onLocationChange,
  onClear,
  hasActiveFilters,
}: FilterPanelProps) {
  const [minPrice, maxPrice] = priceRange;

  const handleMinInput = (raw: string) => {
    const nextMin = Math.min(Math.max(MIN_PRICE, parseNumber(raw, MIN_PRICE)), maxPrice);
    onPriceRangeChange([nextMin, maxPrice]);
  };

  const handleMaxInput = (raw: string) => {
    const nextMax = Math.max(Math.min(MAX_PRICE, parseNumber(raw, MAX_PRICE)), minPrice);
    onPriceRangeChange([minPrice, nextMax]);
  };

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-[#0F172A]">Filters</h2>
        {hasActiveFilters && (
          <button onClick={onClear} className="text-xs font-medium text-[#0F766E] hover:underline">
            Clear all
          </button>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-[#0F172A]">Category</h3>
        <div className="mt-3 space-y-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
            <Checkbox
              checked={selectedCategories.length === 0}
              onCheckedChange={() => onClearCategories()}
            />
            All categories
          </label>
          {categories.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
              <Checkbox
                checked={selectedCategories.includes(c.id)}
                onCheckedChange={() => onToggleCategory(c.id)}
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-6">
        <h3 className="text-sm font-semibold text-[#0F172A]">Price range (৳)</h3>
        <Slider
          min={MIN_PRICE}
          max={MAX_PRICE}
          step={500}
          value={priceRange}
          onValueChange={(v) => {
            const arr = Array.isArray(v) ? v : [Number(v), Number(v)];
            onPriceRangeChange([Number(arr[0] ?? MIN_PRICE), Number(arr[1] ?? MAX_PRICE)]);
          }}
          className="mt-5"
        />
        <div className="mt-3 flex items-center gap-3">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">৳</span>
            <Input
              type="number"
              min={MIN_PRICE}
              max={maxPrice}
              value={minPrice}
              onChange={(e) => handleMinInput(e.target.value)}
              className="h-9 pl-7 text-xs"
              aria-label="Minimum price"
            />
          </div>
          <span className="text-xs text-slate-400">to</span>
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">৳</span>
            <Input
              type="number"
              min={minPrice}
              max={MAX_PRICE}
              value={maxPrice}
              onChange={(e) => handleMaxInput(e.target.value)}
              className="h-9 pl-7 text-xs"
              aria-label="Maximum price"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-6">
        <h3 className="text-sm font-semibold text-[#0F172A]">Condition</h3>
        <div className="mt-3 space-y-2.5">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
              <Checkbox
                checked={selectedConditions.includes(c)}
                onCheckedChange={() => onToggleCondition(c)}
              />
              {c}
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-6">
        <h3 className="text-sm font-semibold text-[#0F172A]">Location</h3>
        <div className="mt-3">
          <Select
            value={location}
            onValueChange={(v) => {
              if (typeof v === "string") onLocationChange(v);
            }}
          >
            <SelectTrigger className="w-full">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <SelectValue placeholder="All locations" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function BrowsePageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState(() => searchParams.get("sort") ?? "newest");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const raw = searchParams.get("categories");
    return raw ? raw.split(",").filter(Boolean) : [];
  });
  const [selectedConditions, setSelectedConditions] = useState<Condition[]>(() => {
    const raw = searchParams.get("conditions");
    if (!raw) return [];
    const allowed = new Set<string>(CONDITIONS);
    return raw.split(",").filter((c): c is Condition => allowed.has(c));
  });
  const [priceRange, setPriceRange] = useState<[number, number]>(() => [
    Math.max(MIN_PRICE, parseNumber(searchParams.get("minPrice"), MIN_PRICE)),
    Math.min(MAX_PRICE, parseNumber(searchParams.get("maxPrice"), MAX_PRICE)),
  ]);
  const [location, setLocation] = useState(() => searchParams.get("location") ?? "All locations");
  const [page, setPage] = useState(1);

  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync filters to URL (shareable / back-button friendly)
  const selectedCategoriesKey = selectedCategories.join(",");
  const selectedConditionsKey = selectedConditions.join(",");
  const minPrice = priceRange[0];
  const maxPrice = priceRange[1];

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (sort !== "newest") params.set("sort", sort);
    if (selectedCategoriesKey) params.set("categories", selectedCategoriesKey);
    if (selectedConditionsKey) params.set("conditions", selectedConditionsKey);
    if (minPrice !== MIN_PRICE) params.set("minPrice", String(minPrice));
    if (maxPrice !== MAX_PRICE) params.set("maxPrice", String(maxPrice));
    if (location !== "All locations") params.set("location", location);

    const next = params.toString();
    const current = typeof window !== "undefined" ? window.location.search.replace(/^\?/, "") : "";
    if (next !== current) {
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    }
  }, [query, sort, selectedCategoriesKey, selectedConditionsKey, minPrice, maxPrice, location, pathname, router]);

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedConditions.length > 0 ||
    priceRange[0] !== MIN_PRICE ||
    priceRange[1] !== MAX_PRICE ||
    location !== "All locations" ||
    query.trim() !== "";

  const clearFilters = () => {
    setQuery("");
    setSelectedCategories([]);
    setSelectedConditions([]);
    setPriceRange([MIN_PRICE, MAX_PRICE]);
    setLocation("All locations");
    setPage(1);
  };

  const toggleCategory = (id: string) => {
    setPage(1);
    setSelectedCategories((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCondition = (c: Condition) => {
    setPage(1);
    setSelectedConditions((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [listingsRes, categoriesRes] = await Promise.allSettled([
          fetchListings({ limit: 50, sort }),
          fetchCategories(),
        ]);
        if (cancelled) return;
        if (listingsRes.status === "fulfilled") setListings(listingsRes.value.items);
        else {
          setListings([]);
          setError("Couldn't load listings from the server.");
        }
        if (categoriesRes.status === "fulfilled") setCategories(categoriesRes.value);
        else setCategories([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [sort]);

  // Dynamic filtering: AND across filter types, OR within multi-select groups
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    const selectedCategoryNames = new Set(
      categories.filter((c) => selectedCategories.includes(c.id)).map((c) => c.name.toLowerCase())
    );
    const selectedCategoryIds = new Set(selectedCategories);

    return listings.filter((l) => {
      const matchesQuery =
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q);

      const matchesPrice = l.price >= priceRange[0] && l.price <= priceRange[1];
      const matchesCondition = selectedConditions.length === 0 || selectedConditions.includes(l.condition); // OR
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategoryIds.has(l.category) ||
        selectedCategoryNames.has(l.category.toLowerCase()); // OR
      const matchesLocation =
        location === "All locations" || l.location.toLowerCase().includes(location.toLowerCase());

      return matchesQuery && matchesPrice && matchesCondition && matchesCategory && matchesLocation; // AND
    });
  }, [listings, query, priceRange, selectedConditions, selectedCategories, categories, location]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const filterPanelProps: FilterPanelProps = {
    categories,
    selectedCategories,
    onToggleCategory: toggleCategory,
    onClearCategories: () => {
      setPage(1);
      setSelectedCategories([]);
    },
    selectedConditions,
    onToggleCondition: toggleCondition,
    priceRange,
    onPriceRangeChange: (v) => {
      setPage(1);
      setPriceRange(v);
    },
    location,
    onLocationChange: (v) => {
      setPage(1);
      setLocation(v);
    },
    onClear: clearFilters,
    hasActiveFilters,
  };

  return (
    <main className="bg-[#F8FAFC]">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-sm font-medium text-[#0F766E]">Marketplace</p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Browse listings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Discover pre-owned goods from trusted sellers across Bangladesh. Filter by category, price, condition, and location.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex gap-8">
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <FilterPanel {...filterPanelProps} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search by title, category, or location..."
                  className="h-11 pl-9 pr-9"
                  aria-label="Search listings"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Select
                  value={sort}
                  onValueChange={(v) => {
                    if (typeof v === "string") {
                      setSort(v);
                      setPage(1);
                    }
                  }}
                >
                  <SelectTrigger className="h-11 w-full sm:w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Sheet>
                  <SheetTrigger asChild className="lg:hidden">
                    <Button variant="outline" className="h-11 shrink-0">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[320px] overflow-y-auto sm:w-[360px]">
                    <SheetHeader>
                      <SheetTitle className="font-heading">Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6 px-1">
                      <FilterPanel {...filterPanelProps} />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                {loading ? (
                  "Loading listings..."
                ) : (
                  <>
                    <span className="font-semibold text-[#0F172A]">{filtered.length}</span>{" "}
                    {filtered.length === 1 ? "result" : "results"}
                    {query ? <span> for “{query}”</span> : null}
                  </>
                )}
              </p>
              {hasActiveFilters && !loading && (
                <button onClick={clearFilters} className="text-sm font-medium text-[#0F766E] hover:underline">
                  Clear filters
                </button>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {error}
              </div>
            )}

            {loading ? (
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ListingCardSkeleton key={i} />
                ))}
              </div>
            ) : pageItems.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                  <Search className="h-6 w-6" />
                </div>
                <p className="mt-4 font-heading text-lg font-semibold text-[#0F172A]">No listings found</p>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Try adjusting your filters, changing the location, or searching with a different keyword.
                </p>
                <Button onClick={clearFilters} className="mt-5 rounded-xl bg-[#0F766E] hover:bg-[#115E59]">
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {pageItems.map((l) => (
                  <ListingCard key={l.id} listing={l} />
                ))}
              </div>
            )}

            {!loading && filtered.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg">
                  Previous
                </Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={page === i + 1 ? "default" : "outline"}
                    className={page === i + 1 ? "rounded-lg bg-[#0F766E] hover:bg-[#115E59]" : "rounded-lg"}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg">
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <main className="bg-[#F8FAFC]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <BrowsePageContent />
    </Suspense>
  );
}
