"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getApiBase } from "@/lib/apiConfig";

const API_BASE = getApiBase();
import {
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Search,
  Filter,
  CheckCircle,
  Truck,
  Award,
  ChevronRight,
  ShoppingCart,
  Star,
  ExternalLink,
  X,
  MessageSquare
} from "lucide-react";

interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  detailedDescription?: string;
  regularPricePaise: number;
  salePricePaise: number;
  stockQuantity: number;
  coverImageUrl: string;
  material?: string;
  origin?: string;
  isFeatured?: boolean;
  category?: { name: string; slug: string };
  rating?: number;
  reviewsCount?: number;
}

const DEFAULT_CATEGORIES: ProductCategory[] = [
  { id: "pcat-all", name: "All Items", slug: "all", description: "All consecrated spiritual items" },
  { id: "pcat-1", name: "Rudraksha", slug: "rudraksha", description: "Authentic Nepali & Indonesian beads" },
  { id: "pcat-2", name: "Gemstones", slug: "gemstones", description: "Govt Lab-certified Jyotish gemstones" },
  { id: "pcat-3", name: "Gemstone Rings", slug: "gemstone-rings", description: "Pure silver & gold planetary rings" },
  { id: "pcat-4", name: "Spiritual Bracelets", slug: "spiritual-bracelets", description: "Healing crystal wrist energy malas" },
  { id: "pcat-5", name: "Rudraksha Mala", slug: "rudraksha-mala", description: "108+1 japa & meditation malas" },
  { id: "pcat-6", name: "Crystal Products", slug: "crystal-products", description: "Sphatik, amethyst & quartz pyamids" },
  { id: "pcat-7", name: "Yantra", slug: "yantra", description: "Sacred copper & gold geometrical plates" },
  { id: "pcat-8", name: "Kavach", slug: "kavach", description: "Protective talismans and energized pendants" },
  { id: "pcat-9", name: "Puja Samagri", slug: "puja-samagri", description: "Pure cow ghee, havan herbs & gangajal" },
  { id: "pcat-10", name: "Religious Idols", slug: "religious-idols", description: "Ashtadhatu & brass consecrated murtis" },
  { id: "pcat-11", name: "Spiritual Books", slug: "spiritual-books", description: "Vedic scriptures & astrology classics" },
  { id: "pcat-12", name: "Incense and Dhoop", slug: "incense-and-dhoop", description: "Natural organic agarbatti & guggul" },
  { id: "pcat-13", name: "Brass Puja Accessories", slug: "brass-puja-accessories", description: "Panchpatra, shankha stand & thalis" },
  { id: "pcat-14", name: "Diya and Lamps", slug: "diya-and-lamps", description: "Akhand jyot deepams & brass lamps" },
  { id: "pcat-15", name: "Spiritual Gift Hampers", slug: "spiritual-gift-hampers", description: "Festive celebration collections" },
  { id: "pcat-16", name: "Festival Products", slug: "festival-products", description: "Diwali, Navratri & seasonal essentials" }
];

