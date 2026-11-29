"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ExternalLink,
  RefreshCw,
  Check,
  AlertTriangle,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  X,
  Sparkles,
  ShieldCheck,
  Upload
} from "lucide-react";
import { getApiBase } from "@/lib/apiConfig";

const API_BASE = getApiBase();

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

const CATEGORIES = [
  "Rudraksha",
  "Gemstones",
  "Gemstone Rings",
  "Spiritual Bracelets",
  "Rudraksha Mala",
  "Crystal Products",
  "Yantra",
  "Kavach",
  "Puja Samagri",
  "Religious Idols",
  "Spiritual Books",
  "Incense and Dhoop",
  "Brass Puja Accessories",
  "Diya and Lamps",
  "Spiritual Gift Hampers",
  "Festival Products"
];

const IMAGE_PRESETS = [
  { label: "Rudraksha / Mala", url: "/images/store-rudraksha.svg" },
  { label: "Jyotish Gemstone", url: "/images/store-gemstone.jpg" },
  { label: "Gold Plated Yantra", url: "/images/store-yantra.svg" },
  { label: "Brass Consecrated Murti", url: "/images/banner-1.jpg" }
];

export function StoreInventoryManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [stockFilter, setStockFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "Rudraksha",
    regularPriceInr: 1500,
    salePriceInr: 1200,
    stockQuantity: 20,
    coverImageUrl: "/images/store-rudraksha.svg",
    material: "Natural Certified Nepali Elaeocarpus",
    origin: "Nepal",
    shortDescription: "",
    detailedDescription: "",
    isFeatured: true
  });

  // Load Products
  const loadProducts = async () => {
    setLoading(true);
    try {
      // 1. Try API first
      const res = await fetch(`${API_BASE}/api/v1/store/products`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data);
          try {
            localStorage.setItem("namh_store_products", JSON.stringify(json.data));
          } catch {}
          setLoading(false);
          return;
        }
      }
    } catch (err) {}

    // 2. Fallback to localStorage
    try {
      const stored = localStorage.getItem("namh_store_products");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
          setLoading(false);
          return;
        }
      }
    } catch {}

    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4000);
  };

  // Open Modal for Add
  const handleAddNew = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Rudraksha",
      regularPriceInr: 2500,
      salePriceInr: 1999,
      stockQuantity: 25,
      coverImageUrl: "/images/store-rudraksha.svg",
      material: "Natural Consecrated Material",
      origin: "Varanasi, India",
      shortDescription: "Authentic lab-certified sacred item consecrated with Vedic mantras.",
      detailedDescription: "Energized during auspicious muhurat at temple sanctum. Complete with certificate of purity.",
      isFeatured: true
    });
    setModalOpen(true);
  };

  // Open Modal for Edit
  const handleEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku || `SKU-${p.id}`,
      category: p.category?.name || "Rudraksha",
      regularPriceInr: Math.round((p.regularPricePaise || 0) / 100),
      salePriceInr: Math.round((p.salePricePaise || p.regularPricePaise || 0) / 100),
      stockQuantity: p.stockQuantity ?? 10,
      coverImageUrl: p.coverImageUrl || "/images/store-rudraksha.svg",
      material: p.material || "Pure Consecrated Element",
      origin: p.origin || "India",
      shortDescription: p.shortDescription || "",
      detailedDescription: p.detailedDescription || "",
      isFeatured: !!p.isFeatured
    });
    setModalOpen(true);
  };

  // Save Product (Add or Edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showNotification("Product title is required.", "error");
      return;
    }

    const regularPaise = Math.round(Number(formData.regularPriceInr) * 100);
    const salePaise = Math.round(Number(formData.salePriceInr) * 100);
    const stockQty = Math.max(0, parseInt(String(formData.stockQuantity)) || 0);

    const productPayload: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: formData.name.trim(),
      slug: formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      sku: formData.sku.trim() || `SKU-${Date.now()}`,
      category: {
        name: formData.category,
        slug: formData.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      },
      regularPricePaise: regularPaise,
      salePricePaise: salePaise,
      stockQuantity: stockQty,
      coverImageUrl: formData.coverImageUrl,
      material: formData.material,
      origin: formData.origin,
      shortDescription: formData.shortDescription,
      detailedDescription: formData.detailedDescription,
      isFeatured: formData.isFeatured,
      rating: editingProduct?.rating || 5.0,
      reviewsCount: editingProduct?.reviewsCount || 1
    };

    let updatedList: Product[];
    if (editingProduct) {
      updatedList = products.map((p) => (p.id === editingProduct.id ? productPayload : p));
      showNotification(`Product "${productPayload.name}" updated successfully!`);
    } else {
      updatedList = [productPayload, ...products];
      showNotification(`Product "${productPayload.name}" added to Astro Store inventory!`);
    }

    setProducts(updatedList);
    setModalOpen(false);

    // Save to localStorage
    try {
      localStorage.setItem("namh_store_products", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    // Save to Backend API
    try {
      await fetch(`${API_BASE}/api/v1/store/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productPayload)
      });
    } catch (err) {}
  };

  // Delete Product
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from store inventory?`)) return;

    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    showNotification(`Product "${name}" deleted from inventory.`);

    try {
      localStorage.setItem("namh_store_products", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    try {
      await fetch(`${API_BASE}/api/v1/store/products?id=${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
    } catch (err) {}
  };

  // Quick Stock Adjustment (+1 / -1)
  const handleStockDelta = async (id: string, delta: number) => {
    const updated = products.map((p) => {
      if (p.id === id) {
        const next = Math.max(0, (p.stockQuantity || 0) + delta);
        return { ...p, stockQuantity: next };
      }
      return p;
    });
    setProducts(updated);

    try {
      localStorage.setItem("namh_store_products", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    try {
      await fetch(`${API_BASE}/api/v1/store/products/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, delta })
      });
    } catch (err) {}
  };

  // Filtered Products
  const filtered = products.filter((p) => {
    const matchCat = selectedCategory === "ALL" || p.category?.name === selectedCategory;
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.material || "").toLowerCase().includes(searchQuery.toLowerCase());

    const stock = p.stockQuantity || 0;
    const matchStock =
      stockFilter === "ALL" ||
      (stockFilter === "LOW" && stock > 0 && stock <= 5) ||
      (stockFilter === "OUT" && stock === 0);

    return matchCat && matchSearch && matchStock;
  });

  // KPI Calculations
  const totalItems = products.length;
  const totalStockUnits = products.reduce((acc, p) => acc + (p.stockQuantity || 0), 0);
  const lowStockCount = products.filter((p) => (p.stockQuantity || 0) > 0 && (p.stockQuantity || 0) <= 5).length;
  const outOfStockCount = products.filter((p) => (p.stockQuantity || 0) === 0).length;
  const totalValuation = products.reduce((acc, p) => {
    const price = (p.salePricePaise || p.regularPricePaise || 0) / 100;
    return acc + price * (p.stockQuantity || 0);
  }, 0);

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {/* Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #351044 0%, #4A1861 60%, #6B21A8 100%)",
          color: "#FFFFFF",
          padding: "1.5rem",
          borderRadius: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          boxShadow: "0 4px 14px rgba(53, 16, 68, 0.15)"
        }}
      >
        <div>
          <span style={{ fontSize: "0.75rem", color: "#F2C96B", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <Sparkles size={14} /> Astro Store Warehouse &amp; Inventory Engine
          </span>
          <h2 className="serif-heading" style={{ color: "#FFFFFF", fontSize: "1.6rem", margin: "0.25rem 0" }}>
            Astro Store Inventory Management
          </h2>
          <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.85)", margin: 0 }}>
            Add new spiritual items, update warehouse stock, manage pricing, and verify laboratory gemstone certifications.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleAddNew}
            className="btn btn-gold btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, padding: "0.55rem 1rem" }}
          >
            <Plus size={16} /> ➕ Add New Product
          </button>
          <Link
            href="/store"
            target="_blank"
            className="btn btn-outline btn-sm"
            style={{ color: "#FFFFFF", borderColor: "rgba(255,255,255,0.4)", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
          >
            <ExternalLink size={14} /> View Live Store
          </Link>
          <button
            type="button"
            onClick={loadProducts}
            className="btn btn-outline btn-sm"
            style={{ color: "#FFFFFF", borderColor: "rgba(255,255,255,0.4)" }}
            title="Refresh Inventory"
          >
            <RefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {msg && (
        <div
          style={{
            padding: "0.75rem 1rem",
            borderRadius: "6px",
            backgroundColor: msg.type === "success" ? "rgba(22,163,74,0.12)" : "rgba(220,38,38,0.12)",
            border: `1px solid ${msg.type === "success" ? "#16A34A" : "#DC2626"}`,
            color: msg.type === "success" ? "#16A34A" : "#DC2626",
            fontSize: "0.85rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}
        >
          <Check size={16} /> {msg.text}
        </div>
      )}

      {/* 4 Stat Cards */}
      <div style={{ display: "grid", gap: "0.85rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" }}>
        <div style={{ padding: "1rem", backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>TOTAL PRODUCTS</span>
          <strong style={{ display: "block", fontSize: "1.6rem", color: "var(--royal-purple)", marginBlockStart: "0.2rem" }}>
            {totalItems}
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--online)" }}>Across 16 Vedic categories</span>
        </div>

        <div style={{ padding: "1rem", backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>WAREHOUSE STOCK</span>
          <strong style={{ display: "block", fontSize: "1.6rem", color: "#16A34A", marginBlockStart: "0.2rem" }}>
            {totalStockUnits} Units
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>Available for dispatch</span>
        </div>

        <div style={{ padding: "1rem", backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>LOW / OUT OF STOCK</span>
          <strong style={{ display: "block", fontSize: "1.6rem", color: outOfStockCount > 0 ? "#DC2626" : "#D97706", marginBlockStart: "0.2rem" }}>
            {lowStockCount} Low · {outOfStockCount} Out
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>Needs restocking order</span>
        </div>

        <div style={{ padding: "1rem", backgroundColor: "var(--ivory)", borderRadius: "8px", border: "1px solid var(--border-gold)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>ESTIMATED INVENTORY VALUE</span>
          <strong style={{ display: "block", fontSize: "1.45rem", color: "var(--royal-purple)", marginBlockStart: "0.2rem" }}>
            ₹{totalValuation.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </strong>
          <span style={{ fontSize: "0.72rem", color: "#D97706", fontWeight: 600 }}>Retail sale valuation</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center", backgroundColor: "#FFFFFF", padding: "0.85rem", borderRadius: "8px", border: "1px solid var(--border)" }}>
        <div style={{ position: "relative", flex: "1 1 14rem" }}>
          <Search size={15} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--ink-subtle)" }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: "2.2rem", fontSize: "0.85rem", width: "100%" }}
            placeholder="Search by title, SKU, material, gemstone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          style={{ fontSize: "0.85rem", minWidth: "11rem" }}
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="ALL">All Categories ({products.length})</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ fontSize: "0.85rem", minWidth: "9rem" }}
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as any)}
        >
          <option value="ALL">All Stock Levels</option>
          <option value="LOW">Low Stock (≤ 5)</option>
          <option value="OUT">Out of Stock (0)</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div style={{ backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ background: "var(--ivory)", borderBottom: "1px solid var(--border)", textAlign: "left" }}>
                <th style={{ padding: "0.75rem 1rem" }}>Item</th>
                <th style={{ padding: "0.75rem 1rem" }}>SKU</th>
                <th style={{ padding: "0.75rem 1rem" }}>Category</th>
                <th style={{ padding: "0.75rem 1rem" }}>Pricing</th>
                <th style={{ padding: "0.75rem 1rem" }}>Stock Status</th>
                <th style={{ padding: "0.75rem 1rem" }}>Quick Adjust</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--ink-subtle)" }}>
                    No products found matching the criteria. Click <strong>"➕ Add New Product"</strong> to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const regularInr = (p.regularPricePaise || 0) / 100;
                  const saleInr = (p.salePricePaise || p.regularPricePaise || 0) / 100;
                  const stock = p.stockQuantity || 0;

                  return (
                    <tr key={p.id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "0.75rem 1rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <img
                            src={p.coverImageUrl || "/images/store-rudraksha.svg"}
                            alt={p.name}
                            style={{ width: "42px", height: "42px", objectFit: "cover", borderRadius: "6px", border: "1px solid var(--border)", background: "#FDF8F0" }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/images/store-rudraksha.svg";
                            }}
                          />
                          <div>
                            <strong style={{ display: "block", color: "var(--royal-purple)", fontSize: "0.88rem" }}>{p.name}</strong>
                            <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                              {p.material || "Consecrated Vedic Item"} · {p.origin || "India"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: "0.75rem 1rem", fontFamily: "monospace", fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                        {p.sku || "SKU-AUTO"}
                      </td>

                      <td style={{ padding: "0.75rem 1rem" }}>
                        <span style={{ display: "inline-block", padding: "0.2rem 0.5rem", borderRadius: "4px", backgroundColor: "rgba(53, 16, 68, 0.08)", color: "var(--royal-purple)", fontSize: "0.75rem", fontWeight: 600 }}>
                          {p.category?.name || "General Store"}
                        </span>
                      </td>

                      <td style={{ padding: "0.75rem 1rem" }}>
                        <strong style={{ color: "var(--royal-purple)", fontSize: "0.92rem" }}>₹{saleInr.toLocaleString("en-IN")}</strong>
                        {regularInr > saleInr && (
                          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", textDecoration: "line-through", marginLeft: "0.35rem" }}>
                            ₹{regularInr.toLocaleString("en-IN")}
                          </span>
                        )}
                      </td>

                      <td style={{ padding: "0.75rem 1rem" }}>
                        {stock === 0 ? (
                          <span className="status-pill" style={{ backgroundColor: "rgba(220,38,38,0.15)", color: "#DC2626" }}>
                            ● Out of Stock (0)
                          </span>
                        ) : stock <= 5 ? (
                          <span className="status-pill" style={{ backgroundColor: "rgba(217,119,6,0.15)", color: "#D97706" }}>
                            ▲ Low Stock ({stock})
                          </span>
                        ) : (
                          <span className="status-pill status-online">
                            ✓ In Stock ({stock})
                          </span>
                        )}
                      </td>

                      <td style={{ padding: "0.75rem 1rem" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "6px", overflow: "hidden" }}>
                          <button
                            type="button"
                            onClick={() => handleStockDelta(p.id, -1)}
                            disabled={stock <= 0}
                            style={{ padding: "0.2rem 0.55rem", background: "var(--ivory)", border: "none", cursor: stock <= 0 ? "not-allowed" : "pointer", fontWeight: 700 }}
                            title="Decrement stock by 1"
                          >
                            -
                          </button>
                          <span style={{ padding: "0.2rem 0.6rem", fontSize: "0.8rem", fontWeight: 600, minWidth: "2rem", textAlign: "center" }}>
                            {stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStockDelta(p.id, 1)}
                            style={{ padding: "0.2rem 0.55rem", background: "var(--ivory)", border: "none", cursor: "pointer", fontWeight: 700 }}
                            title="Increment stock by 1"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                          <button
                            type="button"
                            onClick={() => handleEdit(p)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: "0.3rem 0.55rem" }}
                            title="Edit details"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.name)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: "0.3rem 0.55rem", color: "#DC2626", borderColor: "rgba(220,38,38,0.3)" }}
                            title="Delete product"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div
            className="surface-card"
            style={{
              width: "100%",
              maxWidth: "38rem",
              maxHeight: "90vh",
              overflowY: "auto",
              backgroundColor: "#FFFFFF",
              padding: "1.5rem",
              borderRadius: "10px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)", paddingBottom: "0.75rem", marginBottom: "1rem" }}>
              <div>
                <h3 className="serif-heading" style={{ fontSize: "1.25rem", color: "var(--royal-purple)", margin: 0 }}>
                  {editingProduct ? "✏️ Edit Store Product" : "➕ Add New Item to Astro Store Inventory"}
                </h3>
                <span style={{ fontSize: "0.78rem", color: "var(--ink-subtle)" }}>
                  Changes will be reflected immediately in the Astro Store catalog.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "0.3rem" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: "grid", gap: "0.85rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Product Title / Name <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Authentic 7 Mukhi Nepali Rudraksha with Silver Capping"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Category <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    SKU Code
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. RUD-7M-NEP-01"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Regular Price (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    required
                    value={formData.regularPriceInr}
                    onChange={(e) => setFormData({ ...formData, regularPriceInr: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Sale Price (₹) <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    required
                    value={formData.salePriceInr}
                    onChange={(e) => setFormData({ ...formData, salePriceInr: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Stock Units <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Cover Image & Presets */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Product Cover Image
                </label>
                <input
                  type="text"
                  className="form-input"
                  style={{ marginBottom: "0.35rem" }}
                  placeholder="/images/store-rudraksha.svg or https://..."
                  value={formData.coverImageUrl}
                  onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
                />
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>Quick Presets:</span>
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setFormData({ ...formData, coverImageUrl: preset.url })}
                      style={{
                        padding: "0.2rem 0.45rem",
                        fontSize: "0.72rem",
                        borderRadius: "4px",
                        border: "1px solid var(--border)",
                        background: formData.coverImageUrl === preset.url ? "var(--ivory)" : "#FFFFFF",
                        cursor: "pointer"
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Material / Purity
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Pure 925 Silver, Ashtadhatu, Ceylon"
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Sacred Origin
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Nepal, Haridwar, Ratnapura"
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Short Consecration Description
                </label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Highlights for catalog card..."
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="checkbox"
                  id="featuredToggle"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                />
                <label htmlFor="featuredToggle" style={{ fontSize: "0.82rem", cursor: "pointer" }}>
                  Show on Storefront &quot;Featured Spiritual Items&quot; section
                </label>
              </div>

              <div style={{ display: "flex", gap: "0.6rem", borderTop: "1px solid var(--border)", paddingTop: "1rem", marginTop: "0.5rem" }}>
                <button type="submit" className="btn btn-purple btn-sm" style={{ flex: 1, padding: "0.6rem" }}>
                  <Check size={16} /> {editingProduct ? "Save Changes" : "Add to Store Inventory"}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-outline btn-sm"
                  style={{ padding: "0.6rem 1rem" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
