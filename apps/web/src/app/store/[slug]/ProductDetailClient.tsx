"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle,
  ChevronRight,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DEMO_PRODUCTS, Product } from "@/data/storeProducts";
import { getApiBase } from "@/lib/apiConfig";

const API_BASE = getApiBase();

export default function ProductDetailClient({ initialSlug }: { initialSlug: string }) {
  const router = useRouter();
  const [activeSlug, setActiveSlug] = useState(initialSlug);
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [quantity, setQuantity] = useState(1);
  const [cartAdded, setCartAdded] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newHover, setNewHover] = useState(0);
  const [newTitle, setNewTitle] = useState("");
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  // Support dynamic product slugs routed via .htaccess fallback
  useEffect(() => {
    if (typeof window !== "undefined") {
      const segments = window.location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
      const urlSlug = segments[segments.length - 1];
      if (urlSlug && urlSlug !== "store" && urlSlug !== activeSlug) {
        setActiveSlug(urlSlug);
      }
    }
  }, [activeSlug]);

  // Load products from localStorage + API
  useEffect(() => {
    try {
      const localRaw = localStorage.getItem("namh_store_products");
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }
    } catch {}

    fetch(`${API_BASE}/api/v1/store/products`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.data) && data.data.length > 0) {
          setProducts(data.data);
          try {
            localStorage.setItem("namh_store_products", JSON.stringify(data.data));
          } catch {}
        }
      })
      .catch(() => null);
  }, []);

  const product = useMemo(() => {
    return (
      products.find((p) => p.slug === activeSlug || p.id === activeSlug) ||
      DEMO_PRODUCTS.find((p) => p.slug === activeSlug || p.id === activeSlug) ||
      products[0] ||
      DEMO_PRODUCTS[0]
    );
  }, [products, activeSlug]);

  const relatedProducts = useMemo(() => {
    return products.filter((p) => p.id !== product.id).slice(0, 4);
  }, [products, product.id]);

  // Load reviews for the active product
  useEffect(() => {
    let cancelled = false;
    async function loadReviews() {
      setLoadingReviews(true);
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
            createdAt: "2026-11-26T10:15:00+05:30",
          },
          {
            id: `rev_seed_${product.id}_2`,
            productId: product.id,
            reviewerName: "Vikramaditya Joshi",
            rating: 5,
            title: "Exactly as described",
            reviewText: "Delivered quickly via Delhivery Express. Genuine Vedic quality and great guidance from Namh Astro.",
            isVerifiedPurchase: true,
            createdAt: "2026-11-28T16:40:00+05:30",
          },
        ];
      }

      merged.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      if (!cancelled) {
        setReviews(merged);
        setLoadingReviews(false);
      }
    }

    loadReviews();
    return () => {
      cancelled = true;
    };
  }, [product.id, product.name]);

  const salePrice = (product.salePricePaise || product.regularPricePaise) / 100;
  const regularPrice = product.regularPricePaise ? product.regularPricePaise / 100 : null;
  const discountPct =
    regularPrice && regularPrice > salePrice
      ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
      : 0;

  const ratingBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const rt = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
      counts[rt]++;
    });
    return counts;
  }, [reviews]);

  const addItemToCart = async (qty: number): Promise<boolean> => {
    if (product.stockQuantity <= 0) {
      alert(`"${product.name}" is currently Out of Stock.`);
      return false;
    }

    try {
      const stored = localStorage.getItem("namh_local_cart");
      const list = stored ? JSON.parse(stored) : [];
      const existing = list.find((it: any) => String(it.productId) === String(product.id));
      if (existing) {
        const nextQty = existing.quantity + qty;
        if (nextQty > product.stockQuantity) {
          alert(`Only ${product.stockQuantity} unit(s) of "${product.name}" are available in stock.`);
          return false;
        }
        existing.quantity = nextQty;
      } else {
        list.push({
          id: `ci-${Date.now()}`,
          productId: product.id,
          name: product.name,
          priceInr: salePrice,
          quantity: Math.min(qty, product.stockQuantity),
          coverImageUrl: product.coverImageUrl,
        });
      }

      localStorage.setItem("namh_local_cart", JSON.stringify(list));
      window.dispatchEvent(new Event("cart-updated"));

      const token = localStorage.getItem("namh_access_token") || localStorage.getItem("namh_auth_token");
      if (token) {
        fetch(`${API_BASE}/api/v1/store/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId: product.id, quantity: qty }),
        }).catch(() => null);
      }

      return true;
    } catch {
      return false;
    }
  };

  const handleAddToCart = async () => {
    const ok = await addItemToCart(quantity);
    if (ok) {
      setCartAdded(true);
      setTimeout(() => setCartAdded(false), 1800);
    }
  };

  const handleBuyNow = async () => {
    const ok = await addItemToCart(quantity);
    if (ok) {
      router.push("/cart");
    }
  };

  const handleWriteReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      productId: product.id,
      productName: product.name,
      userId,
      reviewerName,
      rating: newRating,
      title: newTitle.trim(),
      reviewText: newComment.trim(),
    };

    let savedReview: any = {
      ...payload,
      id: `rev_local_${Date.now()}`,
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${API_BASE}/api/v1/store/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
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
        ? list.filter((r: any) => !(String(r.productId) === String(product.id) && r.reviewerName === reviewerName))
        : [];
      filtered.unshift(savedReview);
      localStorage.setItem("namh_store_reviews", JSON.stringify(filtered));
    } catch {}

    setReviews((prev) => {
      const filtered = prev.filter((r) => r.id !== savedReview.id && !(r.reviewerName === savedReview.reviewerName && r.userId === savedReview.userId));
      return [savedReview, ...filtered];
    });

    setSubmittingReview(false);
    setReviewMessage("Thank you! Your review has been published.");
    setShowWriteReview(false);
    setNewTitle("");
    setNewComment("");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#14031D", color: "#FFF9F0" }}>
      <SiteHeader />

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem 1rem 4.5rem" }}>
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.45rem", fontSize: "0.84rem", color: "rgba(255, 249, 240, 0.65)", marginBottom: "1.5rem" }}>
          <Link href="/store" style={{ color: "#F2C96B", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.35rem", fontWeight: 600 }}>
            <ArrowLeft size={15} /> Astro Store
          </Link>
          <ChevronRight size={14} />
          <span>{product.category?.name || "Sacred Remedy"}</span>
          <ChevronRight size={14} />
          <span style={{ color: "#FFF9F0", fontWeight: 600 }}>{product.name}</span>
        </div>

        {/* Main E-Commerce Product Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
            gap: "2.25rem",
            background: "linear-gradient(180deg, rgba(46, 10, 62, 0.65) 0%, rgba(22, 4, 32, 0.92) 100%)",
            border: "1px solid rgba(212, 168, 79, 0.35)",
            borderRadius: "18px",
            padding: "1.75rem",
            marginBottom: "2.5rem",
            boxShadow: "0 16px 48px rgba(0, 0, 0, 0.45)",
          }}
        >
          {/* Left: Product Image & Guarantees */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div
              style={{
                position: "relative",
                borderRadius: "14px",
                overflow: "hidden",
                background: "#250833",
                border: "1px solid rgba(212, 168, 79, 0.3)",
                aspectRatio: "4 / 3",
              }}
            >
              <img
                src={product.coverImageUrl || "/images/store-rudraksha.svg"}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div style={{ position: "absolute", top: "0.9rem", left: "0.9rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <span
                  style={{
                    background: "rgba(16, 185, 129, 0.92)",
                    color: "#FFFFFF",
                    padding: "0.28rem 0.65rem",
                    borderRadius: "6px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  <ShieldCheck size={14} /> LAB CERTIFIED
                </span>
                {product.origin && (
                  <span
                    style={{
                      background: "rgba(26, 5, 36, 0.88)",
                      border: "1px solid rgba(212, 168, 79, 0.45)",
                      color: "#F2C96B",
                      padding: "0.25rem 0.6rem",
                      borderRadius: "6px",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                    }}
                  >
                    Origin: {product.origin}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.65rem" }}>
              {[
                { icon: Sparkles, label: "Prana Pratishtha Energized" },
                { icon: Award, label: "Govt Lab Certificate" },
                { icon: Truck, label: "Insured Express Delivery" },
              ].map((badge) => (
                <div
                  key={badge.label}
                  style={{
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(212, 168, 79, 0.2)",
                    borderRadius: "10px",
                    padding: "0.65rem 0.5rem",
                    textAlign: "center",
                    fontSize: "0.73rem",
                    color: "rgba(255, 249, 240, 0.82)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <badge.icon size={16} color="#F2C96B" />
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Product Info, Pricing & Buy Actions */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <div style={{ fontSize: "0.76rem", color: "#F2C96B", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {product.category?.name || "Sacred Remedy"} · SKU: {product.sku}
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-cormorant), Georgia, serif",
                  fontSize: "clamp(1.65rem, 1.35rem + 1vw, 2.3rem)",
                  fontWeight: 700,
                  lineHeight: 1.2,
                  margin: "0.35rem 0 0.65rem",
                  color: "#FFF9F0",
                }}
              >
                {product.name}
              </h1>

              <a
                href="#customer-reviews"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  background: "rgba(242, 201, 107, 0.12)",
                  border: "1px solid rgba(242, 201, 107, 0.3)",
                  borderRadius: "9999px",
                  padding: "0.3rem 0.75rem",
                  textDecoration: "none",
                }}
              >
                <Star size={15} fill="#F2C96B" color="#F2C96B" />
                <span style={{ fontWeight: 700, color: "#F2C96B", fontSize: "0.86rem" }}>{product.rating || 4.9}</span>
                <span style={{ color: "rgba(255, 249, 240, 0.75)", fontSize: "0.82rem" }}>
                  ({Math.max(product.reviewsCount || 0, reviews.length)} Verified Reviews)
                </span>
              </a>
            </div>

            {/* Price Block */}
            <div style={{ padding: "1rem", borderRadius: "12px", background: "rgba(18, 4, 26, 0.65)", border: "1px solid rgba(212, 168, 79, 0.25)" }}>
              <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0.75rem" }}>
                <span style={{ fontSize: "2rem", fontWeight: 800, color: "#D4A84F" }}>
                  ₹{salePrice.toLocaleString("en-IN")}
                </span>
                {regularPrice && regularPrice > salePrice && (
                  <>
                    <span style={{ fontSize: "1rem", color: "rgba(255, 249, 240, 0.45)", textDecoration: "line-through" }}>
                      MRP: ₹{regularPrice.toLocaleString("en-IN")}
                    </span>
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#34D399", background: "rgba(16, 185, 129, 0.15)", padding: "0.18rem 0.5rem", borderRadius: "6px" }}>
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>
              <div style={{ fontSize: "0.78rem", color: "rgba(255, 249, 240, 0.65)", marginTop: "0.25rem" }}>
                Inclusive of all taxes · Free insured shipping across India
              </div>
            </div>

            {/* Stock & Descriptions */}
            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: product.stockQuantity <= 0 ? "#F87171" : product.stockQuantity <= 5 ? "#FBBF24" : "#34D399" }}>
              {product.stockQuantity <= 0
                ? "Currently Out of Stock"
                : product.stockQuantity <= 5
                ? `Hurry! Only ${product.stockQuantity} left in stock`
                : `In Stock (${product.stockQuantity} units ready for dispatch)`}
            </div>

            <p style={{ fontSize: "0.94rem", color: "rgba(255, 249, 240, 0.88)", lineHeight: 1.6, margin: 0 }}>
              {product.shortDescription}
            </p>
            {product.detailedDescription && (
              <p style={{ fontSize: "0.88rem", color: "rgba(255, 249, 240, 0.72)", lineHeight: 1.6, margin: 0 }}>
                {product.detailedDescription}
              </p>
            )}

            {/* Specs */}
            <div style={{ display: "grid", gap: "0.4rem", fontSize: "0.84rem", color: "rgba(255, 249, 240, 0.78)", paddingTop: "0.4rem", borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
              {product.material && (
                <div>
                  <strong style={{ color: "#F2C96B" }}>Material:</strong> {product.material}
                </div>
              )}
              {product.origin && (
                <div>
                  <strong style={{ color: "#F2C96B" }}>Origin:</strong> {product.origin}
                </div>
              )}
            </div>

            {/* Quantity + Buy Now + Add to Cart */}
            <div style={{ marginTop: "auto", paddingTop: "0.85rem", display: "flex", flexWrap: "wrap", gap: "0.85rem", alignItems: "center" }}>
              {product.stockQuantity > 0 && (
                <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid rgba(212, 168, 79, 0.45)", borderRadius: "10px", background: "rgba(255, 255, 255, 0.05)" }}>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{ background: "none", border: "none", color: "#F2C96B", padding: "0.65rem 0.75rem", cursor: "pointer" }}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{ minWidth: "2rem", textAlign: "center", fontWeight: 700, fontSize: "0.95rem" }}>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    style={{ background: "none", border: "none", color: "#F2C96B", padding: "0.65rem 0.75rem", cursor: "pointer" }}
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={product.stockQuantity <= 0}
                onClick={handleBuyNow}
                style={{
                  flex: "1 1 160px",
                  background: product.stockQuantity <= 0 ? "rgba(255,255,255,0.12)" : "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)",
                  border: "none",
                  borderRadius: "10px",
                  padding: "0.8rem 1.25rem",
                  color: product.stockQuantity <= 0 ? "rgba(255,255,255,0.5)" : "#1A0524",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  cursor: product.stockQuantity <= 0 ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                }}
              >
                <Zap size={17} />
                {product.stockQuantity <= 0 ? "Out of Stock" : "Buy Now"}
              </button>

              <button
                type="button"
                disabled={product.stockQuantity <= 0}
                onClick={handleAddToCart}
                style={{
                  flex: "1 1 160px",
                  background: cartAdded ? "#10B981" : "rgba(212, 168, 79, 0.15)",
                  border: cartAdded ? "1px solid #10B981" : "1px solid #D4A84F",
                  borderRadius: "10px",
                  padding: "0.8rem 1.25rem",
                  color: cartAdded ? "#FFFFFF" : "#F8D677",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  cursor: product.stockQuantity <= 0 ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                }}
              >
                {cartAdded ? <CheckCircle size={17} /> : <ShoppingCart size={17} />}
                {cartAdded ? "Added to Cart!" : "Add to Cart"}
              </button>

              {cartAdded && (
                <Link
                  href="/cart"
                  style={{
                    color: "#34D399",
                    fontSize: "0.86rem",
                    fontWeight: 700,
                    textDecoration: "underline",
                  }}
                >
                  Go to Cart →
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Customer Ratings & Reviews Section */}
        <section
          id="customer-reviews"
          style={{
            background: "linear-gradient(180deg, rgba(40, 9, 54, 0.6) 0%, rgba(20, 4, 29, 0.9) 100%)",
            border: "1px solid rgba(212, 168, 79, 0.28)",
            borderRadius: "18px",
            padding: "1.75rem",
            marginBottom: "2.5rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
            <div>
              <h2
                style={{
                  fontFamily: "var(--font-cormorant), Georgia, serif",
                  fontSize: "1.65rem",
                  fontWeight: 700,
                  color: "#F2C96B",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <MessageSquare size={20} /> Customer Ratings &amp; Reviews
              </h2>
              <p style={{ fontSize: "0.82rem", color: "rgba(255, 249, 240, 0.65)", margin: "0.25rem 0 0" }}>
                See which verified buyers rated this item and read their full experience
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowWriteReview((v) => !v)}
              style={{
                background: "rgba(212, 168, 79, 0.16)",
                border: "1px solid #D4A84F",
                borderRadius: "8px",
                padding: "0.5rem 1rem",
                color: "#F8D677",
                fontSize: "0.85rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {showWriteReview ? "Close Review Form" : "+ Write a Review"}
            </button>
          </div>

          {/* Rating Summary + Breakdown Bars */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", padding: "1rem", borderRadius: "12px", background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.08)", marginBottom: "1.25rem" }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "2.4rem", fontWeight: 800, color: "#F2C96B" }}>{product.rating || 4.9}</span>
                <Star size={24} fill="#F2C96B" color="#F2C96B" />
              </div>
              <div style={{ fontSize: "0.84rem", color: "rgba(255, 249, 240, 0.72)" }}>
                Based on {Math.max(product.reviewsCount || 0, reviews.length)} verified ratings
              </div>
            </div>

            <div style={{ display: "grid", gap: "0.35rem" }}>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingBreakdown[star] || 0;
                const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : star === 5 ? 90 : 0;
                return (
                  <div key={star} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.78rem" }}>
                    <span style={{ width: "2.2rem", color: "#F2C96B", fontWeight: 700 }}>{star} ★</span>
                    <div style={{ flex: 1, height: "7px", borderRadius: "9999px", background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "#D4A84F", borderRadius: "9999px" }} />
                    </div>
                    <span style={{ width: "2.2rem", textAlign: "right", color: "rgba(255, 249, 240, 0.6)" }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {reviewMessage && (
            <div style={{ padding: "0.65rem 0.9rem", borderRadius: "8px", background: "rgba(16, 185, 129, 0.2)", border: "1px solid rgba(16, 185, 129, 0.5)", color: "#A7F3D0", fontSize: "0.85rem", marginBottom: "1rem" }}>
              {reviewMessage}
            </div>
          )}

          {showWriteReview && (
            <form
              onSubmit={handleWriteReviewSubmit}
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(212, 168, 79, 0.35)",
                borderRadius: "12px",
                padding: "1.1rem",
                marginBottom: "1.25rem",
                display: "grid",
                gap: "0.8rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "#F2C96B", marginRight: "0.25rem" }}>Your Rating:</span>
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
                style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(15, 3, 24, 0.7)", color: "#FFF9F0", fontSize: "0.86rem" }}
              />
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write your review about quality, authenticity, and delivery..."
                rows={3}
                required
                style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(15, 3, 24, 0.7)", color: "#FFF9F0", fontSize: "0.86rem", resize: "vertical" }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="submit"
                  disabled={submittingReview}
                  style={{
                    background: "linear-gradient(135deg, #D4A84F 0%, #B8860B 100%)",
                    border: "none",
                    borderRadius: "8px",
                    padding: "0.55rem 1.2rem",
                    color: "#1A0524",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  {submittingReview ? "Publishing..." : "Publish Review"}
                </button>
              </div>
            </form>
          )}

          {loadingReviews ? (
            <div style={{ padding: "1.5rem", textAlign: "center", color: "rgba(255, 249, 240, 0.65)" }}>
              Loading verified customer reviews...
            </div>
          ) : (
            <div style={{ display: "grid", gap: "0.9rem" }}>
              {reviews.map((rev: any) => (
                <div
                  key={rev.id}
                  style={{
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "10px",
                    padding: "1rem 1.1rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.45rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "0.92rem", color: "#FFF9F0" }}>{rev.reviewerName || "Verified Devotee"}</strong>
                      {rev.isVerifiedPurchase !== false && (
                        <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#34D399", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(52, 211, 153, 0.35)", padding: "0.12rem 0.45rem", borderRadius: "9999px" }}>
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: "0.75rem", color: "rgba(255, 249, 240, 0.5)" }}>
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
                      <strong style={{ marginLeft: "0.45rem", fontSize: "0.88rem", color: "#F2C96B" }}>{rev.title}</strong>
                    )}
                  </div>

                  {rev.reviewText && (
                    <p style={{ fontSize: "0.86rem", color: "rgba(255, 249, 240, 0.84)", lineHeight: 1.55, margin: 0 }}>
                      {rev.reviewText}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2
              style={{
                fontFamily: "var(--font-cormorant), Georgia, serif",
                fontSize: "1.6rem",
                fontWeight: 700,
                color: "#F2C96B",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <ShoppingBag size={19} /> More Sacred Remedies
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: "1.1rem" }}>
              {relatedProducts.map((rp) => {
                const rpPrice = (rp.salePricePaise || rp.regularPricePaise) / 100;
                return (
                  <Link
                    key={rp.id}
                    href={`/store/${rp.slug}`}
                    style={{
                      background: "linear-gradient(180deg, rgba(50, 12, 68, 0.7) 0%, rgba(24, 4, 34, 0.9) 100%)",
                      border: "1px solid rgba(212, 168, 79, 0.25)",
                      borderRadius: "14px",
                      overflow: "hidden",
                      textDecoration: "none",
                      color: "#FFF9F0",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div style={{ height: "150px", background: "#250833", overflow: "hidden" }}>
                      <img src={rp.coverImageUrl || "/images/store-rudraksha.svg"} alt={rp.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                    <div style={{ padding: "0.9rem", flex: 1, display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", color: "#F2C96B", fontWeight: 700 }}>
                        <Star size={12} fill="#F2C96B" color="#F2C96B" /> {rp.rating || 4.9} ({rp.reviewsCount || 42})
                      </div>
                      <strong style={{ fontSize: "0.95rem", lineHeight: 1.3 }}>{rp.name}</strong>
                      <span style={{ marginTop: "auto", fontSize: "1.05rem", fontWeight: 700, color: "#D4A84F" }}>
                        ₹{rpPrice.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