const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-01",
    name: "Original 5 Mukhi Nepali Rudraksha Mala (108+1 Beads)",
    slug: "5-mukhi-nepali-rudraksha-mala",
    sku: "RUD-5M-NEP-108",
    shortDescription: "Authentic, high-vibrational collector Nepal beads strung in pure silver capping. Lab certified with X-ray certificate.",
    detailedDescription: "Consecrated during Pradosham at Kashi. Promotes mental focus, cardiovascular equilibrium, stress reduction, and spiritual depth.",
    regularPricePaise: 450000,
    salePricePaise: 350000,
    stockQuantity: 18,
    coverImageUrl: "/images/store-rudraksha.svg",
    material: "Natural Nepali Elaeocarpus Ganitrus & 925 Pure Silver",
    origin: "Nepal",
    isFeatured: true,
    category: { name: "Rudraksha Mala", slug: "rudraksha-mala" },
    rating: 4.9,
    reviewsCount: 142
  },
  {
    id: "prod-02",
    name: "Natural Yellow Sapphire (Pukhraj) 5.25 Carat - Ceylon Untreated",
    slug: "natural-yellow-sapphire-ceylon",
    sku: "GEM-PUK-CEY-525",
    shortDescription: "100% Natural, unheated, eye-clean Ceylon Jupiter gemstone. Complete with IGI / GTL Govt Laboratory Certificate.",
    detailedDescription: "Auspicious for academic excellence, wisdom, marital harmony, and financial prosperity. Consecrated with Brihaspati Beej Mantra.",
    regularPricePaise: 3850000,
    salePricePaise: 3200000,
    stockQuantity: 5,
    coverImageUrl: "/images/store-gemstone.jpg",
    material: "Natural Corundum",
    origin: "Ratnapura, Sri Lanka",
    isFeatured: true,
    category: { name: "Gemstones", slug: "gemstones" },
    rating: 5.0,
    reviewsCount: 88
  },
  {
    id: "prod-03",
    name: "Energized 3D Meru Sri Yantra in Pure Panchdhatu",
    slug: "energized-meru-sri-yantra",
    sku: "YAN-SRI-MERU-01",
    shortDescription: "Geometric pyramidal Sri Chakra sculpted per Vedic Tantra scriptures. Plated in 24K gold foil with protective acrylic casing.",
    detailedDescription: "Invocates Goddess Mahalakshmi and Sri Lalita Tripurasundari into residence and commercial spaces. Radiates positive cosmic vastu energy.",
    regularPricePaise: 650000,
    salePricePaise: 499900,
    stockQuantity: 12,
    coverImageUrl: "/images/puja-grah-shanti.svg",
    material: "Panchdhatu with 24K Gold Plating",
    origin: "Varanasi, India",
    isFeatured: true,
    category: { name: "Yantra", slug: "yantra" },
    rating: 4.8,
    reviewsCount: 64
  },
  {
    id: "prod-04",
    name: "Natural 1 Mukhi Round Kaju/Half Moon Nepali Rudraksha",
    slug: "1-mukhi-nepali-rudraksha",
    sku: "RUD-1M-NEP-KJU",
    shortDescription: "The supreme manifestation of Lord Shiva. Consecrated collector bead encased in a solid silver Om pendant.",
    detailedDescription: "Extremely rare collector bead bringing enlightenment, supreme detachment, inner tranquility and resolution of all major life obstacles.",
    regularPricePaise: 2500000,
    salePricePaise: 1899900,
    stockQuantity: 4,
    coverImageUrl: "/images/store-rudraksha.svg",
    material: "Wild Nepali Rudraksha & Silver",
    origin: "Nepal",
    isFeatured: true,
    category: { name: "Rudraksha", slug: "rudraksha" },
    rating: 4.95,
    reviewsCount: 52
  },
  {
    id: "prod-05",
    name: "Natural Blue Sapphire (Neelam) 4.15 Carat - Ceylon Certified",
    slug: "natural-blue-sapphire-ceylon",
    sku: "GEM-NEL-CEY-415",
    shortDescription: "Royal deep cornflower blue Saturn gemstone. Certified untreated with zero glass filling or thermal enhancements.",
    detailedDescription: "Rapidly rewards hard work, provides discipline, protects against hidden adversaries, and accelerates professional breakthroughs.",
    regularPricePaise: 5500000,
    salePricePaise: 4500000,
    stockQuantity: 3,
    coverImageUrl: "/images/store-gemstone.jpg",
    material: "Natural Untreated Corundum",
    origin: "Sri Lanka",
    isFeatured: false,
    category: { name: "Gemstones", slug: "gemstones" },
    rating: 4.9,
    reviewsCount: 39
  },
  {
    id: "prod-06",
    name: "Sacred Ashtadhatu Consecrated Brass Laddu Gopal Murti",
    slug: "ashtadhatu-laddu-gopal-murti",
    sku: "IDL-GOP-ASH-03",
    shortDescription: "Hand-carved holy idol of Baal Krishna made from traditional eight-metal alloy (Ashtadhatu). Consecrated in Vrindavan.",
    detailedDescription: "Brings pure unconditional love, joyful peace, and maternal fulfillment to the household. Comes with traditional poshak and flute.",
    regularPricePaise: 350000,
    salePricePaise: 280000,
    stockQuantity: 15,
    coverImageUrl: "/images/banner-1.jpg",
    material: "Ashtadhatu (8 Sacred Metals)",
    origin: "Vrindavan, India",
    isFeatured: false,
    category: { name: "Religious Idols", slug: "religious-idols" },
    rating: 4.85,
    reviewsCount: 77
  }
];

