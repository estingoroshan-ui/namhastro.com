"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ExternalLink,
  RefreshCw,
  Check,
  Calendar,
  Clock,
  MapPin,
  Users,
  Video,
  X,
  Sparkles,
  ShieldCheck,
  BookOpen,
  UserCheck
} from "lucide-react";
import { getApiBase } from "@/lib/apiConfig";

const API_BASE = getApiBase();

interface PujaPackage {
  id: string;
  packageName: string;
  pricePaise: number;
  description: string;
  maxParticipants: number;
}

interface PujaService {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  detailedDescription?: string;
  primaryDeity?: string;
  durationMinutes: number;
  regularPricePaise: number;
  discountedPricePaise: number;
  coverImageUrl: string;
  benefits?: string[];
  temple?: { name: string; city: string; state: string };
  category?: { name: string; slug: string };
  packages?: PujaPackage[];
  panditAssigned?: string;
}

interface PujaBooking {
  id: string;
  bookingNumber: string;
  devoteeName: string;
  phone: string;
  pujaServiceName: string;
  pujaServiceId?: string;
  scheduledDate: string;
  timeSlot: string;
  gotra: string;
  rashi?: string;
  nakshatra?: string;
  mode: "ONLINE_LIVE" | "TEMPLE_VISIT";
  panditAssigned?: string;
  amountInr: string;
  status: "CONFIRMED" | "PANDIT_ASSIGNED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
}

const PUJA_CATEGORIES = [
  "Maha Mrityunjaya Puja",
  "Rudrabhishek",
  "Lakshmi Ganesh Puja",
  "Satyanarayan Katha",
  "Navagraha Shanti Puja",
  "Ganesh Puja",
  "Hanuman Puja",
  "Durga Puja",
  "Saraswati Puja",
  "Vishnu Puja",
  "Shiva Puja",
  "Pitra Shanti Puja",
  "Traditional Manglik Shanti",
  "Traditional Kaal Sarp Shanti",
  "Griha Pravesh",
  "Business Opening Puja",
  "Custom Puja Services"
];

const PUJA_IMAGE_PRESETS = [
  { label: "Maha Rudrabhishek", url: "/images/puja-rudrabhishek.svg" },
  { label: "Maha Mrityunjaya", url: "/images/puja-mrityunjay.svg" },
  { label: "Mahalakshmi Kubera", url: "/images/puja-lakshmi.svg" },
  { label: "Navagraha Shanti", url: "/images/puja-grah-shanti.svg" }
];

