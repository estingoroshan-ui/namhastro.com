"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Gift,
  HelpCircle,
  Home,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  User,
  Wallet,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { useAuth } from "@/context/AuthContext";
import { getApiBase } from "@/lib/apiConfig";

const API_BASE = getApiBase();

const CUSTOMER_TABS = [
  { id: "overview", label: "Overview", icon: User },
  { id: "birth", label: "Birth Profiles", icon: Sparkles },
  { id: "consultations", label: "Recent Consultations", icon: MessageCircle },
  { id: "appointments", label: "Appointments", icon: Calendar },
  { id: "pujas", label: "Puja Bookings", icon: Flame },
  { id: "orders", label: "Store Orders", icon: ShoppingBag },
  { id: "support", label: "Customer Support", icon: HelpCircle },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

export default function CustomerDashboardPage() {
  const { user, token, openLoginModal, logout, updateProfile, refreshUser, verifyOtp } = useAuth();
  const [activeTab, setActiveTab] = useState<(typeof CUSTOMER_TABS)[number]["id"]>("overview");

  // Birth profiles state
  const [birthProfiles, setBirthProfiles] = useState<any[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [showAddProfileModal, setShowAddProfileModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<{
    id: string;
    relation: string;
    fullName: string;
    gender: string;
    dateOfBirth: string;
    timeOfBirth: string;
    isBirthTimeUnknown: boolean;
    birthPlace: string;
    isDefault: boolean;
  } | null>(null);

  const [newProfile, setNewProfile] = useState({
    relation: "SELF",
    fullName: "",
    gender: "Male",
    dateOfBirth: "",
    timeOfBirth: "",
    isBirthTimeUnknown: false,
    birthPlace: "",
    isDefault: false,
  });

  // Support tickets state
  const [tickets, setTickets] = useState<any[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

  // Store orders state
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [storeReviewsMap, setStoreReviewsMap] = useState<Record<string, any>>({});
  const [reviewModalTarget, setReviewModalTarget] = useState<{ order: any; item: any } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  // Puja bookings state
  const [pujaBookings, setPujaBookings] = useState<any[]>([]);
  const [loadingPujas, setLoadingPujas] = useState(false);
  const [newTicket, setNewTicket] = useState({
    category: "CONSULTATION",
    subject: "",
    description: "",
    priority: "NORMAL",
  });

  // Appointments state
  const [appointments, setAppointments] = useState<any[]>([]);

  // Profile edit state
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editLang, setEditLang] = useState("en");
  const [editDob, setEditDob] = useState("");
  const [editTob, setEditTob] = useState("");
  const [editPlace, setEditPlace] = useState("");
  const [editGender, setEditGender] = useState("Male");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam && CUSTOMER_TABS.some((t) => t.id === tabParam)) {
        setActiveTab(tabParam as any);
      }

      const bookedAstro = params.get("booked");
      const bookedSlot = params.get("slot");
      const bookedSlug = params.get("slug") || "acharya-raghavendra-sharma";

      const savedApts = localStorage.getItem("namh_appointments");
      let aptList = savedApts ? JSON.parse(savedApts) : [];

      if (bookedAstro && bookedSlot) {
        const newApt = {
          id: "apt_" + Date.now(),
          bookingNumber: "NA-APT-" + Math.floor(1000 + Math.random() * 9000),
          astrologerName: bookedAstro,
          astrologerSlug: bookedSlug,
          slot: bookedSlot,
          date: "Today, " + new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          mode: "HD Video & Audio Call",
          status: "CONFIRMED",
          durationMinutes: 30,
          ratePerMinInr: 35,
          createdAt: new Date().toISOString(),
        };
        if (!aptList.some((a: any) => a.astrologerName === bookedAstro && a.slot === bookedSlot)) {
          aptList = [newApt, ...aptList];
          localStorage.setItem("namh_appointments", JSON.stringify(aptList));
        }
      }

      if (aptList.length === 0) {
        const defaultApts = [
          {
            id: "apt_init_1",
            bookingNumber: "NA-APT-20261128-4821",
            astrologerName: "Acharya Raghavendra Sharma",
            astrologerSlug: "acharya-raghavendra-sharma",
            slot: "04:30 PM",
            date: "Today, " + new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
            mode: "HD Video & Audio Call",
            status: "CONFIRMED",
            durationMinutes: 30,
            ratePerMinInr: 35,
            createdAt: new Date().toISOString(),
          },
        ];
        aptList = defaultApts;
        localStorage.setItem("namh_appointments", JSON.stringify(defaultApts));
      }
      setAppointments(aptList);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const isPlaceholderName = !user.fullName || /^Devotee(\s+\w+)?$/i.test(user.fullName) || user.fullName === "Customer";
      setEditName(isPlaceholderName ? "" : user.fullName);

      const isPlaceholderEmail = !user.email || user.email.includes("@namhastro.com");
      setEditEmail(isPlaceholderEmail ? "" : (user.email || ""));

      setEditLang(user.preferredLanguage || "hi");
      setEditDob((user.profile?.dateOfBirth && user.profile.dateOfBirth !== "1995-05-15") ? user.profile.dateOfBirth : "");
      setEditTob(user.profile?.timeOfBirth || "");
      setEditPlace(user.profile?.birthPlace || "");
      setEditGender(user.profile?.gender || "Male");
      fetchBirthProfiles();
      fetchTickets();
    }
  }, [user, token]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam && CUSTOMER_TABS.some((t) => t.id === tabParam)) {
        setActiveTab(tabParam as (typeof CUSTOMER_TABS)[number]["id"]);
      }
    }
  }, []);

  useEffect(() => {
    const loadPujaBookings = async () => {
      try {
        setLoadingPujas(true);
        const stored = typeof window !== "undefined" ? localStorage.getItem("namh_puja_bookings") : null;
        let localList = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(localList)) localList = [];

        try {
          const res = await fetch(`${API_BASE}/api/v1/puja/bookings`);
          if (res.ok) {
            const data = await res.json();
            const serverPujas = Array.isArray(data.bookings)
              ? data.bookings
              : Array.isArray(data.data)
                ? data.data
                : [];
            if (serverPujas.length > 0) {
              const combined = [...localList];
              serverPujas.forEach((item: any) => {
                if (!combined.some((c: any) => c.bookingNumber === item.bookingNumber)) {
                  combined.push(item);
                }
              });
              setPujaBookings(combined);
              localStorage.setItem("namh_puja_bookings", JSON.stringify(combined));
              return;
            }
          }
        } catch {}

        setPujaBookings(localList);
      } catch {
        // Fallback
      } finally {
        setLoadingPujas(false);
      }
    };

    loadPujaBookings();
  }, [activeTab]);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoadingOrders(true);
        const stored = typeof window !== "undefined" ? localStorage.getItem("namh_user_orders") : null;
        let localList = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(localList)) localList = [];

        try {
          const res = await fetch(`${API_BASE}/api/v1/store/orders`);
          if (res.ok) {
            const data = await res.json();
            const serverOrders = data.items || (data.data?.items ? data.data.items : (Array.isArray(data.data) ? data.data : []));
            if (serverOrders && serverOrders.length > 0) {
              const combined = [...localList];
              serverOrders.forEach((item: any) => {
                if (!combined.some((c: any) => c.orderNumber === item.orderNumber)) {
                  combined.push(item);
                }
              });
              setUserOrders(combined);
              localStorage.setItem("namh_user_orders", JSON.stringify(combined));
              return;
            }
          }
        } catch {}

        setUserOrders(localList);
      } catch {
        // Fallback
      } finally {
        setLoadingOrders(false);
      }
    };

    const loadStoreReviews = async () => {
      const nextMap: Record<string, any> = {};
      try {
        const localRaw = typeof window !== "undefined" ? localStorage.getItem("namh_store_reviews") : null;
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (Array.isArray(parsed)) {
            parsed.forEach((r: any) => {
              const prodKey = String(r.productId || "");
              const ordKey = r.orderNumber ? `${r.orderNumber}_${prodKey}` : prodKey;
              if (prodKey) {
                nextMap[ordKey] = r;
                if (!nextMap[prodKey]) nextMap[prodKey] = r;
              }
            });
          }
        }
      } catch {}

      try {
        const res = await fetch(`${API_BASE}/api/v1/store/reviews`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data.data) ? data.data : [];
          list.forEach((r: any) => {
            const matchesCurrentUser =
              (user?.id && String(r.userId) === String(user.id)) ||
              (user?.fullName && r.reviewerName && String(r.reviewerName).toLowerCase() === String(user.fullName).toLowerCase());
            if (matchesCurrentUser || r.orderNumber) {
              const prodKey = String(r.productId || "");
              const ordKey = r.orderNumber ? `${r.orderNumber}_${prodKey}` : prodKey;
              if (prodKey && matchesCurrentUser) {
                nextMap[ordKey] = r;
                if (!nextMap[prodKey]) nextMap[prodKey] = r;
              }
            }
          });
        }
      } catch {}

      setStoreReviewsMap(nextMap);
    };

    loadOrders();
    loadStoreReviews();
  }, [activeTab, user?.id, user?.fullName]);

  const getItemReview = (orderNumber: string, item: any) => {
    const pid = String(item?.productId || item?.id || item?.name || "");
    return storeReviewsMap[`${orderNumber}_${pid}`] || storeReviewsMap[pid] || null;
  };

  const openRateReviewModal = (order: any, item: any) => {
    const existing = getItemReview(order.orderNumber, item);
    setReviewModalTarget({ order, item });
    setReviewRating(existing?.rating || 5);
    setReviewHover(0);
    setReviewTitle(existing?.title || "");
    setReviewText(existing?.reviewText || "");
    setReviewFeedback(null);
  };

  const handleSubmitOrderReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModalTarget) return;
    const { order, item } = reviewModalTarget;
    const productId = String(item.productId || item.id || item.name);
    const reviewerName =
      user?.fullName && !/^Devotee/i.test(user.fullName)
        ? user.fullName
        : order.shippingAddress?.fullName || "Verified Devotee";

    setReviewSubmitting(true);
    setReviewFeedback(null);

    const payload = {
      productId,
      productName: item.name,
      orderId: order.id,
      orderNumber: order.orderNumber,
      userId: user?.id || "usr_namh_demo",
      reviewerName,
      rating: reviewRating,
      title: reviewTitle.trim(),
      reviewText: reviewText.trim(),
    };

    let savedRecord: any = {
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
        if (data.data) savedRecord = data.data;
      }
    } catch {}

    // Persist locally as well so it works offline & updates UI immediately
    try {
      const existingRaw = localStorage.getItem("namh_store_reviews");
      const list = existingRaw ? JSON.parse(existingRaw) : [];
      const filtered = Array.isArray(list)
        ? list.filter(
            (r: any) =>
              !(String(r.productId) === productId && (!r.orderNumber || r.orderNumber === order.orderNumber))
          )
        : [];
      filtered.unshift(savedRecord);
      localStorage.setItem("namh_store_reviews", JSON.stringify(filtered));
    } catch {}

    setStoreReviewsMap((prev) => ({
      ...prev,
      [`${order.orderNumber}_${productId}`]: savedRecord,
      [productId]: savedRecord,
    }));

    setReviewSubmitting(false);
    setReviewFeedback("Thank you! Your rating & review have been saved.");
    setTimeout(() => {
      setReviewModalTarget(null);
      setReviewFeedback(null);
    }, 900);
  };

  const fetchBirthProfiles = async () => {
    setLoadingProfiles(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/customer/birth-profiles`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.profiles && data.profiles.length > 0) {
          setBirthProfiles(data.profiles);
          localStorage.setItem("namh_birth_profiles", JSON.stringify(data.profiles));
          setLoadingProfiles(false);
          return;
        }
      }
    } catch {
      // Fallback
    }

    const saved = localStorage.getItem("namh_birth_profiles");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const synced = parsed.map((p) => {
            if ((p.relation === "SELF" || p.isDefault) && user?.profile?.dateOfBirth) {
              return {
                ...p,
                fullName: user.fullName || p.fullName,
                dateOfBirth: user.profile.dateOfBirth || p.dateOfBirth,
                timeOfBirth: user.profile.timeOfBirth || p.timeOfBirth,
                birthPlace: user.profile.birthPlace || p.birthPlace,
                gender: user.profile.gender || p.gender,
              };
            }
            return p;
          });
          setBirthProfiles(synced);
          setLoadingProfiles(false);
          return;
        }
      } catch { }
    }

    const userDisplayName = (user?.fullName && !/^Devotee/i.test(user.fullName) && user.fullName !== "Customer") ? user.fullName : "";
    const defaultProfiles = [
      {
        id: "bp_self",
        relation: "SELF",
        fullName: userDisplayName || "Primary Profile",
        gender: user?.profile?.gender || "Male",
        dateOfBirth: (user?.profile?.dateOfBirth && user.profile.dateOfBirth !== "1995-05-15") ? user.profile.dateOfBirth : "",
        timeOfBirth: user?.profile?.timeOfBirth || "",
        birthPlace: user?.profile?.birthPlace || "",
        isDefault: true,
      },
    ];
    setBirthProfiles(defaultProfiles);
    localStorage.setItem("namh_birth_profiles", JSON.stringify(defaultProfiles));
    setLoadingProfiles(false);
  };

  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/customer/support/tickets`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.tickets && data.tickets.length > 0) {
          setTickets(data.tickets);
          localStorage.setItem("namh_support_tickets", JSON.stringify(data.tickets));
          setLoadingTickets(false);
          return;
        }
      }
    } catch {
      // Fallback
    }

    const saved = localStorage.getItem("namh_support_tickets");
    if (saved) {
      try {
        setTickets(JSON.parse(saved));
      } catch { }
    } else {
      const defaultTickets = [
        {
          id: "tkt_101",
          ticketNumber: "TKT-101",
          category: "CONSULTATION",
          subject: "Audio call connection query with Pandit Ji",
          description: "Had a query regarding session transcript and remedies PDF.",
          priority: "NORMAL",
          status: "RESOLVED",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ];
      setTickets(defaultTickets);
      localStorage.setItem("namh_support_tickets", JSON.stringify(defaultTickets));
    }
    setLoadingTickets(false);
  };

  const handleCreateBirthProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const createdProfile = {
      id: "bp_" + Date.now(),
      ...newProfile,
      createdAt: new Date().toISOString(),
    };
    try {
      if (token) {
        await fetch(`${API_BASE}/api/v1/customer/birth-profiles`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newProfile),
        }).catch(() => null);
      }
    } catch { }

    const updated = [createdProfile, ...birthProfiles];
    setBirthProfiles(updated);
    localStorage.setItem("namh_birth_profiles", JSON.stringify(updated));
    setShowAddProfileModal(false);
    setNewProfile({
      relation: "SELF",
      fullName: "",
      gender: "Male",
      dateOfBirth: "",
      timeOfBirth: "",
      isBirthTimeUnknown: false,
      birthPlace: "",
      isDefault: false,
    });
  };

  const handleDeleteBirthProfile = async (id: string) => {
    if (!confirm("Delete this birth profile?")) return;
    try {
      if (token) {
        await fetch(`${API_BASE}/api/v1/customer/birth-profiles/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null);
      }
    } catch { }
    const updated = birthProfiles.filter((p) => p.id !== id);
    setBirthProfiles(updated);
    localStorage.setItem("namh_birth_profiles", JSON.stringify(updated));
  };

  const handleSetDefaultProfile = async (id: string) => {
    try {
      if (token) {
        await fetch(`${API_BASE}/api/v1/customer/birth-profiles/${id}/default`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null);
      }
    } catch { }
    const updated = birthProfiles.map((p) => ({ ...p, isDefault: p.id === id }));
    setBirthProfiles(updated);
    localStorage.setItem("namh_birth_profiles", JSON.stringify(updated));
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const createdTicket = {
      id: "tkt_" + Date.now(),
      ticketNumber: "TKT-" + Math.floor(100 + Math.random() * 900),
      ...newTicket,
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };
    try {
      if (token) {
        await fetch(`${API_BASE}/api/v1/customer/support/tickets`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newTicket),
        }).catch(() => null);
      }
    } catch { }

    const updated = [createdTicket, ...tickets];
    setTickets(updated);
    localStorage.setItem("namh_support_tickets", JSON.stringify(updated));
    setShowNewTicketModal(false);
    setNewTicket({
      category: "CONSULTATION",
      subject: "",
      description: "",
      priority: "NORMAL",
    });
  };

  const handleUpdateBirthProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;

    const updated = birthProfiles.map((p) =>
      p.id === editingProfile.id ? { ...p, ...editingProfile } : p
    );
    setBirthProfiles(updated);
    localStorage.setItem("namh_birth_profiles", JSON.stringify(updated));

    if (editingProfile.relation === "SELF" || editingProfile.isDefault) {
      setEditName(editingProfile.fullName);
      setEditDob(editingProfile.dateOfBirth);
      setEditTob(editingProfile.timeOfBirth);
      setEditPlace(editingProfile.birthPlace);
      setEditGender(editingProfile.gender);

      await updateProfile({
        fullName: editingProfile.fullName,
        dateOfBirth: editingProfile.dateOfBirth,
        timeOfBirth: editingProfile.timeOfBirth,
        birthPlace: editingProfile.birthPlace,
        gender: editingProfile.gender,
      });
    }

    try {
      if (token) {
        await fetch(`${API_BASE}/api/v1/customer/birth-profiles/${editingProfile.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(editingProfile),
        }).catch(() => null);
      }
    } catch { }

    setShowEditProfileModal(false);
    setEditingProfile(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);

    if (!editName.trim()) {
      setProfileMsg("Full Name is required.");
      return;
    }
    if (!editEmail.trim()) {
      setProfileMsg("Email Address is required.");
      return;
    }
    if (!editDob) {
      setProfileMsg("Date of Birth (DOB) is required.");
      return;
    }
    if (!editTob) {
      setProfileMsg("Time of Birth is required.");
      return;
    }
    if (!editPlace.trim()) {
      setProfileMsg("Birth Place (City, State) is required.");
      return;
    }

    const res = await updateProfile({
      fullName: editName,
      email: editEmail,
      preferredLanguage: editLang,
      dateOfBirth: editDob,
      timeOfBirth: editTob,
      birthPlace: editPlace,
      gender: editGender,
    });

    const updated = birthProfiles.map((p) => {
      if (p.relation === "SELF" || p.isDefault) {
        return {
          ...p,
          fullName: editName,
          dateOfBirth: editDob,
          timeOfBirth: editTob,
          birthPlace: editPlace,
          gender: editGender,
        };
      }
      return p;
    });
    setBirthProfiles(updated);
    localStorage.setItem("namh_birth_profiles", JSON.stringify(updated));

    if (res.success) {
      setProfileMsg("Profile & Birth details saved successfully.");
    } else {
      setProfileMsg(res.error || "Failed to update profile.");
    }
  };

  return (
    <>
      <SiteHeader />
      <div className="container" style={{ paddingTop: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <Link
          href="/"
          className="btn btn-outline btn-sm"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", textDecoration: "none", fontSize: "0.82rem" }}
          title="Return to NAMH ASTRO Customer Home"
        >
          <Home size={14} /> ← Back to Home
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem" }}>
          <span style={{ color: "var(--ink-muted)" }}>Devotee Dashboard · Switch:</span>
          <Link href="/admin" className="btn btn-sm btn-purple" style={{ textDecoration: "none", fontSize: "0.76rem", padding: "0.2rem 0.55rem" }}>
            Super Admin
          </Link>
          <Link href="/partner" className="btn btn-sm btn-gold" style={{ textDecoration: "none", fontSize: "0.76rem", padding: "0.2rem 0.55rem" }}>
            Astrologer Portal
          </Link>
        </div>
      </div>
      <main className="container dash-shell">
        {/* Desktop Sidebar / Mobile Menu Strip */}
        <aside className="dash-sidebar" aria-label="Customer Account Navigation">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              paddingBlockEnd: "1rem",
              marginBlockEnd: "0.75rem",
              borderBlockEnd: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                inlineSize: "3rem",
                blockSize: "3rem",
                borderRadius: "9999px",
                background: "var(--royal-purple)",
                color: "#F2C96B",
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
                fontSize: "1.1rem",
              }}
            >
              {user && user.fullName ? user.fullName.slice(0, 2).toUpperCase() : (user?.phone ? user.phone.slice(-2) : "NA")}
            </div>
            <div>
              <strong style={{ display: "block", fontSize: "0.94rem" }}>
                {user && user.fullName ? user.fullName : (user?.phone || "My Account")}
              </strong>
              <span style={{ fontSize: "0.75rem", color: "var(--ink-subtle)" }}>
                {user ? user.phone || user.email || "Verified Member" : "OTP Verification · Step 3"}
              </span>
            </div>
          </div>

          <nav style={{ display: "grid", gap: "0.25rem" }}>
            {CUSTOMER_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    padding: "0.6rem 0.75rem",
                    borderRadius: "var(--radius-sm)",
                    border: 0,
                    backgroundColor: active ? "var(--champagne-gold-soft)" : "transparent",
                    color: active ? "var(--royal-purple)" : "var(--ink-muted)",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    textAlign: "start",
                  }}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            <Link
              href="/account/wallet"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "0.6rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                color: "var(--royal-purple)",
                fontWeight: 700,
                fontSize: "0.85rem",
              }}
            >
              <Wallet size={16} /> My Wallet &amp; Ledger
            </Link>

            {user && (
              <button
                type="button"
                onClick={logout}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  padding: "0.6rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  border: 0,
                  backgroundColor: "transparent",
                  color: "#DC2626",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                  textAlign: "start",
                  marginTop: "0.5rem",
                }}
              >
                <LogOut size={16} /> Logout
              </button>
            )}
          </nav>
        </aside>

        {/* Dashboard Main Content Pane */}
        <section className="dash-main" aria-label="Dashboard Details">
          {!user ? (
            /* Unauthenticated Prompt */
            <div
              className="surface-card"
              style={{
                textAlign: "center",
                padding: "3rem 1.5rem",
                display: "grid",
                placeItems: "center",
                gap: "1rem",
              }}
            >
              <div
                style={{
                  inlineSize: "4rem",
                  blockSize: "4rem",
                  borderRadius: "9999px",
                  backgroundColor: "var(--champagne-gold-soft)",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--royal-purple)",
                }}
              >
                <User size={32} />
              </div>
              <div>
                <h2 className="serif-heading" style={{ fontSize: "1.6rem", color: "var(--royal-purple)" }}>
                  Sign in to NAMH ASTRO
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.88rem", maxWidth: "26rem", margin: "0.4rem auto 0" }}>
                  Access your family birth profiles, saved Vedic Janam Kundli charts, active appointments, and consultation wallet.
                </p>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
                <button type="button" onClick={openLoginModal} className="btn btn-purple" style={{ padding: "0.75rem 2rem" }}>
                  Login with Mobile OTP <Sparkles size={16} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await verifyOtp("9988776655", "123456");
                  }}
                  className="btn btn-gold"
                  style={{ padding: "0.75rem 1.5rem" }}
                  title="Test dashboard immediately with pre-loaded demo wallet and birth profile"
                >
                  ⚡ 1-Click Instant Demo Login
                </button>
              </div>
            </div>
          ) : (
            /* Authenticated Modules */
            <>
              {/* DOB Alert & Quick Edit Banner */}
              {(!user.profile?.dateOfBirth || user.profile.dateOfBirth === "1995-05-15") && (
                <div
                  style={{
                    backgroundColor: "rgba(212, 168, 79, 0.12)",
                    border: "1px solid var(--champagne-gold)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.85rem 1.15rem",
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <Sparkles size={20} color="#D4A84F" />
                    <div>
                      <strong style={{ fontSize: "0.88rem", color: "var(--royal-purple)", display: "block" }}>
                        Complete Your Vedic Birth Profile
                      </strong>
                      <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                        Accurate Date of Birth and Time are essential for exact Janam Kundli chart and horoscope predictions.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const selfPrf = birthProfiles.find((p) => p.relation === "SELF") || birthProfiles[0];
                      if (selfPrf) {
                        setEditingProfile({
                          id: selfPrf.id,
                          relation: selfPrf.relation || "SELF",
                          fullName: selfPrf.fullName || user?.fullName || "",
                          gender: selfPrf.gender || "Male",
                          dateOfBirth: selfPrf.dateOfBirth || "",
                          timeOfBirth: selfPrf.timeOfBirth || "",
                          isBirthTimeUnknown: !!selfPrf.isBirthTimeUnknown,
                          birthPlace: selfPrf.birthPlace || "",
                          isDefault: !!selfPrf.isDefault,
                        });
                        setShowEditProfileModal(true);
                      } else {
                        setShowAddProfileModal(true);
                      }
                    }}
                    className="btn btn-gold btn-sm"
                    style={{ fontSize: "0.78rem", padding: "0.4rem 0.85rem", fontWeight: 700 }}
                  >
                    ✏️ Update My Birth Details
                  </button>
                </div>
              )}

              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div style={{ display: "grid", gap: "1.25rem" }}>
                  <div
                    className="surface-card"
                    style={{
                      background: "linear-gradient(135deg, #FFFBF3 0%, #FFF3DE 100%)",
                      borderColor: "var(--border-gold)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "1rem",
                    }}
                  >
                    <div>
                      <span className="section-eyebrow">Namaste &amp; Welcome</span>
                      <h2 className="serif-heading" style={{ fontSize: "1.5rem", color: "var(--royal-purple)" }}>
                        {user.fullName || (user.phone ? `Devotee (${user.phone})` : "Devotee")}
                      </h2>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>
                        Phone: <strong>{user.phone || "Not set"}</strong> · Language:{" "}
                        <strong>{user.preferredLanguage === "hi" ? "हिंदी" : "English"}</strong>
                      </p>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid var(--border-gold)",
                          padding: "0.6rem 1rem",
                          borderRadius: "var(--radius-sm)",
                          textAlign: "center",
                        }}
                      >
                        <span style={{ display: "block", fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                          Total Wallet
                        </span>
                        <strong style={{ fontSize: "1.25rem", color: "var(--royal-purple)" }}>
                          ₹{user.wallet ? user.wallet.totalBalanceInr.toFixed(2) : "1.00"}
                        </strong>
                      </div>
                      <Link href="/account/wallet" className="btn btn-gold btn-sm">
                        Recharge
                      </Link>
                    </div>
                  </div>

                  {/* Quick Stat Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))", gap: "0.75rem" }}>
                    <div className="surface-card" style={{ padding: "1rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--ink-subtle)", display: "block" }}>
                        Saved Birth Profiles
                      </span>
                      <strong style={{ fontSize: "1.4rem", color: "var(--ink)" }}>{birthProfiles.length}</strong>
                      <span style={{ display: "block", fontSize: "0.72rem", color: "var(--online)", marginTop: "0.25rem" }}>
                        ✓ Ready for Kundli Matching
                      </span>
                    </div>

                    <div className="surface-card" style={{ padding: "1rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--ink-subtle)", display: "block" }}>
                        Active Support Tickets
                      </span>
                      <strong style={{ fontSize: "1.4rem", color: "var(--ink)" }}>{tickets.length}</strong>
                      <span style={{ display: "block", fontSize: "0.72rem", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
                        Direct assistance with Pandits
                      </span>
                    </div>

                    <div className="surface-card" style={{ padding: "1rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--ink-subtle)", display: "block" }}>
                        First Consultation Rate
                      </span>
                      <strong style={{ fontSize: "1.4rem", color: "#B87314" }}>₹1 / min</strong>
                      <span style={{ display: "block", fontSize: "0.72rem", color: "var(--online)", marginTop: "0.25rem" }}>
                        Introductory member credit
                      </span>
                    </div>
                  </div>

                  {/* Profile Edit Form */}
                  <div className="surface-card">
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--royal-purple)", marginBottom: "0.85rem" }}>
                      Account Details
                    </h3>
                    {profileMsg && (
                      <div
                        style={{
                          backgroundColor: "#ECFDF5",
                          border: "1px solid #10B981",
                          color: "#065F46",
                          padding: "0.5rem 0.75rem",
                          borderRadius: "var(--radius-sm)",
                          fontSize: "0.8rem",
                          marginBottom: "0.85rem",
                        }}
                      >
                        {profileMsg}
                      </div>
                    )}
                    <form onSubmit={handleSaveProfile} style={{ display: "grid", gap: "0.85rem" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))", gap: "0.75rem" }}>
                        <div>
                          <label
                            htmlFor="profile-name-input"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Full Name <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <input
                            id="profile-name-input"
                            type="text"
                            className="form-input"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Enter Your Full Name"
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="profile-email-input"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Email Address <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <input
                            id="profile-email-input"
                            type="email"
                            className="form-input"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            placeholder="Enter Your Email Address"
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="profile-lang-select"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Preferred Language <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <select
                            id="profile-lang-select"
                            className="form-select"
                            value={editLang}
                            onChange={(e) => setEditLang(e.target.value)}
                            required
                          >
                            <option value="hi">हिंदी (Hindi)</option>
                            <option value="en">English</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="profile-gender-select"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Gender <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <select
                            id="profile-gender-select"
                            className="form-select"
                            value={editGender}
                            onChange={(e) => setEditGender(e.target.value)}
                            required
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="profile-dob-input"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Date of Birth (DOB) <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <input
                            id="profile-dob-input"
                            type="date"
                            className="form-input"
                            value={editDob}
                            onChange={(e) => setEditDob(e.target.value)}
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="profile-tob-input"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Time of Birth <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <input
                            id="profile-tob-input"
                            type="time"
                            className="form-input"
                            value={editTob}
                            onChange={(e) => setEditTob(e.target.value)}
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="profile-place-input"
                            style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                          >
                            Birth Place (City, State) <span style={{ color: "#DC2626" }}>*</span>
                          </label>
                          <input
                            id="profile-place-input"
                            type="text"
                            className="form-input"
                            value={editPlace}
                            onChange={(e) => setEditPlace(e.target.value)}
                            placeholder="e.g. Haridwar, Uttarakhand"
                            required
                          />
                        </div>
                      </div>

                      <button type="submit" className="btn btn-purple btn-sm" style={{ justifySelf: "start" }}>
                        Save Changes
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 2: BIRTH PROFILES */}
              {activeTab === "birth" && (
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <h2 className="serif-heading" style={{ fontSize: "1.4rem", color: "var(--royal-purple)" }}>
                        Family Birth Profiles
                      </h2>
                      <p style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                        Store accurate birth date, time, and coordinates for instant chart generation during consultations.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddProfileModal(true)}
                      className="btn btn-gold btn-sm"
                    >
                      <Plus size={15} /> Add New Profile
                    </button>
                  </div>

                  {loadingProfiles ? (
                    <div style={{ textAlign: "center", padding: "2rem" }}>
                      <RefreshCw size={24} className="spin" />
                    </div>
                  ) : birthProfiles.length === 0 ? (
                    <div className="surface-card" style={{ textAlign: "center", padding: "2.5rem 1rem" }}>
                      <Sparkles size={32} color="#D4A84F" style={{ margin: "0 auto 0.5rem" }} />
                      <h3 style={{ fontSize: "1.1rem", color: "var(--royal-purple)" }}>No Birth Profiles Saved</h3>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", margin: "0.25rem auto 1rem", maxWidth: "22rem" }}>
                        Add your birth details or family member charts to consult astrologers without typing birth data repeatedly.
                      </p>
                      <button type="button" onClick={() => setShowAddProfileModal(true)} className="btn btn-purple btn-sm">
                        <Plus size={14} /> Add First Profile
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      {birthProfiles.map((p) => (
                        <div
                          key={p.id}
                          className="surface-card"
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "0.75rem",
                            borderLeft: p.isDefault ? "4px solid var(--champagne-gold)" : undefined,
                          }}
                        >
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.25rem" }}>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  backgroundColor: "var(--royal-purple)",
                                  color: "#FFFFFF",
                                  padding: "0.15rem 0.5rem",
                                  borderRadius: "9999px",
                                }}
                              >
                                {p.relation}
                              </span>
                              <strong style={{ fontSize: "0.96rem", color: "var(--ink)" }}>{p.fullName}</strong>
                              {p.isDefault && (
                                <span style={{ fontSize: "0.7rem", color: "#B87314", fontWeight: 700 }}>
                                  ★ Primary
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                <Calendar size={13} /> {p.dateOfBirth ? (isNaN(new Date(p.dateOfBirth).getTime()) ? p.dateOfBirth : new Date(p.dateOfBirth).toLocaleDateString()) : "DOB Not Set"}
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                <Clock size={13} /> {p.isBirthTimeUnknown ? "Time Unknown" : p.timeOfBirth || "Time Not Set"}
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                <MapPin size={13} /> {p.birthPlace || "Place Not Set"}
                              </span>
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.35rem" }}>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProfile({
                                  id: p.id,
                                  relation: p.relation || "SELF",
                                  fullName: p.fullName || user?.fullName || "",
                                  gender: p.gender || "Male",
                                  dateOfBirth: p.dateOfBirth || "",
                                  timeOfBirth: p.timeOfBirth || "",
                                  isBirthTimeUnknown: !!p.isBirthTimeUnknown,
                                  birthPlace: p.birthPlace || "",
                                  isDefault: !!p.isDefault,
                                });
                                setShowEditProfileModal(true);
                              }}
                              className="btn btn-outline btn-sm"
                              style={{
                                fontSize: "0.76rem",
                                padding: "0.35rem 0.65rem",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                                borderColor: "var(--champagne-gold)",
                                color: "var(--royal-purple)",
                                fontWeight: 600,
                              }}
                            >
                              ✏️ Edit Details
                            </button>
                            {!p.isDefault && (
                              <button
                                type="button"
                                onClick={() => handleSetDefaultProfile(p.id)}
                                className="btn btn-outline btn-sm"
                                style={{ fontSize: "0.75rem", padding: "0.35rem 0.65rem" }}
                              >
                                Make Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteBirthProfile(p.id)}
                              aria-label="Delete Profile"
                              style={{
                                border: "1px solid var(--border)",
                                backgroundColor: "transparent",
                                borderRadius: "var(--radius-sm)",
                                padding: "0.35rem 0.6rem",
                                cursor: "pointer",
                                color: "#DC2626",
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Edit Profile Modal */}
                  {showEditProfileModal && editingProfile && (
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="Edit Birth Profile"
                      style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 1050,
                        backgroundColor: "rgba(36, 11, 50, 0.75)",
                        display: "grid",
                        placeItems: "center",
                        padding: "1rem",
                      }}
                    >
                      <div
                        style={{
                          inlineSize: "100%",
                          maxInlineSize: "28rem",
                          backgroundColor: "#FFFFFF",
                          borderRadius: "1rem",
                          padding: "1.5rem",
                          maxHeight: "90vh",
                          overflowY: "auto",
                        }}
                      >
                        <h3 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", marginBottom: "0.85rem" }}>
                          Edit Birth Profile ({editingProfile.relation})
                        </h3>
                        <form onSubmit={handleUpdateBirthProfile} style={{ display: "grid", gap: "0.85rem" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                            <div>
                              <label
                                htmlFor="edit-profile-relation"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Relation
                              </label>
                              <select
                                id="edit-profile-relation"
                                className="form-select"
                                value={editingProfile.relation}
                                onChange={(e) => setEditingProfile({ ...editingProfile, relation: e.target.value })}
                              >
                                <option value="SELF">Self</option>
                                <option value="SPOUSE">Spouse</option>
                                <option value="SON">Son</option>
                                <option value="DAUGHTER">Daughter</option>
                                <option value="FATHER">Father</option>
                                <option value="MOTHER">Mother</option>
                                <option value="OTHER">Other</option>
                              </select>
                            </div>

                            <div>
                              <label
                                htmlFor="edit-profile-gender"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Gender
                              </label>
                              <select
                                id="edit-profile-gender"
                                className="form-select"
                                value={editingProfile.gender}
                                onChange={(e) => setEditingProfile({ ...editingProfile, gender: e.target.value })}
                              >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="edit-profile-name"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Full Name
                            </label>
                            <input
                              id="edit-profile-name"
                              type="text"
                              className="form-input"
                              placeholder="e.g. Tarun Dhiman"
                              value={editingProfile.fullName}
                              onChange={(e) => setEditingProfile({ ...editingProfile, fullName: e.target.value })}
                              required
                            />
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                            <div>
                              <label
                                htmlFor="edit-profile-dob"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Date of Birth
                              </label>
                              <input
                                id="edit-profile-dob"
                                type="date"
                                className="form-input"
                                value={editingProfile.dateOfBirth}
                                onChange={(e) => setEditingProfile({ ...editingProfile, dateOfBirth: e.target.value })}
                                required
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="edit-profile-tob"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Exact Time of Birth
                              </label>
                              <input
                                id="edit-profile-tob"
                                type="time"
                                className="form-input"
                                value={editingProfile.timeOfBirth}
                                onChange={(e) => setEditingProfile({ ...editingProfile, timeOfBirth: e.target.value })}
                                disabled={editingProfile.isBirthTimeUnknown}
                              />
                            </div>
                          </div>

                          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={editingProfile.isBirthTimeUnknown}
                              onChange={(e) => setEditingProfile({ ...editingProfile, isBirthTimeUnknown: e.target.checked })}
                            />
                            I don&apos;t know the exact time of birth
                          </label>

                          <div>
                            <label
                              htmlFor="edit-profile-place"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Birth Place (City, State, Country)
                            </label>
                            <input
                              id="edit-profile-place"
                              type="text"
                              className="form-input"
                              placeholder="e.g. Haridwar, Uttarakhand, India"
                              value={editingProfile.birthPlace}
                              onChange={(e) => setEditingProfile({ ...editingProfile, birthPlace: e.target.value })}
                              required
                            />
                          </div>

                          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={editingProfile.isDefault}
                              onChange={(e) => setEditingProfile({ ...editingProfile, isDefault: e.target.checked })}
                            />
                            Set as primary birth profile
                          </label>

                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "0.5rem" }}>
                            <button
                              type="button"
                              onClick={() => {
                                setShowEditProfileModal(false);
                                setEditingProfile(null);
                              }}
                              className="btn btn-outline btn-sm"
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn btn-purple btn-sm">
                              Update Profile
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* Add Profile Modal */}
                  {showAddProfileModal && (
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="Add Family Birth Profile"
                      style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 1050,
                        backgroundColor: "rgba(36, 11, 50, 0.75)",
                        display: "grid",
                        placeItems: "center",
                        padding: "1rem",
                      }}
                    >
                      <div
                        style={{
                          inlineSize: "100%",
                          maxInlineSize: "28rem",
                          backgroundColor: "#FFFFFF",
                          borderRadius: "1rem",
                          padding: "1.5rem",
                          maxHeight: "90vh",
                          overflowY: "auto",
                        }}
                      >
                        <h3 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", marginBottom: "0.85rem" }}>
                          Add Family Birth Profile
                        </h3>
                        <form onSubmit={handleCreateBirthProfile} style={{ display: "grid", gap: "0.85rem" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                            <div>
                              <label
                                htmlFor="new-profile-relation"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Relation
                              </label>
                              <select
                                id="new-profile-relation"
                                className="form-select"
                                value={newProfile.relation}
                                onChange={(e) => setNewProfile({ ...newProfile, relation: e.target.value })}
                              >
                                <option value="SELF">Self</option>
                                <option value="SPOUSE">Spouse</option>
                                <option value="SON">Son</option>
                                <option value="DAUGHTER">Daughter</option>
                                <option value="FATHER">Father</option>
                                <option value="MOTHER">Mother</option>
                                <option value="OTHER">Other</option>
                              </select>
                            </div>

                            <div>
                              <label
                                htmlFor="new-profile-gender"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Gender
                              </label>
                              <select
                                id="new-profile-gender"
                                className="form-select"
                                value={newProfile.gender}
                                onChange={(e) => setNewProfile({ ...newProfile, gender: e.target.value })}
                              >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="new-profile-name"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Full Name
                            </label>
                            <input
                              id="new-profile-name"
                              type="text"
                              className="form-input"
                              placeholder="e.g. Pooja Sharma"
                              value={newProfile.fullName}
                              onChange={(e) => setNewProfile({ ...newProfile, fullName: e.target.value })}
                              required
                            />
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                            <div>
                              <label
                                htmlFor="new-profile-dob"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Date of Birth
                              </label>
                              <input
                                id="new-profile-dob"
                                type="date"
                                className="form-input"
                                value={newProfile.dateOfBirth}
                                onChange={(e) => setNewProfile({ ...newProfile, dateOfBirth: e.target.value })}
                                required
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="new-profile-tob"
                                style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                              >
                                Exact Time of Birth
                              </label>
                              <input
                                id="new-profile-tob"
                                type="time"
                                className="form-input"
                                value={newProfile.timeOfBirth}
                                onChange={(e) => setNewProfile({ ...newProfile, timeOfBirth: e.target.value })}
                                disabled={newProfile.isBirthTimeUnknown}
                              />
                            </div>
                          </div>

                          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={newProfile.isBirthTimeUnknown}
                              onChange={(e) => setNewProfile({ ...newProfile, isBirthTimeUnknown: e.target.checked })}
                            />
                            I don&apos;t know the exact time of birth
                          </label>

                          <div>
                            <label
                              htmlFor="new-profile-place"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Birth Place (City, State, Country)
                            </label>
                            <input
                              id="new-profile-place"
                              type="text"
                              className="form-input"
                              placeholder="e.g. Varanasi, Uttar Pradesh, India"
                              value={newProfile.birthPlace}
                              onChange={(e) => setNewProfile({ ...newProfile, birthPlace: e.target.value })}
                              required
                            />
                          </div>

                          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.78rem", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={newProfile.isDefault}
                              onChange={(e) => setNewProfile({ ...newProfile, isDefault: e.target.checked })}
                            />
                            Set as primary birth profile
                          </label>

                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "0.5rem" }}>
                            <button
                              type="button"
                              onClick={() => setShowAddProfileModal(false)}
                              className="btn btn-outline btn-sm"
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn btn-purple btn-sm">
                              Save Profile
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: CUSTOMER SUPPORT */}
              {activeTab === "support" && (
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <h2 className="serif-heading" style={{ fontSize: "1.4rem", color: "var(--royal-purple)" }}>
                        Customer Support &amp; Assistance
                      </h2>
                      <p style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                        Direct resolution with certified support executives and Vedic astrologer liaisons.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNewTicketModal(true)}
                      className="btn btn-purple btn-sm"
                    >
                      <Plus size={15} /> Raise Support Ticket
                    </button>
                  </div>

                  {loadingTickets ? (
                    <div style={{ textAlign: "center", padding: "2rem" }}>
                      <RefreshCw size={24} className="spin" />
                    </div>
                  ) : tickets.length === 0 ? (
                    <div className="surface-card" style={{ textAlign: "center", padding: "2.5rem 1rem" }}>
                      <HelpCircle size={32} color="#351044" style={{ margin: "0 auto 0.5rem" }} />
                      <h3 style={{ fontSize: "1.1rem", color: "var(--royal-purple)" }}>No Support Tickets</h3>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", margin: "0.25rem auto 1rem", maxWidth: "22rem" }}>
                        Need help with a consultation, wallet recharge, or astrological chart? Open a ticket for instant assistance.
                      </p>
                      <button type="button" onClick={() => setShowNewTicketModal(true)} className="btn btn-gold btn-sm">
                        Create Support Ticket
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      {tickets.map((t) => (
                        <div key={t.id} className="surface-card" style={{ padding: "1rem" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                            <div>
                              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.25rem" }}>
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    backgroundColor: t.status === "OPEN" ? "#16A34A" : "var(--royal-purple)",
                                    color: "#FFFFFF",
                                    padding: "0.15rem 0.5rem",
                                    borderRadius: "9999px",
                                  }}
                                >
                                  {t.status}
                                </span>
                                <span style={{ fontSize: "0.76rem", color: "var(--ink-subtle)", fontWeight: 600 }}>
                                  #{t.ticketNumber}
                                </span>
                              </div>
                              <strong style={{ fontSize: "0.96rem", color: "var(--ink)" }}>{t.subject}</strong>
                              <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
                                {t.description}
                              </p>
                            </div>
                            <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)", whiteSpace: "nowrap" }}>
                              {new Date(t.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Create Ticket Modal */}
                  {showNewTicketModal && (
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="Raise Support Ticket"
                      style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 1050,
                        backgroundColor: "rgba(36, 11, 50, 0.75)",
                        display: "grid",
                        placeItems: "center",
                        padding: "1rem",
                      }}
                    >
                      <div
                        style={{
                          inlineSize: "100%",
                          maxInlineSize: "28rem",
                          backgroundColor: "#FFFFFF",
                          borderRadius: "1rem",
                          padding: "1.5rem",
                        }}
                      >
                        <h3 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", marginBottom: "0.85rem" }}>
                          Raise Support Ticket
                        </h3>
                        <form onSubmit={handleCreateTicket} style={{ display: "grid", gap: "0.85rem" }}>
                          <div>
                            <label
                              htmlFor="new-ticket-category"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Issue Category
                            </label>
                            <select
                              id="new-ticket-category"
                              className="form-select"
                              value={newTicket.category}
                              onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                            >
                              <option value="CONSULTATION">Consultation &amp; Call Issue</option>
                              <option value="WALLET">Wallet &amp; Payment Recharge</option>
                              <option value="KUNDLI">Vedic Kundli &amp; Horoscope</option>
                              <option value="PUJA">Puja Booking &amp; Prasad</option>
                              <option value="OTHER">Other Assistance</option>
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="new-ticket-subject"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Subject
                            </label>
                            <input
                              id="new-ticket-subject"
                              type="text"
                              className="form-input"
                              placeholder="Brief summary of concern"
                              value={newTicket.subject}
                              onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                              required
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="new-ticket-desc"
                              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}
                            >
                              Description
                            </label>
                            <textarea
                              id="new-ticket-desc"
                              className="form-input"
                              rows={4}
                              placeholder="Describe your question or issue in detail..."
                              value={newTicket.description}
                              onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                              required
                            />
                          </div>

                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                            <button
                              type="button"
                              onClick={() => setShowNewTicketModal(false)}
                              className="btn btn-outline btn-sm"
                            >
                              Cancel
                            </button>
                            <button type="submit" className="btn btn-purple btn-sm">
                              Submit Ticket
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* OTHER TABS: CONSULTATIONS, APPOINTMENTS, PUJAS, ORDERS, SETTINGS */}
              {activeTab === "consultations" && (
                <div className="surface-card" style={{ padding: "1.5rem" }}>
                  <h2 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", marginBottom: "0.5rem" }}>
                    Recent Consultations
                  </h2>
                  <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginBottom: "1rem" }}>
                    Your recorded Vedic chat transcripts, audio consultation logs, and video call notes.
                  </p>
                  <div style={{ border: "1px dashed var(--border)", padding: "2rem", borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                    <MessageCircle size={32} color="#D4A84F" style={{ margin: "0 auto 0.5rem" }} />
                    <p style={{ fontSize: "0.84rem", color: "var(--ink)" }}>No past consultation sessions recorded yet.</p>
                    <Link href="/astrologers" className="btn btn-purple btn-sm" style={{ marginTop: "0.75rem" }}>
                      Find an Astrologer
                    </Link>
                  </div>
                </div>
              )}

              {activeTab === "appointments" && (
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <h2 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)" }}>
                        Upcoming &amp; Past Appointments
                      </h2>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                        Scheduled 15, 30, and 60-minute Vedic horoscope consultations.
                      </p>
                    </div>
                    <Link href="/astrologers" className="btn btn-gold btn-sm">
                      <Plus size={14} /> Book Another Slot
                    </Link>
                  </div>

                  {appointments.length === 0 ? (
                    <div className="surface-card" style={{ border: "1px dashed var(--border)", padding: "2rem", borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                      <Calendar size={32} color="#D4A84F" style={{ margin: "0 auto 0.5rem" }} />
                      <p style={{ fontSize: "0.84rem", color: "var(--ink)" }}>You have no scheduled appointments.</p>
                      <Link href="/astrologers" className="btn btn-outline btn-sm" style={{ marginTop: "0.75rem" }}>
                        Book Consultation Slot
                      </Link>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "0.85rem" }}>
                      {appointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="surface-card"
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "1rem",
                            borderLeft: "4px solid var(--champagne-gold)",
                          }}
                        >
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  backgroundColor: "#16A34A",
                                  color: "#FFFFFF",
                                  padding: "0.15rem 0.55rem",
                                  borderRadius: "9999px",
                                }}
                              >
                                {apt.status}
                              </span>
                              <strong style={{ fontSize: "1rem", color: "var(--royal-purple)" }}>
                                {apt.astrologerName}
                              </strong>
                              <span style={{ fontSize: "0.75rem", color: "var(--ink-subtle)" }}>
                                ({apt.bookingNumber})
                              </span>
                            </div>

                            <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                <Calendar size={14} color="#D4A84F" /> {apt.date}
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                <Clock size={14} color="#351044" /> {apt.slot} IST ({apt.durationMinutes} Mins)
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                <Sparkles size={14} color="#B87314" /> {apt.mode}
                              </span>
                            </div>

                            <div style={{ fontSize: "0.74rem", color: "#166534", marginTop: "0.35rem", fontWeight: 600 }}>
                              ✓ Birth Profile Attached: {user?.fullName || "User"} (DOB: {user?.profile?.dateOfBirth || "Available"})
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                            <Link
                              href={`/consultation/call?mode=video&astrologer=${apt.astrologerSlug}`}
                              className="btn btn-purple btn-sm"
                              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                            >
                              🎥 Join Consultation Room
                            </Link>
                            <Link
                              href={`/consultation/chat?astrologer=${apt.astrologerSlug}`}
                              className="btn btn-outline btn-sm"
                              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                            >
                              💬 Open Chat
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "pujas" && (
                <div className="surface-card" style={{ padding: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <h2 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", margin: 0 }}>
                        Online Puja &amp; Temple Bookings ({pujaBookings.length})
                      </h2>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", margin: "0.2rem 0 0" }}>
                        Track your registered temple Sankalp, live Puja streaming, and Prasad dispatch.
                      </p>
                    </div>
                    <Link href="/puja" className="btn btn-gold btn-sm" style={{ textDecoration: "none" }}>
                      + Book New Puja
                    </Link>
                  </div>

                  {loadingPujas ? (
                    <p style={{ fontSize: "0.85rem", color: "var(--ink-muted)", padding: "1rem 0" }}>Loading your puja bookings...</p>
                  ) : pujaBookings.length === 0 ? (
                    <div style={{ border: "1px dashed var(--border)", padding: "2rem", borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                      <Flame size={32} color="#D4A84F" style={{ margin: "0 auto 0.5rem" }} />
                      <p style={{ fontSize: "0.84rem", color: "var(--ink)" }}>No active temple Puja bookings.</p>
                      <Link href="/puja" className="btn btn-gold btn-sm" style={{ marginTop: "0.75rem", textDecoration: "none" }}>
                        Explore Sacred Pujas
                      </Link>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "0.9rem" }}>
                      {pujaBookings.map((pb: any, idx: number) => (
                        <div
                          key={pb.bookingNumber || pb.id || idx}
                          style={{
                            border: "1px solid rgba(212, 168, 79, 0.35)",
                            borderRadius: "var(--radius-md)",
                            padding: "1rem",
                            backgroundColor: "#FFFDF9",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.5rem" }}>
                            <div>
                              <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#9A6E1E", display: "block" }}>
                                Booking Ref: {pb.bookingNumber}
                              </span>
                              <strong style={{ fontSize: "1rem", color: "var(--royal-purple)" }}>
                                {pb.pujaServiceName || pb.serviceName || "Sacred Vedic Puja"}
                              </strong>
                            </div>
                            <span
                              className="status-pill"
                              style={{
                                backgroundColor: "#DCFCE7",
                                color: "#166534",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                              }}
                            >
                              {pb.status || "CONFIRMED"}
                            </span>
                          </div>

                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.8rem", color: "var(--ink-muted)", marginBottom: "0.5rem" }}>
                            <span>📅 {pb.scheduledDate || "Upcoming"}</span>
                            <span>🕒 {pb.timeSlot || "Morning Muhurat"}</span>
                            <span>🙏 Devotee: {pb.devoteeName || pb.sankalpName || "Devotee"}</span>
                            <span>✨ Mode: {pb.mode === "TEMPLE_VISIT" ? "Temple Visit" : "Live Online Stream"}</span>
                          </div>

                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", paddingTop: "0.5rem", borderTop: "1px solid var(--border)", fontSize: "0.82rem" }}>
                            <span style={{ color: "var(--ink-muted)" }}>
                              Pandit: <strong style={{ color: "var(--ink)" }}>{pb.panditAssigned || "Acharya Ramanand Shastri"}</strong>
                            </span>
                            <strong style={{ color: "var(--royal-purple)", fontSize: "0.95rem" }}>
                              Paid: ₹{pb.amountInr || pb.totalInr || "3,100.00"}
                            </strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "orders" && (
                <div className="surface-card" style={{ padding: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <h2 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", margin: 0 }}>
                        Astro Store Orders ({userOrders.length})
                      </h2>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", margin: "0.2rem 0 0" }}>
                        Track energized gemstones, sacred Rudraksha beads, and Siddh Yantras dispatched to your address.
                      </p>
                    </div>
                    <Link href="/store" className="btn btn-outline btn-sm">
                      <ShoppingBag size={14} /> Visit Store
                    </Link>
                  </div>

                  {userOrders.length === 0 ? (
                    <div style={{ border: "1px dashed var(--border)", padding: "2.5rem 1rem", borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                      <ShoppingBag size={36} color="#D4A84F" style={{ margin: "0 auto 0.75rem", opacity: 0.8 }} />
                      <h3 style={{ fontSize: "1rem", color: "var(--royal-purple)", margin: "0 0 0.3rem" }}>No Orders Placed Yet</h3>
                      <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)", maxWidth: "400px", margin: "0 auto 1rem" }}>
                        Explore authentic Nepali Rudrakshas, unheated Ceylon sapphires, and energized Yantras in our Astro Store.
                      </p>
                      <Link href="/store" className="btn btn-purple btn-sm">
                        Browse Astro Store →
                      </Link>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "1rem" }}>
                      {userOrders.map((ord: any) => (
                        <div
                          key={ord.id || ord.orderNumber}
                          style={{
                            border: "1px solid rgba(212, 168, 79, 0.35)",
                            borderRadius: "10px",
                            padding: "1.25rem",
                            backgroundColor: "#FFFFFF",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem", borderBottom: "1px solid #F0EAE1", paddingBottom: "0.75rem", marginBottom: "0.85rem" }}>
                            <div>
                              <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                Order Reference
                              </span>
                              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--royal-purple)" }}>
                                {ord.orderNumber}
                              </strong>
                              <span style={{ fontSize: "0.75rem", color: "#888" }}>
                                Placed on: {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Recently"}
                              </span>
                            </div>

                            <div style={{ textAlign: "right" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "0.25rem 0.65rem",
                                  borderRadius: "9999px",
                                  backgroundColor: "#ECFDF5",
                                  color: "#059669",
                                  border: "1px solid #A7F3D0",
                                  fontSize: "0.74rem",
                                  fontWeight: 700,
                                }}
                              >
                                ✓ {ord.status || "CONFIRMED"}
                              </span>
                              <div style={{ fontSize: "0.75rem", color: "#666", marginTop: "0.25rem" }}>
                                {ord.courier || "Delhivery Express"} · AWB: <strong>{ord.awbNumber || "DLV9948201994"}</strong>
                              </div>
                            </div>
                          </div>

                          {/* Items List */}
                          <div style={{ display: "grid", gap: "0.6rem", marginBottom: "1rem" }}>
                            {ord.items && ord.items.map((it: any, i: number) => {
                              const existingReview = getItemReview(ord.orderNumber, it);
                              return (
                                <div
                                  key={i}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: "0.75rem",
                                    padding: "0.6rem 0.75rem",
                                    backgroundColor: "#FDFBF7",
                                    borderRadius: "8px",
                                    border: "1px solid #F3ECE1",
                                  }}
                                >
                                  {it.coverImageUrl ? (
                                    <img
                                      src={it.coverImageUrl}
                                      alt={it.name}
                                      style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "6px", border: "1px solid #E5E7EB", flexShrink: 0 }}
                                    />
                                  ) : (
                                    <div style={{ width: "44px", height: "44px", backgroundColor: "#EDE9FE", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                      <ShoppingBag size={18} color="#7C3AED" />
                                    </div>
                                  )}
                                  <div style={{ flex: 1, minWidth: "160px" }}>
                                    <strong style={{ fontSize: "0.85rem", color: "var(--royal-purple)", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                      {it.name}
                                    </strong>
                                    <span style={{ fontSize: "0.75rem", color: "#666" }}>
                                      Qty: {it.quantity || 1} × ₹{(Number(it.priceInr) || 0).toLocaleString("en-IN")}
                                    </span>
                                    {existingReview && (
                                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginTop: "0.2rem", fontSize: "0.73rem", color: "#B45309" }}>
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "2px", fontWeight: 700 }}>
                                          <Star size={12} fill="#F59E0B" color="#F59E0B" /> {existingReview.rating}/5
                                        </span>
                                        {existingReview.reviewText && (
                                          <span style={{ color: "#666", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "240px" }}>
                                            “{existingReview.reviewText}”
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginLeft: "auto" }}>
                                    <button
                                      type="button"
                                      onClick={() => openRateReviewModal(ord, it)}
                                      className="btn btn-sm"
                                      style={{
                                        backgroundColor: existingReview ? "#FEF3C7" : "#F5F0FF",
                                        color: existingReview ? "#92400E" : "var(--royal-purple)",
                                        border: existingReview ? "1px solid #FCD34D" : "1px solid rgba(91, 33, 182, 0.22)",
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        padding: "0.35rem 0.65rem",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "0.3rem",
                                      }}
                                    >
                                      <Star size={12} fill={existingReview ? "#F59E0B" : "none"} color={existingReview ? "#D97706" : "currentColor"} />
                                      {existingReview ? "Edit Review" : "Rate & Review"}
                                    </button>
                                    <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--royal-purple)", minWidth: "70px", textAlign: "right" }}>
                                      ₹{((Number(it.priceInr) || 0) * (Number(it.quantity) || 1)).toLocaleString("en-IN")}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Order Footer: Address, Actions & Total */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid #F0EAE1" }}>
                            <div style={{ fontSize: "0.78rem", color: "#666", maxWidth: "340px" }}>
                              <strong>Delivery To:</strong> {ord.shippingAddress?.fullName || "Tarun Dhiman"}, {ord.shippingAddress?.addressLine1 || "Civil Lines"}, {ord.shippingAddress?.city || "Haridwar"} - {ord.shippingAddress?.pincode || "249401"} ({ord.shippingAddress?.phone || "+91 63986 98916"})
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginLeft: "auto" }}>
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(ord)}
                                className="btn btn-outline btn-sm"
                                style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.78rem" }}
                              >
                                <Eye size={14} /> View Order Details
                              </button>
                              <div style={{ textAlign: "right" }}>
                                <span style={{ fontSize: "0.75rem", color: "#888" }}>Total Amount Paid:</span>
                                <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "#16A34A" }}>
                                  ₹{(Number(ord.totalInr) || 3500).toLocaleString("en-IN")}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Order Details Modal */}
                  {selectedOrder && (
                    <div
                      style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(17, 7, 29, 0.65)",
                        zIndex: 9998,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "1rem",
                      }}
                      onClick={() => setSelectedOrder(null)}
                    >
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          borderRadius: "14px",
                          maxWidth: "640px",
                          width: "100%",
                          maxHeight: "88vh",
                          overflowY: "auto",
                          padding: "1.5rem",
                          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #F0EAE1", paddingBottom: "0.85rem", marginBottom: "1rem" }}>
                          <div>
                            <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                              Order Details
                            </span>
                            <h3 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", margin: "0.15rem 0 0" }}>
                              {selectedOrder.orderNumber}
                            </h3>
                            <span style={{ fontSize: "0.76rem", color: "#666" }}>
                              Placed on {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Recently"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            style={{ background: "#F3F4F6", border: "none", borderRadius: "9999px", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                            aria-label="Close order details"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        {/* Status & Shipping */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem", marginBottom: "1.1rem" }}>
                          <div style={{ backgroundColor: "#F9FAFB", padding: "0.85rem", borderRadius: "8px", border: "1px solid #E5E7EB" }}>
                            <div style={{ fontSize: "0.72rem", color: "#6B7280", textTransform: "uppercase", marginBottom: "0.25rem" }}>Order &amp; Tracking</div>
                            <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#059669" }}>✓ {selectedOrder.status || "CONFIRMED"}</div>
                            <div style={{ fontSize: "0.78rem", color: "#374151", marginTop: "0.25rem" }}>
                              Courier: <strong>{selectedOrder.courier || "Delhivery Express"}</strong>
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#374151" }}>
                              AWB: <strong>{selectedOrder.awbNumber || "DLV9948201994"}</strong>
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#374151", marginTop: "0.25rem" }}>
                              Payment: <strong>{selectedOrder.paymentMethod || "WALLET"}</strong>
                            </div>
                          </div>

                          <div style={{ backgroundColor: "#F9FAFB", padding: "0.85rem", borderRadius: "8px", border: "1px solid #E5E7EB" }}>
                            <div style={{ fontSize: "0.72rem", color: "#6B7280", textTransform: "uppercase", marginBottom: "0.25rem" }}>Shipping Address</div>
                            <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#111827" }}>
                              {selectedOrder.shippingAddress?.fullName || "Tarun Dhiman"}
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#4B5563", marginTop: "0.2rem", lineHeight: 1.4 }}>
                              {selectedOrder.shippingAddress?.addressLine1 || "Civil Lines"}
                              {selectedOrder.shippingAddress?.addressLine2 ? `, ${selectedOrder.shippingAddress.addressLine2}` : ""}
                              <br />
                              {selectedOrder.shippingAddress?.city || "Haridwar"}, {selectedOrder.shippingAddress?.state || "Uttarakhand"} - {selectedOrder.shippingAddress?.pincode || "249401"}
                              <br />
                              Phone: {selectedOrder.shippingAddress?.phone || "+91 63986 98916"}
                            </div>
                          </div>
                        </div>

                        {/* Items & Review Status */}
                        <div style={{ marginBottom: "1rem" }}>
                          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--royal-purple)", marginBottom: "0.5rem" }}>
                            Ordered Items ({selectedOrder.items?.length || 0})
                          </div>
                          <div style={{ display: "grid", gap: "0.65rem" }}>
                            {(selectedOrder.items || []).map((it: any, idx: number) => {
                              const rev = getItemReview(selectedOrder.orderNumber, it);
                              return (
                                <div key={idx} style={{ padding: "0.75rem", backgroundColor: "#FDFBF7", borderRadius: "8px", border: "1px solid #F0EAE1" }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                    {it.coverImageUrl ? (
                                      <img src={it.coverImageUrl} alt={it.name} style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "6px" }} />
                                    ) : (
                                      <div style={{ width: "48px", height: "48px", backgroundColor: "#EDE9FE", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <ShoppingBag size={18} color="#7C3AED" />
                                      </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                      <strong style={{ fontSize: "0.88rem", color: "var(--royal-purple)", display: "block" }}>{it.name}</strong>
                                      <span style={{ fontSize: "0.76rem", color: "#666" }}>
                                        Qty: {it.quantity || 1} × ₹{(Number(it.priceInr) || 0).toLocaleString("en-IN")}
                                      </span>
                                    </div>
                                    <div style={{ fontWeight: 700, color: "var(--royal-purple)" }}>
                                      ₹{((Number(it.priceInr) || 0) * (Number(it.quantity) || 1)).toLocaleString("en-IN")}
                                    </div>
                                  </div>

                                  <div style={{ marginTop: "0.6rem", paddingTop: "0.55rem", borderTop: "1px dashed #E5DFD3", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                                    {rev ? (
                                      <div style={{ fontSize: "0.78rem", color: "#374151", flex: 1 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontWeight: 700, color: "#B45309" }}>
                                          {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} size={13} fill={s <= rev.rating ? "#F59E0B" : "none"} color={s <= rev.rating ? "#F59E0B" : "#D1D5DB"} />
                                          ))}
                                          <span style={{ marginLeft: "0.25rem" }}>Your Review</span>
                                        </div>
                                        {rev.title && <div style={{ fontWeight: 600, marginTop: "0.15rem" }}>{rev.title}</div>}
                                        {rev.reviewText && <div style={{ color: "#4B5563", marginTop: "0.1rem" }}>{rev.reviewText}</div>}
                                      </div>
                                    ) : (
                                      <span style={{ fontSize: "0.76rem", color: "#6B7280" }}>Not rated yet — share your experience!</span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => openRateReviewModal(selectedOrder, it)}
                                      className="btn btn-sm"
                                      style={{
                                        backgroundColor: rev ? "#FEF3C7" : "var(--royal-purple)",
                                        color: rev ? "#92400E" : "#FFFFFF",
                                        border: rev ? "1px solid #FCD34D" : "none",
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        padding: "0.35rem 0.7rem",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "0.3rem",
                                      }}
                                    >
                                      <Star size={12} fill={rev ? "#F59E0B" : "none"} />
                                      {rev ? "Edit Review" : "Rate & Review"}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Price Summary */}
                        <div style={{ backgroundColor: "#F9FAFB", padding: "0.85rem 1rem", borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "0.82rem" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem", color: "#4B5563" }}>
                            <span>Subtotal</span>
                            <span>₹{(Number(selectedOrder.subtotalInr) || Number(selectedOrder.totalInr) || 0).toLocaleString("en-IN")}</span>
                          </div>
                          {Number(selectedOrder.taxAmountInr) > 0 && (
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem", color: "#4B5563" }}>
                              <span>GST / Taxes</span>
                              <span>₹{Number(selectedOrder.taxAmountInr).toLocaleString("en-IN")}</span>
                            </div>
                          )}
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem", color: "#4B5563" }}>
                            <span>Shipping</span>
                            <span>{Number(selectedOrder.shippingAmountInr) > 0 ? `₹${Number(selectedOrder.shippingAmountInr).toLocaleString("en-IN")}` : "FREE"}</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "0.4rem", borderTop: "1px solid #E5E7EB", fontWeight: 700, fontSize: "0.95rem", color: "#16A34A" }}>
                            <span>Total Paid</span>
                            <span>₹{(Number(selectedOrder.totalInr) || 0).toLocaleString("en-IN")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Rate & Review Modal */}
                  {reviewModalTarget && (
                    <div
                      style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(17, 7, 29, 0.72)",
                        zIndex: 9999,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "1rem",
                      }}
                      onClick={() => setReviewModalTarget(null)}
                    >
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          borderRadius: "14px",
                          maxWidth: "480px",
                          width: "100%",
                          padding: "1.5rem",
                          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.3)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
                          <h3 className="serif-heading" style={{ fontSize: "1.25rem", color: "var(--royal-purple)", margin: 0 }}>
                            Rate &amp; Review Product
                          </h3>
                          <button
                            type="button"
                            onClick={() => setReviewModalTarget(null)}
                            style={{ background: "#F3F4F6", border: "none", borderRadius: "9999px", width: "30px", height: "30px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                            aria-label="Close review modal"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.65rem", backgroundColor: "#FDFBF7", borderRadius: "8px", border: "1px solid #F0EAE1", marginBottom: "1rem" }}>
                          {reviewModalTarget.item.coverImageUrl && (
                            <img src={reviewModalTarget.item.coverImageUrl} alt={reviewModalTarget.item.name} style={{ width: "42px", height: "42px", objectFit: "cover", borderRadius: "6px" }} />
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--royal-purple)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {reviewModalTarget.item.name}
                            </div>
                            <div style={{ fontSize: "0.74rem", color: "#666" }}>
                              Order #{reviewModalTarget.order.orderNumber}
                            </div>
                          </div>
                        </div>

                        <form onSubmit={handleSubmitOrderReview} style={{ display: "grid", gap: "0.9rem" }}>
                          <div>
                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                              Your Rating
                            </label>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                              {[1, 2, 3, 4, 5].map((star) => {
                                const active = star <= (reviewHover || reviewRating);
                                return (
                                  <button
                                    key={star}
                                    type="button"
                                    onMouseEnter={() => setReviewHover(star)}
                                    onMouseLeave={() => setReviewHover(0)}
                                    onClick={() => setReviewRating(star)}
                                    style={{ background: "none", border: "none", padding: "0.15rem", cursor: "pointer" }}
                                    aria-label={`Rate ${star} stars`}
                                  >
                                    <Star size={28} fill={active ? "#F59E0B" : "none"} color={active ? "#F59E0B" : "#D1D5DB"} />
                                  </button>
                                );
                              })}
                              <span style={{ marginLeft: "0.4rem", fontSize: "0.82rem", fontWeight: 700, color: "#B45309" }}>
                                {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][reviewHover || reviewRating]}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                              Review Headline (optional)
                            </label>
                            <input
                              type="text"
                              value={reviewTitle}
                              onChange={(e) => setReviewTitle(e.target.value)}
                              placeholder="e.g., Authentic beads & great packaging"
                              maxLength={100}
                              style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid #D1D5DB", fontSize: "0.85rem" }}
                            />
                          </div>

                          <div>
                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                              Your Review
                            </label>
                            <textarea
                              value={reviewText}
                              onChange={(e) => setReviewText(e.target.value)}
                              placeholder="Share your experience with quality, authenticity, and delivery..."
                              rows={4}
                              required
                              style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #D1D5DB", fontSize: "0.85rem", resize: "vertical" }}
                            />
                          </div>

                          {reviewFeedback && (
                            <div style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", backgroundColor: "#ECFDF5", color: "#065F46", fontSize: "0.82rem", fontWeight: 600 }}>
                              {reviewFeedback}
                            </div>
                          )}

                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
                            <button type="button" onClick={() => setReviewModalTarget(null)} className="btn btn-outline btn-sm">
                              Cancel
                            </button>
                            <button type="submit" disabled={reviewSubmitting} className="btn btn-purple btn-sm">
                              {reviewSubmitting ? "Submitting..." : "Submit Review"}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "settings" && (
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div className="surface-card">
                    <h2 className="serif-heading" style={{ fontSize: "1.3rem", color: "var(--royal-purple)", marginBottom: "0.5rem" }}>
                      Privacy &amp; Security Settings
                    </h2>
                    <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginBottom: "1rem" }}>
                      Manage device sessions, authentication preferences, and GDPR account deletion.
                    </p>

                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBlock: "0.5rem", borderBottom: "1px solid var(--border)" }}>
                        <div>
                          <strong style={{ fontSize: "0.88rem", display: "block" }}>Logout from All Devices</strong>
                          <span style={{ fontSize: "0.76rem", color: "var(--ink-subtle)" }}>
                            Revoke all active JWT sessions across mobile and desktop browsers
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={logout}
                          className="btn btn-outline btn-sm"
                        >
                          Revoke Sessions
                        </button>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBlock: "0.5rem" }}>
                        <div>
                          <strong style={{ fontSize: "0.88rem", display: "block", color: "#DC2626" }}>Delete Account</strong>
                          <span style={{ fontSize: "0.76rem", color: "var(--ink-subtle)" }}>
                            Permanently close account and delete personal birth profiles
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("Are you sure you want to delete your NAMH ASTRO account? This action cannot be undone.")) {
                              fetch(`${API_BASE}/api/v1/auth/account`, {
                                method: "DELETE",
                                headers: { Authorization: `Bearer ${token}` },
                              }).then(() => logout());
                            }
                          }}
                          className="btn btn-sm"
                          style={{ backgroundColor: "#FEE2E2", color: "#DC2626", border: "1px solid #FCA5A5" }}
                        >
                          Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
      <MobileBottomNav />
      <SiteFooter />
    </>
  );
}