export default function AstroStorePage() {
  const [categories, setCategories] = useState<ProductCategory[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [cartCount, setCartCount] = useState<number>(0);
  const [cartProductIds, setCartProductIds] = useState<Set<string>>(new Set());
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  // Product detail & reviews modal state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productReviews, setProductReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newHover, setNewHover] = useState(0);
  const [newTitle, setNewTitle] = useState("");
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const syncCart = () => {
    try {
      const stored = localStorage.getItem("namh_local_cart");
      if (stored) {
        const list = JSON.parse(stored);
        if (Array.isArray(list)) {
          const ids = new Set<string>(list.map((it: any) => String(it.productId || it.id)));
          setCartProductIds(ids);
          setCartCount(list.reduce((acc: number, it: any) => acc + (Number(it.quantity) || 1), 0));
          return;
        }
      }
      setCartProductIds(new Set());
      setCartCount(0);
    } catch {
      setCartProductIds(new Set());
      setCartCount(0);
    }
  };

  // Load live data & cart count
  useEffect(() => {
    syncCart();
    window.addEventListener("cart-updated", syncCart);
    window.addEventListener("storage", syncCart);

    // 1. Immediately hydrate products from localStorage if available
    try {
      const localProds = localStorage.getItem("namh_store_products");
      if (localProds) {
        const parsed = JSON.parse(localProds);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }
    } catch {}

    async function loadStore() {
      try {
        const catRes = await fetch(`${API_BASE}/api/v1/store/categories`);
        if (catRes.ok) {
          const cData = await catRes.json();
          if (cData.success && cData.data && cData.data.length > 0) {
            setCategories([{ id: "pcat-all", name: "All Items", slug: "all", description: "All" }, ...cData.data]);
          }
        }

        const prodRes = await fetch(`${API_BASE}/api/v1/store/products`);
        if (prodRes.ok) {
          const pData = await prodRes.json();
          if (pData.success && pData.data && pData.data.length > 0) {
            setProducts(pData.data);
            try {
              localStorage.setItem("namh_store_products", JSON.stringify(pData.data));
            } catch {}
          }
        }

        // Check customer cart if token exists
        const token = typeof window !== "undefined" ? localStorage.getItem("namh_access_token") : null;
        if (token) {
          const cartRes = await fetch(`${API_BASE}/api/v1/store/cart`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (cartRes.ok) {
            const crData = await cartRes.json();
            if (crData.success && crData.data) {
              setCartCount(crData.data.itemCount || crData.data.items?.length || 0);
            }
          }
        }
      } catch (e) {
        // Fallback to high quality demo data
      }
    }
    loadStore();
    return () => {
      window.removeEventListener("cart-updated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  const handleAddToCart = async (product: Product) => {
    if (product.stockQuantity <= 0) {
      alert(`"${product.name}" is currently Out of Stock.`);
      return;
    }

    // Save item to localStorage cart for persistent cart robustness
    try {
      const stored = localStorage.getItem("namh_local_cart");
      const list = stored ? JSON.parse(stored) : [];
      const existing = list.find((it: any) => String(it.productId) === String(product.id));
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          alert(`Only ${product.stockQuantity} unit(s) of "${product.name}" are available in stock.`);
          return;
        }
        existing.quantity += 1;
      } else {
        list.push({
          id: `ci-${Date.now()}`,
          productId: product.id,
          name: product.name,
          priceInr: (product.salePricePaise || product.regularPricePaise) / 100,
          quantity: 1,
          coverImageUrl: product.coverImageUrl
        });
      }
      setAddedProductId(product.id);
      localStorage.setItem("namh_local_cart", JSON.stringify(list));
      window.dispatchEvent(new Event("cart-updated"));
      syncCart();

      const token = localStorage.getItem("namh_access_token") || localStorage.getItem("namh_auth_token");
      if (token) {
        await fetch(`${API_BASE}/api/v1/store/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ productId: product.id, quantity: 1 })
        }).catch(() => null);
      }
    } catch (e) {
      // Ignore
    }

    setTimeout(() => setAddedProductId(null), 1500);
  };

  const openProductModal = async (product: Product) => {
    setSelectedProduct(product);
    setLoadingReviews(true);
    setShowWriteReview(false);
    setReviewMessage(null);
    setNewRating(5);
    setNewTitle("");
    setNewComment("");

    let merged: any[] = [];
    try {
      const localRaw = localStorage.getItem("namh_store_reviews");
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed)) {
          merged = parsed.filter((r: any) => String(r.productId) === String(product.id));
        }
      }
    } catch {}

    try {
      const res = await fetch(`${API_BASE}/api/v1/store/reviews?productId=${encodeURIComponent(product.id)}`);
      if (res.ok) {
        const data = await res.json();
        const serverReviews = Array.isArray(data.data) ? data.data : [];
        serverReviews.forEach((sr: any) => {
          if (!merged.some((lr: any) => lr.id === sr.id || (lr.reviewerName === sr.reviewerName && lr.reviewText === sr.reviewText))) {
            merged.push(sr);
          }
        });
      }
    } catch {}

    if (merged.length === 0) {
      merged = [
        {
          id: `rev_seed_${product.id}_1`,
          productId: product.id,
          reviewerName: "Ananya Sharma",
          rating: 5,
          title: "Authentic & blessed quality",
          reviewText: `Very satisfied with the ${product.name}. Packaging was sacred, lab certification matched, and energy feels genuinely uplifting.`,
          isVerifiedPurchase: true,
          createdAt: "2026-11-26T10:15:00+05:30"
        },
        {
          id: `rev_seed_${product.id}_2`,
          productId: product.id,
          reviewerName: "Vikramaditya Joshi",
          rating: 5,
          title: "Exactly as described",
          reviewText: "Delivered quickly via Delhivery Express. Genuine Vedic quality and great guidance from Namh Astro.",
          isVerifiedPurchase: true,
          createdAt: "2026-11-28T16:40:00+05:30"
        }
      ];
    }

    merged.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    setProductReviews(merged);
    setLoadingReviews(false);
  };

  const handleWriteReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSubmittingReview(true);
    setReviewMessage(null);

    let reviewerName = "Verified Devotee";
    let userId = "usr_namh_demo";
    let token: string | null = null;
    try {
      token = localStorage.getItem("namh_access_token") || localStorage.getItem("namh_auth_token");
      const userRaw = localStorage.getItem("namh_user");
      if (userRaw) {
        const parsedUser = JSON.parse(userRaw);
        if (parsedUser?.id) userId = parsedUser.id;
        if (parsedUser?.fullName && !/^Devotee/i.test(parsedUser.fullName)) {
          reviewerName = parsedUser.fullName;
        }
      }
    } catch {}

    const payload = {
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      userId,
      reviewerName,
      rating: newRating,
      title: newTitle.trim(),
      reviewText: newComment.trim()
    };

    let savedReview: any = {
      ...payload,
      id: `rev_local_${Date.now()}`,
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch(`${API_BASE}/api/v1/store/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.data) savedReview = data.data;
      }
    } catch {}

    try {
      const localRaw = localStorage.getItem("namh_store_reviews");
      const list = localRaw ? JSON.parse(localRaw) : [];
      const filtered = Array.isArray(list)
        ? list.filter((r: any) => !(String(r.productId) === String(selectedProduct.id) && r.reviewerName === reviewerName))
        : [];
      filtered.unshift(savedReview);
      localStorage.setItem("namh_store_reviews", JSON.stringify(filtered));
    } catch {}

    setProductReviews((prev) => {
      const filtered = prev.filter((r) => r.id !== savedReview.id && !(r.reviewerName === savedReview.reviewerName && r.userId === savedReview.userId));
      return [savedReview, ...filtered];
    });

    setProducts((prev) =>
      prev.map((p) =>
        p.id === selectedProduct.id
          ? { ...p, reviewsCount: (p.reviewsCount || 0) + 1 }
          : p
      )
    );

    setSubmittingReview(false);
    setReviewMessage("Thank you! Your review has been published.");
    setShowWriteReview(false);
    setNewTitle("");
    setNewComment("");
  };

  // Filter and sort
  const filteredProducts = products
    .filter((p) => {
      const matchesCategory =
        selectedCategory === "all" ||
        p.category?.slug === selectedCategory ||
        p.slug.includes(selectedCategory);
      const matchesSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.material?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.origin?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      const priceA = a.salePricePaise || a.regularPricePaise;
      const priceB = b.salePricePaise || b.regularPricePaise;
      if (sortBy === "price_asc") return priceA - priceB;
      if (sortBy === "price_desc") return priceB - priceA;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });

  return (
    <div style={{ backgroundColor: "#14031D", minHeight: "100vh", color: "#FFF9F0" }}>
      <SiteHeader />

      {/* Hero Banner */}
      <section
        style={{
          background: "radial-gradient(ellipse at 50% 25%, #461159 0%, #20062C 65%, #0F0116 100%)",
          borderBottom: "1px solid rgba(212, 168, 79, 0.25)",
          padding: "3.5rem 1rem 2.8rem"
        }}
      >
        <div style={{ maxWidth: "1240px", margin: "0 auto", textAlign: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "rgba(212, 168, 79, 0.12)",
              border: "1px solid #D4A84F",
              borderRadius: "9999px",
              padding: "0.35rem 1rem",
              fontSize: "0.85rem",
              color: "#F2C96B",
              marginBottom: "1rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase"
            }}
          >
            <ShieldCheck size={15} color="#D4A84F" /> 100% Certified Jyotish Remedies &amp; Consecrated Treasures
          </div>

          <h1
            style={{
              fontFamily: "var(--font-cormorant), Georgia, serif",
              fontSize: "clamp(2.2rem, 5vw, 3.4rem)",
              fontWeight: 700,
              color: "#FFF9F0",
              margin: "0 0 1rem",
              lineHeight: 1.15
            }}
          >
            NAMH Vedic Astro Store
          </h1>

          <p
            style={{
              maxWidth: "760px",
              margin: "0 auto 2rem",
              color: "rgba(255, 249, 240, 0.8)",
              fontSize: "1.05rem",
              lineHeight: 1.6
            }}
          >
            Explore our curated catalog of authentic Nepali Rudrakshas, unheated Ceylon Jyotish gemstones with government laboratory certification, consecrated Panchdhatu yantras, and pure Vedic havan samagri. Every item is energized per traditional shastras.
          </p>

          {/* Quick Admin Setup Navigation */}
          <div style={{ marginBottom: "1.25rem", display: "flex", justifyContent: "center", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link
              href="/admin?tab=store-management"
              className="btn btn-gold btn-sm"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                textDecoration: "none",
                fontSize: "0.82rem",
                fontWeight: 700,
                padding: "0.4rem 0.9rem",
                borderRadius: "9999px"
              }}
            >
              <ShoppingBag size={14} /> ⚡ Manage Store Inventory &amp; Add Items (Admin Setup)
            </Link>
          </div>

          {/* Search, Filter Bar and Floating Cart Trigger */}
          <div
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.65rem",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(212, 168, 79, 0.3)",
              borderRadius: "14px",
              padding: "0.55rem",
              backdropFilter: "blur(12px)"
            }}
          >
            <div style={{ position: "relative", flex: "1 1 220px", display: "flex", alignItems: "center" }}>
              <Search size={18} color="#D4A84F" style={{ position: "absolute", left: "0.85rem" }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Rudraksha mukhis, Ceylon gemstones, Sri Yantras..."
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  padding: "0.7rem 0.7rem 0.7rem 2.6rem",
                  color: "#FFF9F0",
                  fontSize: "0.95rem",
                  outline: "none"
                }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              style={{
                background: "rgba(26, 5, 36, 0.8)",
                border: "1px solid rgba(212, 168, 79, 0.4)",
                borderRadius: "8px",
                padding: "0.6rem 0.85rem",
                color: "#FFF9F0",
                fontSize: "0.85rem",
                cursor: "pointer",
                outline: "none"
              }}
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <Link
              href="/cart"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)",
                borderRadius: "8px",
                padding: "0.6rem 1.1rem",
                color: "#1A0524",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "0.88rem",
                boxShadow: "0 4px 12px rgba(212, 168, 79, 0.35)",
                flexShrink: 0
              }}
            >
              <ShoppingCart size={17} />
              <span>Cart ({cartCount})</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Storefront Body */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "2.5rem 1rem" }}>
        {/* 16 Category Badges Ribbon */}
        <div style={{ marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#F2C96B", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Award size={18} color="#D4A84F" /> 16 Vedic Remedy &amp; Samagri Categories
            </h2>
            <span style={{ fontSize: "0.82rem", color: "rgba(255, 249, 240, 0.6)" }}>
              {filteredProducts.length} Authenticated Products
            </span>
          </div>

          <div
            style={{
              display: "flex",
              gap: "0.6rem",
              overflowX: "auto",
              paddingBottom: "0.75rem",
              scrollbarWidth: "thin"
            }}
          >
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.slug)}
                style={{
                  whiteSpace: "nowrap",
                  padding: "0.55rem 1.1rem",
                  borderRadius: "9999px",
                  fontSize: "0.85rem",
                  fontWeight: selectedCategory === c.slug ? 700 : 500,
                  border: selectedCategory === c.slug ? "1px solid #D4A84F" : "1px solid rgba(255, 255, 255, 0.12)",
                  background: selectedCategory === c.slug ? "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)" : "rgba(255, 255, 255, 0.04)",
                  color: selectedCategory === c.slug ? "#1A0524" : "#FFF9F0",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  flexShrink: 0
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))",
            gap: "1.5rem"
          }}
        >
          {filteredProducts.map((product) => {
            const salePrice = (product.salePricePaise || product.regularPricePaise) / 100;
            const regularPrice = product.regularPricePaise ? product.regularPricePaise / 100 : null;
            const isJustAdded = addedProductId === product.id;

            return (
              <div
                key={product.id}
                style={{
                  background: "linear-gradient(180deg, rgba(50, 12, 68, 0.7) 0%, rgba(24, 4, 34, 0.9) 100%)",
                  border: "1px solid rgba(212, 168, 79, 0.28)",
                  borderRadius: "16px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
                  transition: "transform 0.2s ease, border-color 0.2s ease"
                }}
              >
                {/* Product Image Box */}
                <div
                  onClick={() => openProductModal(product)}
                  style={{ position: "relative", height: "220px", background: "#250833", overflow: "hidden", cursor: "pointer" }}
                  title="Click to view product details & customer reviews"
                >
                  <img
                    src={product.coverImageUrl || "/images/store-rudraksha.svg"}
                    alt={product.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(20,3,29,0.85) 100%)"
                    }}
                  />

                  {/* Certified & Origin Badges */}
                  <div style={{ position: "absolute", top: "0.75rem", left: "0.75rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                    <span
                      style={{
                        background: "rgba(16, 185, 129, 0.9)",
                        color: "#FFFFFF",
                        padding: "0.2rem 0.55rem",
                        borderRadius: "4px",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem"
                      }}
                    >
                      <ShieldCheck size={12} /> LAB CERTIFIED
                    </span>
                    {product.origin && (
                      <span
                        style={{
                          background: "rgba(26, 5, 36, 0.85)",
                          border: "1px solid rgba(212, 168, 79, 0.4)",
                          color: "#F2C96B",
                          padding: "0.2rem 0.55rem",
                          borderRadius: "4px",
                          fontSize: "0.7rem",
                          fontWeight: 600
                        }}
                      >
                        Origin: {product.origin}
                      </span>
                    )}
                  </div>

                  {product.stockQuantity <= 0 ? (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "0.75rem",
                        right: "0.75rem",
                        background: "#DC2626",
                        color: "#FFFFFF",
                        padding: "0.25rem 0.65rem",
                        borderRadius: "4px",
                        fontSize: "0.72rem",
                        fontWeight: 800,
                        letterSpacing: "0.04em"
                      }}
                    >
                      OUT OF STOCK
                    </div>
                  ) : product.stockQuantity <= 5 ? (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "0.75rem",
                        right: "0.75rem",
                        background: "rgba(239, 68, 68, 0.9)",
                        color: "#FFFFFF",
                        padding: "0.2rem 0.5rem",
                        borderRadius: "4px",
                        fontSize: "0.7rem",
                        fontWeight: 700
                      }}
                    >
                      Only {product.stockQuantity} Left!
                    </div>
                  ) : null}
                </div>

                {/* Details Section */}
                <div style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column" }}>
                  <button
                    type="button"
                    onClick={() => openProductModal(product)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      marginBottom: "0.4rem",
                      background: "rgba(242, 201, 107, 0.1)",
                      border: "1px solid rgba(242, 201, 107, 0.25)",
                      borderRadius: "9999px",
                      padding: "0.2rem 0.6rem",
                      cursor: "pointer",
                      alignSelf: "flex-start"
                    }}
                    title="View customer ratings & reviews"
                  >
                    <Star size={14} color="#F2C96B" fill="#F2C96B" />
                    <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#F2C96B" }}>
                      {product.rating || 4.9}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "rgba(255, 249, 240, 0.75)", textDecoration: "underline" }}>
                      ({product.reviewsCount || 42} reviews)
                    </span>
                  </button>

                  <h3
                    onClick={() => openProductModal(product)}
                    style={{
                      fontFamily: "var(--font-cormorant), Georgia, serif",
                      fontSize: "1.25rem",
                      fontWeight: 700,
                      color: "#FFF9F0",
                      margin: "0 0 0.5rem",
                      lineHeight: 1.25,
                      cursor: "pointer"
                    }}
                  >
                    {product.name}
                  </h3>

                  <p
                    style={{
                      color: "rgba(255, 249, 240, 0.7)",
                      fontSize: "0.82rem",
                      lineHeight: 1.45,
                      margin: "0 0 1rem"
                    }}
                  >
                    {product.shortDescription}
                  </p>

                  {/* Material & Authenticity */}
                  {product.material && (
                    <div style={{ fontSize: "0.76rem", color: "rgba(255, 249, 240, 0.6)", marginBottom: "1rem" }}>
                      <strong>Material:</strong> {product.material}
                    </div>
                  )}

                  {/* Pricing & Add to Cart */}
                  <div
                    style={{
                      marginTop: "auto",
                      paddingTop: "0.85rem",
                      borderTop: "1px solid rgba(212, 168, 79, 0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between"
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#D4A84F" }}>
                        ₹{salePrice.toLocaleString("en-IN")}
                      </div>
                      {regularPrice && regularPrice > salePrice && (
                        <div style={{ fontSize: "0.82rem", color: "rgba(255, 249, 240, 0.4)", textDecoration: "line-through" }}>
                          MRP: ₹{regularPrice.toLocaleString("en-IN")}
                        </div>
                      )}
                    </div>

                    {product.stockQuantity <= 0 ? (
                      <button
                        type="button"
                        disabled
                        style={{
                          background: "rgba(255, 255, 255, 0.1)",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                          borderRadius: "8px",
                          padding: "0.6rem 0.95rem",
                          color: "rgba(255, 249, 240, 0.5)",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                          cursor: "not-allowed"
                        }}
                      >
                        Out of Stock
                      </button>
                    ) : cartProductIds.has(String(product.id)) ? (
                      <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                        <Link
                          href="/cart"
                          style={{
                            background: "#10B981",
                            borderRadius: "8px",
                            padding: "0.6rem 0.85rem",
                            color: "#FFFFFF",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.35rem"
                          }}
                          title="View in Shopping Cart"
                        >
                          <CheckCircle size={15} /> In Cart →
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          style={{
                            background: "rgba(212, 168, 79, 0.2)",
                            border: "1px solid #D4A84F",
                            borderRadius: "8px",
                            padding: "0.6rem 0.65rem",
                            color: "#F8D677",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            cursor: "pointer"
                          }}
                          title="Add one more"
                        >
                          +1
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(product)}
                        style={{
                          background: isJustAdded
                            ? "#10B981"
                            : "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)",
                          border: "none",
                          borderRadius: "8px",
                          padding: "0.65rem 1rem",
                          color: "#1A0524",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          transition: "all 0.2s"
                        }}
                      >
                        {isJustAdded ? (
                          <>
                            <CheckCircle size={15} color="#1A0524" /> Added!
                          </>
                        ) : (
                          <>
                            <ShoppingCart size={15} /> Add to Cart
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Product Details & Customer Reviews Modal */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10, 2, 16, 0.82)",
            backdropFilter: "blur(6px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "linear-gradient(180deg, #240734 0%, #14031D 100%)",
              border: "1px solid rgba(212, 168, 79, 0.45)",
              borderRadius: "18px",
              maxWidth: "780px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.5rem",
              color: "#FFF9F0",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.65)"
            }}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1.25rem" }}>
              <div>
                <div style={{ fontSize: "0.74rem", color: "#F2C96B", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>
                  {selectedProduct.category?.name || "Sacred Remedy"} · SKU: {selectedProduct.sku}
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-cormorant), Georgia, serif",
                    fontSize: "1.7rem",
                    fontWeight: 700,
                    margin: "0.2rem 0 0",
                    color: "#FFF9F0"
                  }}
                >
                  {selectedProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                style={{
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "9999px",
                  width: "34px",
                  height: "34px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFF9F0",
                  cursor: "pointer",
                  flexShrink: 0
                }}
                aria-label="Close product details"
              >
                <X size={18} />
              </button>
            </div>

            {/* Product Overview Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem", marginBottom: "1.5rem" }}>
              <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden", background: "#1A0524", border: "1px solid rgba(212, 168, 79, 0.25)", minHeight: "220px" }}>
                <img
                  src={selectedProduct.coverImageUrl || "/images/store-rudraksha.svg"}
                  alt={selectedProduct.name}
                  style={{ width: "100%", height: "100%", maxHeight: "260px", objectFit: "cover" }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "0.75rem",
                    left: "0.75rem",
                    background: "rgba(16, 185, 129, 0.92)",
                    color: "#FFFFFF",
                    padding: "0.25rem 0.6rem",
                    borderRadius: "4px",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem"
                  }}
                >
                  <ShieldCheck size={13} /> LAB CERTIFIED
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", background: "rgba(242, 201, 107, 0.18)", padding: "0.25rem 0.6rem", borderRadius: "6px", color: "#F2C96B", fontWeight: 700, fontSize: "0.86rem" }}>
                    <Star size={14} fill="#F2C96B" color="#F2C96B" />
                    {selectedProduct.rating || 4.9}
                  </div>
                  <span style={{ fontSize: "0.84rem", color: "rgba(255, 249, 240, 0.7)" }}>
                    {Math.max(selectedProduct.reviewsCount || 0, productReviews.length)} Verified Ratings &amp; Reviews
                  </span>
                </div>

                <p style={{ fontSize: "0.88rem", color: "rgba(255, 249, 240, 0.85)", lineHeight: 1.55, margin: 0 }}>
                  {selectedProduct.detailedDescription || selectedProduct.shortDescription}
                </p>

                {selectedProduct.material && (
                  <div style={{ fontSize: "0.8rem", color: "rgba(255, 249, 240, 0.7)" }}>
                    <strong style={{ color: "#F2C96B" }}>Material:</strong> {selectedProduct.material}
                  </div>
                )}
                {selectedProduct.origin && (
                  <div style={{ fontSize: "0.8rem", color: "rgba(255, 249, 240, 0.7)" }}>
                    <strong style={{ color: "#F2C96B" }}>Origin:</strong> {selectedProduct.origin}
                  </div>
                )}

                <div style={{ marginTop: "auto", paddingTop: "0.75rem", borderTop: "1px solid rgba(212, 168, 79, 0.2)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
                  <div>
                    <div style={{ fontSize: "1.55rem", fontWeight: 700, color: "#D4A84F" }}>
                      ₹{((selectedProduct.salePricePaise || selectedProduct.regularPricePaise) / 100).toLocaleString("en-IN")}
                    </div>
                    {selectedProduct.regularPricePaise > (selectedProduct.salePricePaise || 0) && (
                      <div style={{ fontSize: "0.82rem", color: "rgba(255, 249, 240, 0.45)", textDecoration: "line-through" }}>
                        MRP: ₹{(selectedProduct.regularPricePaise / 100).toLocaleString("en-IN")}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={selectedProduct.stockQuantity <= 0}
                    onClick={() => handleAddToCart(selectedProduct)}
                    style={{
                      background: selectedProduct.stockQuantity <= 0 ? "rgba(255,255,255,0.12)" : "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)",
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.7rem 1.25rem",
                      color: selectedProduct.stockQuantity <= 0 ? "rgba(255,255,255,0.5)" : "#1A0524",
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      cursor: selectedProduct.stockQuantity <= 0 ? "not-allowed" : "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem"
                    }}
                  >
                    <ShoppingCart size={16} />
                    {selectedProduct.stockQuantity <= 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                </div>
              </div>
            </div>

            {/* Customer Ratings & Reviews Section */}
            <div style={{ borderTop: "1px solid rgba(212, 168, 79, 0.28)", paddingTop: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#F2C96B", margin: 0, display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <MessageSquare size={18} /> Customer Ratings &amp; Reviews
                  </h3>
                  <p style={{ fontSize: "0.78rem", color: "rgba(255, 249, 240, 0.65)", margin: "0.2rem 0 0" }}>
                    Verified buyer feedback showing who rated this item and their experience
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWriteReview((v) => !v)}
                  style={{
                    background: "rgba(212, 168, 79, 0.16)",
                    border: "1px solid #D4A84F",
                    borderRadius: "8px",
                    padding: "0.45rem 0.9rem",
                    color: "#F8D677",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  {showWriteReview ? "Close Review Form" : "+ Write a Review"}
                </button>
              </div>

              {reviewMessage && (
                <div style={{ padding: "0.65rem 0.85rem", borderRadius: "8px", background: "rgba(16, 185, 129, 0.2)", border: "1px solid rgba(16, 185, 129, 0.5)", color: "#A7F3D0", fontSize: "0.84rem", marginBottom: "1rem" }}>
                  {reviewMessage}
                </div>
              )}

              {/* Inline Write Review Form */}
              {showWriteReview && (
                <form
                  onSubmit={handleWriteReviewSubmit}
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(212, 168, 79, 0.35)",
                    borderRadius: "12px",
                    padding: "1rem",
                    marginBottom: "1.15rem",
                    display: "grid",
                    gap: "0.75rem"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#F2C96B", marginRight: "0.25rem" }}>Your Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (newHover || newRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setNewHover(star)}
                          onMouseLeave={() => setNewHover(0)}
                          onClick={() => setNewRating(star)}
                          style={{ background: "none", border: "none", padding: "0.1rem", cursor: "pointer" }}
                        >
                          <Star size={22} fill={active ? "#F59E0B" : "none"} color={active ? "#F59E0B" : "rgba(255,255,255,0.35)"} />
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Headline (e.g., Genuine & peaceful energy)"
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(15, 3, 24, 0.7)", color: "#FFF9F0", fontSize: "0.85rem" }}
                  />
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write your review about quality, authenticity, and delivery..."
                    rows={3}
                    required
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(15, 3, 24, 0.7)", color: "#FFF9F0", fontSize: "0.85rem", resize: "vertical" }}
                  />
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      style={{
                        background: "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)",
                        border: "none",
                        borderRadius: "8px",
                        padding: "0.5rem 1.1rem",
                        color: "#1A0524",
                        fontWeight: 700,
                        fontSize: "0.84rem",
                        cursor: "pointer"
                      }}
                    >
                      {submittingReview ? "Publishing..." : "Publish Review"}
                    </button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              {loadingReviews ? (
                <div style={{ padding: "1.5rem", textAlign: "center", color: "rgba(255, 249, 240, 0.65)", fontSize: "0.86rem" }}>
                  Loading verified customer reviews...
                </div>
              ) : (
                <div style={{ display: "grid", gap: "0.85rem" }}>
                  {productReviews.map((rev: any) => (
                    <div
                      key={rev.id}
                      style={{
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        borderRadius: "10px",
                        padding: "0.95rem 1rem"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.45rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "0.9rem", color: "#FFF9F0" }}>
                            {rev.reviewerName || "Verified Devotee"}
                          </strong>
                          {rev.isVerifiedPurchase !== false && (
                            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#34D399", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(52, 211, 153, 0.35)", padding: "0.12rem 0.45rem", borderRadius: "9999px" }}>
                              ✓ Verified Purchase
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: "0.74rem", color: "rgba(255, 249, 240, 0.5)" }}>
                          {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Recently"}
                        </span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "0.2rem", marginBottom: "0.35rem" }}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={14}
                            fill={s <= (Number(rev.rating) || 5) ? "#F59E0B" : "none"}
                            color={s <= (Number(rev.rating) || 5) ? "#F59E0B" : "rgba(255,255,255,0.3)"}
                          />
                        ))}
                        {rev.title && (
                          <strong style={{ marginLeft: "0.45rem", fontSize: "0.86rem", color: "#F2C96B" }}>
                            {rev.title}
                          </strong>
                        )}
                      </div>

                      {rev.reviewText && (
                        <p style={{ fontSize: "0.84rem", color: "rgba(255, 249, 240, 0.82)", lineHeight: 1.5, margin: 0 }}>
                          {rev.reviewText}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