export function PujaBookingManagement() {
  const [activeSubTab, setActiveSubTab] = useState<"catalog" | "bookings">("catalog");
  const [services, setServices] = useState<PujaService[]>([]);
  const [bookings, setBookings] = useState<PujaBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Puja Modal State
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<PujaService | null>(null);
  const [serviceFormData, setServiceFormData] = useState({
    name: "",
    category: "Rudrabhishek",
    primaryDeity: "Lord Shiva",
    durationMinutes: 90,
    regularPriceInr: 4500,
    discountedPriceInr: 3100,
    templeName: "Kashi Vishwanath Temple",
    city: "Varanasi",
    state: "Uttar Pradesh",
    coverImageUrl: "/images/puja-rudrabhishek.svg",
    shortDescription: "Sacred abhishekam of Shiva Lingam performed with holy Ganga jal and bilva leaves.",
    detailedDescription: "Conducted directly at sacred Varanasi with verified Vedic Acharyas. Includes live video broadcast and direct courier dispatch of consecrated prasad.",
    benefits: "Removes negative doshas, Imparts mental peace, Promotes longevity",
    panditAssigned: "Acharya Ramanand Shastri"
  });

  // Booking Modal State (Manual Devotee Booking)
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingFormData, setBookingFormData] = useState({
    devoteeName: "",
    phone: "",
    pujaServiceName: "Kashi Vishwanath Maha Rudrabhishek with Bilva Patra",
    scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    timeSlot: "08:00 AM - 09:30 AM",
    gotra: "Kashyap",
    rashi: "Mesh (Aries)",
    nakshatra: "Ashwini",
    mode: "ONLINE_LIVE" as "ONLINE_LIVE" | "TEMPLE_VISIT",
    panditAssigned: "Acharya Ramanand Shastri",
    amountInr: "3100.00"
  });

  // Load Services & Bookings
  const loadData = async () => {
    setLoading(true);

    // 1. Load Puja Services
    try {
      const sRes = await fetch(`${API_BASE}/api/v1/puja/services`);
      if (sRes.ok) {
        const sJson = await sRes.json();
        if (sJson.success && sJson.data && Array.isArray(sJson.data.items)) {
          setServices(sJson.data.items);
          try {
            localStorage.setItem("namh_puja_services", JSON.stringify(sJson.data.items));
          } catch {}
        }
      }
    } catch (e) {
      // Fallback
      try {
        const local = localStorage.getItem("namh_puja_services");
        if (local) setServices(JSON.parse(local));
      } catch {}
    }

    // 2. Load Devotee Bookings
    try {
      const bRes = await fetch(`${API_BASE}/api/v1/puja/bookings`);
      if (bRes.ok) {
        const bJson = await bRes.json();
        if (bJson.success && Array.isArray(bJson.data)) {
          setBookings(bJson.data);
          try {
            localStorage.setItem("namh_puja_bookings", JSON.stringify(bJson.data));
          } catch {}
        }
      }
    } catch (e) {
      // Fallback
      try {
        const localB = localStorage.getItem("namh_puja_bookings");
        if (localB) setBookings(JSON.parse(localB));
      } catch {}
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4000);
  };

  // Open Modal for Add Puja
  const handleAddNewService = () => {
    setEditingService(null);
    setServiceFormData({
      name: "",
      category: "Rudrabhishek",
      primaryDeity: "Lord Shiva",
      durationMinutes: 90,
      regularPriceInr: 4500,
      discountedPriceInr: 3100,
      templeName: "Kashi Vishwanath Temple",
      city: "Varanasi",
      state: "Uttar Pradesh",
      coverImageUrl: "/images/puja-rudrabhishek.svg",
      shortDescription: "Sacred abhishekam of Shiva Lingam performed with holy Ganga jal and bilva leaves.",
      detailedDescription: "Conducted directly at sacred Varanasi with verified Vedic Acharyas. Includes live video broadcast and direct courier dispatch of consecrated prasad.",
      benefits: "Removes negative doshas, Imparts mental peace, Promotes longevity",
      panditAssigned: "Acharya Ramanand Shastri"
    });
    setServiceModalOpen(true);
  };

  // Open Modal for Edit Puja
  const handleEditService = (s: PujaService) => {
    setEditingService(s);
    setServiceFormData({
      name: s.name,
      category: s.category?.name || "Rudrabhishek",
      primaryDeity: s.primaryDeity || "Lord Shiva",
      durationMinutes: s.durationMinutes || 60,
      regularPriceInr: Math.round((s.regularPricePaise || 0) / 100),
      discountedPriceInr: Math.round((s.discountedPricePaise || s.regularPricePaise || 0) / 100),
      templeName: s.temple?.name || "Temple Sanctum",
      city: s.temple?.city || "Varanasi",
      state: s.temple?.state || "Uttar Pradesh",
      coverImageUrl: s.coverImageUrl || "/images/puja-rudrabhishek.svg",
      shortDescription: s.shortDescription || "",
      detailedDescription: s.detailedDescription || "",
      benefits: Array.isArray(s.benefits) ? s.benefits.join(", ") : (s.benefits || ""),
      panditAssigned: s.panditAssigned || "Verified Acharya"
    });
    setServiceModalOpen(true);
  };

  // Save Puja Service
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceFormData.name.trim()) {
      showNotification("Puja name is required.", "error");
      return;
    }

    const regPaise = Math.round(Number(serviceFormData.regularPriceInr) * 100);
    const discPaise = Math.round(Number(serviceFormData.discountedPriceInr) * 100);
    const benefitsList = serviceFormData.benefits.split(",").map((b) => b.trim()).filter(Boolean);

    const servicePayload: PujaService = {
      id: editingService ? editingService.id : `srv-${Date.now()}`,
      name: serviceFormData.name.trim(),
      slug: serviceFormData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: {
        name: serviceFormData.category,
        slug: serviceFormData.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      },
      primaryDeity: serviceFormData.primaryDeity,
      durationMinutes: Number(serviceFormData.durationMinutes) || 60,
      regularPricePaise: regPaise,
      discountedPricePaise: discPaise,
      temple: {
        name: serviceFormData.templeName,
        city: serviceFormData.city,
        state: serviceFormData.state
      },
      coverImageUrl: serviceFormData.coverImageUrl,
      shortDescription: serviceFormData.shortDescription,
      detailedDescription: serviceFormData.detailedDescription,
      benefits: benefitsList,
      panditAssigned: serviceFormData.panditAssigned,
      packages: [
        {
          id: `pkg-${Date.now()}`,
          packageName: "Individual Devotee Sankalp",
          pricePaise: discPaise,
          description: "Sankalp recitation with personal consecrated prasad box",
          maxParticipants: 1
        }
      ]
    };

    let updatedList: PujaService[];
    if (editingService) {
      updatedList = services.map((s) => (s.id === editingService.id ? servicePayload : s));
      showNotification(`Puja ritual "${servicePayload.name}" updated successfully!`);
    } else {
      updatedList = [servicePayload, ...services];
      showNotification(`Puja ritual "${servicePayload.name}" added to public catalog!`);
    }

    setServices(updatedList);
    setServiceModalOpen(false);

    try {
      localStorage.setItem("namh_puja_services", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    try {
      await fetch(`${API_BASE}/api/v1/puja/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(servicePayload)
      });
    } catch (err) {}
  };

  // Delete Puja Service
  const handleDeleteService = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from puja catalog?`)) return;

    const updated = services.filter((s) => s.id !== id);
    setServices(updated);
    showNotification(`Puja "${name}" deleted.`);

    try {
      localStorage.setItem("namh_puja_services", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    try {
      await fetch(`${API_BASE}/api/v1/puja/services?id=${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
    } catch (err) {}
  };

  // Save Manual Devotee Booking
  const handleSaveBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingFormData.devoteeName.trim()) {
      showNotification("Devotee name is required.", "error");
      return;
    }

    const newBooking: PujaBooking = {
      id: `pb_${Date.now()}`,
      bookingNumber: `NA-PB-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
      devoteeName: bookingFormData.devoteeName.trim(),
      phone: bookingFormData.phone.trim() || "+919988776655",
      pujaServiceName: bookingFormData.pujaServiceName,
      scheduledDate: bookingFormData.scheduledDate,
      timeSlot: bookingFormData.timeSlot,
      gotra: bookingFormData.gotra || "Kashyap",
      rashi: bookingFormData.rashi || "Mesh",
      nakshatra: bookingFormData.nakshatra || "Ashwini",
      mode: bookingFormData.mode,
      panditAssigned: bookingFormData.panditAssigned,
      amountInr: bookingFormData.amountInr,
      status: "CONFIRMED",
      createdAt: new Date().toISOString()
    };

    const updated = [newBooking, ...bookings];
    setBookings(updated);
    setBookingModalOpen(false);
    showNotification(`Devotee booking ${newBooking.bookingNumber} created successfully!`);

    try {
      localStorage.setItem("namh_puja_bookings", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    try {
      await fetch(`${API_BASE}/api/v1/puja/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBooking)
      });
    } catch (err) {}
  };

  // Update Booking Status
  const handleUpdateBookingStatus = async (bookingId: string, nextStatus: PujaBooking["status"]) => {
    const updated = bookings.map((b) => (b.id === bookingId ? { ...b, status: nextStatus } : b));
    setBookings(updated);
    showNotification(`Booking status updated to ${nextStatus}.`);

    try {
      localStorage.setItem("namh_puja_bookings", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    try {
      await fetch(`${API_BASE}/api/v1/puja/bookings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: bookingId, status: nextStatus })
      });
    } catch (err) {}
  };

  // Filtered Services
  const filteredServices = services.filter((s) => {
    return (
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.primaryDeity || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.temple?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    return (
      !searchQuery ||
      b.devoteeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.phone.includes(searchQuery) ||
      b.bookingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.pujaServiceName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {/* Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #351044 0%, #4A1861 60%, #854D0E 100%)",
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
            <Flame size={14} /> Sacred Temple Rituals &amp; Pandit Marketplace Engine
          </span>
          <h2 className="serif-heading" style={{ color: "#FFFFFF", fontSize: "1.6rem", margin: "0.25rem 0" }}>
            Puja Catalog &amp; Booking Management
          </h2>
          <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.85)", margin: 0 }}>
            Add new Vedic rituals, assign verified temple pandits, manage devotee sankalps, and record manual bookings.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleAddNewService}
            className="btn btn-gold btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, padding: "0.55rem 1rem" }}
          >
            <Plus size={16} /> ➕ Add New Puja Service
          </button>
          <button
            type="button"
            onClick={() => setBookingModalOpen(true)}
            className="btn btn-purple btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.55rem 1rem", border: "1px solid rgba(255,255,255,0.3)" }}
          >
            <Calendar size={15} /> 📋 Add Devotee Booking
          </button>
          <Link
            href="/puja"
            target="_blank"
            className="btn btn-outline btn-sm"
            style={{ color: "#FFFFFF", borderColor: "rgba(255,255,255,0.4)", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
          >
            <ExternalLink size={14} /> View Live Puja Portal
          </Link>
          <button
            type="button"
            onClick={loadData}
            className="btn btn-outline btn-sm"
            style={{ color: "#FFFFFF", borderColor: "rgba(255,255,255,0.4)" }}
            title="Refresh"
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
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>ACTIVE PUJAS</span>
          <strong style={{ display: "block", fontSize: "1.6rem", color: "var(--royal-purple)", marginBlockStart: "0.2rem" }}>
            {services.length} Rituals
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--online)" }}>Published in public catalog</span>
        </div>

        <div style={{ padding: "1rem", backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>TOTAL DEVOTEE BOOKINGS</span>
          <strong style={{ display: "block", fontSize: "1.6rem", color: "#16A34A", marginBlockStart: "0.2rem" }}>
            {bookings.length} Bookings
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>Online live &amp; temple visits</span>
        </div>

        <div style={{ padding: "1rem", backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>CONFIRMED &amp; SCHEDULED</span>
          <strong style={{ display: "block", fontSize: "1.6rem", color: "#D97706", marginBlockStart: "0.2rem" }}>
            {bookings.filter((b) => b.status === "CONFIRMED" || b.status === "PANDIT_ASSIGNED").length} Scheduled
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>Ready for sanctum sankalp</span>
        </div>

        <div style={{ padding: "1rem", backgroundColor: "var(--ivory)", borderRadius: "8px", border: "1px solid var(--border-gold)" }}>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", fontWeight: 600 }}>VERIFIED PANDIT TEAM</span>
          <strong style={{ display: "block", fontSize: "1.45rem", color: "var(--royal-purple)", marginBlockStart: "0.2rem" }}>
            4 Purohits Active
          </strong>
          <span style={{ fontSize: "0.72rem", color: "var(--online)" }}>Kashi, Ujjain, Haridwar</span>
        </div>
      </div>

      {/* Sub-Tab Switcher */}
      <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.25rem" }}>
        <button
          type="button"
          onClick={() => setActiveSubTab("catalog")}
          style={{
            padding: "0.6rem 1.25rem",
            fontWeight: activeSubTab === "catalog" ? 700 : 500,
            color: activeSubTab === "catalog" ? "var(--royal-purple)" : "var(--ink-subtle)",
            borderBottom: activeSubTab === "catalog" ? "3px solid var(--royal-purple)" : "3px solid transparent",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "0.92rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem"
          }}
        >
          <Flame size={16} /> 🪔 Puja Catalog &amp; Services ({services.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("bookings")}
          style={{
            padding: "0.6rem 1.25rem",
            fontWeight: activeSubTab === "bookings" ? 700 : 500,
            color: activeSubTab === "bookings" ? "var(--royal-purple)" : "var(--ink-subtle)",
            borderBottom: activeSubTab === "bookings" ? "3px solid var(--royal-purple)" : "3px solid transparent",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "0.92rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem"
          }}
        >
          <Calendar size={16} /> 📋 Devotee Puja Bookings ({bookings.length})
        </button>
      </div>

      {/* SUB-TAB 1: PUJA CATALOG */}
      {activeSubTab === "catalog" && (
        <div style={{ display: "grid", gap: "1rem" }}>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center", backgroundColor: "#FFFFFF", padding: "0.85rem", borderRadius: "8px", border: "1px solid var(--border)" }}>
            <div style={{ position: "relative", flex: "1 1 14rem" }}>
              <Search size={15} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--ink-subtle)" }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: "2.2rem", fontSize: "0.85rem", width: "100%" }}
                placeholder="Search rituals by name, deity, sacred temple..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="button" onClick={handleAddNewService} className="btn btn-gold btn-sm">
              <Plus size={14} /> Add Puja Service
            </button>
          </div>

          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ background: "var(--ivory)", borderBottom: "1px solid var(--border)", textAlign: "left" }}>
                    <th style={{ padding: "0.75rem 1rem" }}>Puja Ritual</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Category</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Deity &amp; Temple</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Duration</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Price (₹)</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Assigned Pandit</th>
                    <th style={{ padding: "0.75rem 1rem", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredServices.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--ink-subtle)" }}>
                        No puja services found. Click <strong>&quot;➕ Add New Puja Service&quot;</strong> to create one.
                      </td>
                    </tr>
                  ) : (
                    filteredServices.map((s) => {
                      const regInr = (s.regularPricePaise || 0) / 100;
                      const discInr = (s.discountedPricePaise || s.regularPricePaise || 0) / 100;

                      return (
                        <tr key={s.id} style={{ borderBottom: "1px solid var(--border)" }}>
                          <td style={{ padding: "0.75rem 1rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                              <img
                                src={s.coverImageUrl || "/images/puja-rudrabhishek.svg"}
                                alt={s.name}
                                style={{ width: "42px", height: "42px", objectFit: "cover", borderRadius: "6px", border: "1px solid var(--border)", background: "#FDF8F0" }}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/images/puja-rudrabhishek.svg";
                                }}
                              />
                              <div>
                                <strong style={{ display: "block", color: "var(--royal-purple)", fontSize: "0.88rem" }}>{s.name}</strong>
                                <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                                  {s.shortDescription?.slice(0, 60)}...
                                </span>
                              </div>
                            </div>
                          </td>

                          <td style={{ padding: "0.75rem 1rem" }}>
                            <span style={{ display: "inline-block", padding: "0.2rem 0.5rem", borderRadius: "4px", backgroundColor: "rgba(53, 16, 68, 0.08)", color: "var(--royal-purple)", fontSize: "0.75rem", fontWeight: 600 }}>
                              {s.category?.name || "Vedic Ritual"}
                            </span>
                          </td>

                          <td style={{ padding: "0.75rem 1rem", fontSize: "0.82rem" }}>
                            <strong style={{ display: "block" }}>{s.primaryDeity || "Lord Shiva"}</strong>
                            <span style={{ color: "var(--ink-subtle)", fontSize: "0.72rem" }}>
                              {s.temple?.name || "Sanctum"}, {s.temple?.city || "Varanasi"}
                            </span>
                          </td>

                          <td style={{ padding: "0.75rem 1rem", fontSize: "0.82rem" }}>
                            <Clock size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                            {s.durationMinutes} mins
                          </td>

                          <td style={{ padding: "0.75rem 1rem" }}>
                            <strong style={{ color: "var(--royal-purple)", fontSize: "0.92rem" }}>₹{discInr.toLocaleString("en-IN")}</strong>
                            {regInr > discInr && (
                              <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", textDecoration: "line-through", marginLeft: "0.35rem" }}>
                                ₹{regInr.toLocaleString("en-IN")}
                              </span>
                            )}
                          </td>

                          <td style={{ padding: "0.75rem 1rem", fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                            {s.panditAssigned || "Acharya Ramanand"}
                          </td>

                          <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                              <button
                                type="button"
                                onClick={() => handleEditService(s)}
                                className="btn btn-outline btn-sm"
                                style={{ padding: "0.3rem 0.55rem" }}
                                title="Edit puja"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(s.id, s.name)}
                                className="btn btn-outline btn-sm"
                                style={{ padding: "0.3rem 0.55rem", color: "#DC2626", borderColor: "rgba(220,38,38,0.3)" }}
                                title="Delete puja"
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
        </div>
      )}

      {/* SUB-TAB 2: DEVOTEE PUJA BOOKINGS */}
      {activeSubTab === "bookings" && (
        <div style={{ display: "grid", gap: "1rem" }}>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center", backgroundColor: "#FFFFFF", padding: "0.85rem", borderRadius: "8px", border: "1px solid var(--border)" }}>
            <div style={{ position: "relative", flex: "1 1 14rem" }}>
              <Search size={15} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--ink-subtle)" }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: "2.2rem", fontSize: "0.85rem", width: "100%" }}
                placeholder="Search by devotee name, phone, booking #..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="button" onClick={() => setBookingModalOpen(true)} className="btn btn-gold btn-sm">
              <Plus size={14} /> Record Devotee Booking
            </button>
          </div>

          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "8px", border: "1px solid var(--border)", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ background: "var(--ivory)", borderBottom: "1px solid var(--border)", textAlign: "left" }}>
                    <th style={{ padding: "0.75rem 1rem" }}>Booking #</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Devotee Details</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Puja Service</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Date &amp; Slot</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Mode</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Assigned Pandit</th>
                    <th style={{ padding: "0.75rem 1rem" }}>Status</th>
                    <th style={{ padding: "0.75rem 1rem", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--ink-subtle)" }}>
                        No devotee bookings found. Click <strong>&quot;➕ Record Devotee Booking&quot;</strong> to add one.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "0.75rem 1rem", fontFamily: "monospace", fontWeight: 700, color: "var(--royal-purple)" }}>
                          {b.bookingNumber}
                        </td>

                        <td style={{ padding: "0.75rem 1rem" }}>
                          <strong style={{ display: "block", fontSize: "0.9rem" }}>{b.devoteeName}</strong>
                          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                            {b.phone} · Gotra: {b.gotra || "Kashyap"}
                          </span>
                        </td>

                        <td style={{ padding: "0.75rem 1rem" }}>
                          <span style={{ display: "block", fontWeight: 600, color: "var(--royal-purple)" }}>{b.pujaServiceName}</span>
                          <span style={{ fontSize: "0.72rem", color: "#16A34A", fontWeight: 700 }}>₹{b.amountInr}</span>
                        </td>

                        <td style={{ padding: "0.75rem 1rem", fontSize: "0.82rem" }}>
                          <div>{b.scheduledDate}</div>
                          <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>{b.timeSlot}</span>
                        </td>

                        <td style={{ padding: "0.75rem 1rem" }}>
                          {b.mode === "ONLINE_LIVE" ? (
                            <span className="status-pill status-live" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                              <Video size={12} /> Online Live
                            </span>
                          ) : (
                            <span className="status-pill" style={{ backgroundColor: "rgba(53,16,68,0.1)", color: "var(--royal-purple)" }}>
                              Temple Visit
                            </span>
                          )}
                        </td>

                        <td style={{ padding: "0.75rem 1rem", fontSize: "0.82rem" }}>
                          <select
                            className="form-select"
                            style={{ fontSize: "0.75rem", padding: "0.2rem 0.4rem", minWidth: "155px" }}
                            value={b.panditAssigned || "Acharya Ramanand Shastri"}
                            onChange={async (e) => {
                              const panditName = e.target.value;
                              const nextList = bookings.map((item) =>
                                item.id === b.id
                                  ? { ...item, panditAssigned: panditName, status: "PANDIT_ASSIGNED" as const }
                                  : item
                              );
                              setBookings(nextList);
                              try { localStorage.setItem("namh_puja_bookings", JSON.stringify(nextList)); } catch {}
                              fetch(`${API_BASE}/api/v1/puja/bookings`, {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: b.id, panditAssigned: panditName, status: "PANDIT_ASSIGNED" }),
                              }).catch(() => {});
                            }}
                          >
                            <option value="Acharya Ramanand Shastri">Acharya Ramanand Shastri</option>
                            <option value="Pandit Devendra Joshi">Pandit Devendra Joshi</option>
                            <option value="Acharya Raghavendra Sharma">Acharya Raghavendra Sharma</option>
                            <option value="Shastri Vishwanath Dubey">Shastri Vishwanath Dubey</option>
                          </select>
                        </td>

                        <td style={{ padding: "0.75rem 1rem" }}>
                          <span
                            className="status-pill"
                            style={{
                              backgroundColor:
                                b.status === "COMPLETED"
                                  ? "rgba(22,163,74,0.12)"
                                  : b.status === "PANDIT_ASSIGNED"
                                  ? "rgba(217,119,6,0.12)"
                                  : "rgba(53,16,68,0.1)",
                              color:
                                b.status === "COMPLETED"
                                  ? "#16A34A"
                                  : b.status === "PANDIT_ASSIGNED"
                                  ? "#D97706"
                                  : "var(--royal-purple)"
                            }}
                          >
                            ● {b.status}
                          </span>
                        </td>

                        <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                          <select
                            className="form-select"
                            style={{ fontSize: "0.75rem", padding: "0.2rem 0.4rem" }}
                            value={b.status}
                            onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value as any)}
                          >
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PANDIT_ASSIGNED">PANDIT ASSIGNED</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / EDIT PUJA SERVICE */}
      {serviceModalOpen && (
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
              maxWidth: "40rem",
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
                  {editingService ? "✏️ Edit Puja Service" : "➕ Add New Ritual to Puja Catalog"}
                </h3>
                <span style={{ fontSize: "0.78rem", color: "var(--ink-subtle)" }}>
                  Changes will be visible immediately on the public /puja booking portal.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "0.3rem" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveService} style={{ display: "grid", gap: "0.85rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Puja Ritual Name <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Kashi Vishwanath Maha Rudrabhishek with Bilva Patra"
                  value={serviceFormData.name}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, name: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Category <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <select
                    className="form-select"
                    value={serviceFormData.category}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, category: e.target.value })}
                  >
                    {PUJA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Primary Deity
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Lord Shiva, Goddess Lakshmi"
                    value={serviceFormData.primaryDeity}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, primaryDeity: e.target.value })}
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
                    value={serviceFormData.regularPriceInr}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, regularPriceInr: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Discounted Price (₹) <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    required
                    value={serviceFormData.discountedPriceInr}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, discountedPriceInr: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    step="15"
                    className="form-input"
                    required
                    value={serviceFormData.durationMinutes}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, durationMinutes: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Cover Image & Presets */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Cover Image URL
                </label>
                <input
                  type="text"
                  className="form-input"
                  style={{ marginBottom: "0.35rem" }}
                  placeholder="/images/puja-rudrabhishek.svg or https://..."
                  value={serviceFormData.coverImageUrl}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, coverImageUrl: e.target.value })}
                />
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>Quick Presets:</span>
                  {PUJA_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setServiceFormData({ ...serviceFormData, coverImageUrl: preset.url })}
                      style={{
                        padding: "0.2rem 0.45rem",
                        fontSize: "0.72rem",
                        borderRadius: "4px",
                        border: "1px solid var(--border)",
                        background: serviceFormData.coverImageUrl === preset.url ? "var(--ivory)" : "#FFFFFF",
                        cursor: "pointer"
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Temple Sanctum
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={serviceFormData.templeName}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, templeName: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    City
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={serviceFormData.city}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, city: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    State
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={serviceFormData.state}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, state: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Key Benefits (comma separated)
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Peace of mind, Removes Graha dosha, Prosperity"
                  value={serviceFormData.benefits}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, benefits: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Assigned Pandit / Purohit
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={serviceFormData.panditAssigned}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, panditAssigned: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Short Ritual Description
                </label>
                <textarea
                  className="form-input"
                  rows={2}
                  value={serviceFormData.shortDescription}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, shortDescription: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", gap: "0.6rem", borderTop: "1px solid var(--border)", paddingTop: "1rem", marginTop: "0.5rem" }}>
                <button type="submit" className="btn btn-purple btn-sm" style={{ flex: 1, padding: "0.6rem" }}>
                  <Check size={16} /> {editingService ? "Save Puja Changes" : "Publish Puja Service"}
                </button>
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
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

      {/* MODAL 2: RECORD MANUAL DEVOTEE BOOKING */}
      {bookingModalOpen && (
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
              maxWidth: "36rem",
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
                  📋 Record Devotee Puja Booking
                </h3>
                <span style={{ fontSize: "0.78rem", color: "var(--ink-subtle)" }}>
                  Manual booking will assign purohit and generate booking reference #.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "0.3rem" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBooking} style={{ display: "grid", gap: "0.85rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Devotee Full Name <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Tarun Dhiman"
                    value={bookingFormData.devoteeName}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, devoteeName: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Mobile Phone <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="tel"
                    className="form-input"
                    required
                    placeholder="+91 9988776655"
                    value={bookingFormData.phone}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                  Selected Puja Service <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <select
                  className="form-select"
                  value={bookingFormData.pujaServiceName}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, pujaServiceName: e.target.value })}
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} (₹{((s.discountedPricePaise || s.regularPricePaise || 0) / 100).toFixed(0)})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Scheduled Date <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    required
                    value={bookingFormData.scheduledDate}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, scheduledDate: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Time Slot
                  </label>
                  <select
                    className="form-select"
                    value={bookingFormData.timeSlot}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, timeSlot: e.target.value })}
                  >
                    <option value="08:00 AM - 09:30 AM">08:00 AM - 09:30 AM</option>
                    <option value="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM</option>
                    <option value="02:30 PM - 04:00 PM">02:30 PM - 04:00 PM</option>
                    <option value="06:00 PM - 07:30 PM">06:00 PM - 07:30 PM</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Gotra
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Kashyap"
                    value={bookingFormData.gotra}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, gotra: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Rashi (Zodiac)
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Mesh"
                    value={bookingFormData.rashi}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, rashi: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Nakshatra
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Ashwini"
                    value={bookingFormData.nakshatra}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, nakshatra: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Mode
                  </label>
                  <select
                    className="form-select"
                    value={bookingFormData.mode}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, mode: e.target.value as any })}
                  >
                    <option value="ONLINE_LIVE">Online Live Video</option>
                    <option value="TEMPLE_VISIT">Temple Visit</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Assigned Pandit
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={bookingFormData.panditAssigned}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, panditAssigned: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                    Amount (₹)
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={bookingFormData.amountInr}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, amountInr: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.6rem", borderTop: "1px solid var(--border)", paddingTop: "1rem", marginTop: "0.5rem" }}>
                <button type="submit" className="btn btn-purple btn-sm" style={{ flex: 1, padding: "0.6rem" }}>
                  <Check size={16} /> Confirm Devotee Booking
                </button>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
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
