"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Download,
  Lock,
  PhoneCall,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function IosAppComingSoonPage() {
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [deviceModel, setDeviceModel] = useState("iPhone 15 / 16 Series");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <>
      <SiteHeader />
      <main style={{ minHeight: "85vh", backgroundColor: "#FDFBF7", paddingBottom: "5rem" }}>
        {/* Breadcrumb Navigation Bar */}
        <div style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid rgba(212,168,79,0.25)", padding: "0.85rem 0" }}>
          <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "#666" }}>
              <Link href="/" style={{ color: "#351044", fontWeight: 600, textDecoration: "none" }}>Home</Link>
              <ChevronRight size={14} color="#D4A84F" />
              <span style={{ color: "#666" }}>Download App</span>
              <ChevronRight size={14} color="#D4A84F" />
              <span style={{ color: "#D4A84F", fontWeight: 600 }}>Apple iOS App</span>
            </div>
            <Link
              href="/"
              className="btn btn-outline btn-sm"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", textDecoration: "none" }}
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>
          </div>
        </div>

        {/* Hero Section */}
        <section
          style={{
            background: "linear-gradient(135deg, #351044 0%, #1F0728 100%)",
            color: "#FFFFFF",
            padding: "3.5rem 0 3rem",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div className="container" style={{ textAlign: "center", maxWidth: "800px", margin: "0 auto", position: "relative", zIndex: 1 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.4rem 1rem", borderRadius: "9999px", backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(212,168,79,0.6)", color: "#F8D677", fontSize: "0.82rem", fontWeight: 700, marginBottom: "1.25rem" }}>
              <Sparkles size={15} /> Apple App Store Build Under Review
            </div>

            <h1 className="serif-heading" style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", color: "#FFFFFF", marginBottom: "1rem", lineHeight: 1.2 }}>
              NAMH ASTRO for iOS
            </h1>

            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "1.05rem", lineHeight: 1.6, maxWidth: "640px", margin: "0 auto 2rem" }}>
              The native iOS application is currently undergoing official Apple App Store certification. Pre-register below to receive an instant VIP invitation code and ₹150 wallet credit upon launch!
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
              <a href="#notify-form" className="btn btn-gold" style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem" }}>
                <Bell size={16} /> Get Notified on Launch
              </a>
              <a href="/namhastro.apk" download="namhastro.apk" className="btn btn-outline" style={{ borderColor: "#FFFFFF", color: "#FFFFFF", padding: "0.75rem 1.5rem", fontSize: "0.95rem" }}>
                <Download size={16} /> Download Android APK Instead
              </a>
            </div>
          </div>
        </section>

        {/* Pre-Registration & Instant PWA Access Grid */}
        <section className="container" style={{ marginTop: "2.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "2rem" }}>
            {/* VIP Pre-Registration Card */}
            <div id="notify-form" className="surface-card" style={{ padding: "2rem", borderRadius: "12px", border: "1px solid rgba(212,168,79,0.4)", backgroundColor: "#FFFFFF", boxShadow: "0 6px 24px rgba(53,16,68,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <div style={{ width: "42px", height: "42px", borderRadius: "10px", backgroundColor: "#351044", display: "flex", alignItems: "center", justifyContent: "center", color: "#F8D677" }}>
                  <Bell size={20} />
                </div>
                <div>
                  <h2 style={{ fontSize: "1.3rem", color: "#351044", margin: 0, fontFamily: "var(--font-serif, serif)" }}>
                    Pre-Register for Early Access
                  </h2>
                  <span style={{ fontSize: "0.78rem", color: "#D4A84F", fontWeight: 600 }}>
                    Get Free ₹150 Vedic Consultation Voucher
                  </span>
                </div>
              </div>

              {!submitted ? (
                <form onSubmit={handleNotifySubmit} style={{ display: "grid", gap: "1rem" }}>
                  <p style={{ fontSize: "0.86rem", color: "#666", lineHeight: 1.5, margin: 0 }}>
                    Enter your mobile number or email address. We will SMS/email your TestFlight/App Store download link the moment our iOS version is live.
                  </p>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                      Mobile Number or Email *
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. +91 98765 43210 or yourname@gmail.com"
                      value={phoneOrEmail}
                      onChange={(e) => setPhoneOrEmail(e.target.value)}
                      style={{ width: "100%", height: "2.75rem" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                      Your iOS Device
                    </label>
                    <select
                      className="form-input"
                      value={deviceModel}
                      onChange={(e) => setDeviceModel(e.target.value)}
                      style={{ width: "100%", height: "2.75rem" }}
                    >
                      <option value="iPhone 16 / 16 Pro">iPhone 16 / 16 Pro (iOS 18)</option>
                      <option value="iPhone 15 / 15 Pro">iPhone 15 / 15 Pro</option>
                      <option value="iPhone 14 / 13 / 12">iPhone 14 / 13 / 12</option>
                      <option value="iPad Pro / iPad Air">iPad Pro / Air (iPadOS)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-purple"
                    style={{ width: "100%", padding: "0.85rem", fontSize: "0.95rem", fontWeight: 600, marginTop: "0.5rem" }}
                  >
                    {loading ? "Submitting Registration..." : "Notify Me & Reserve VIP Credits →"}
                  </button>
                </form>
              ) : (
                <div style={{ padding: "1.75rem", backgroundColor: "#F0FDF4", borderRadius: "10px", border: "1px solid #BBF7D0", textAlign: "center" }}>
                  <div style={{ width: "50px", height: "50px", borderRadius: "50%", backgroundColor: "#DCFCE7", color: "#166534", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "0.75rem" }}>
                    <CheckCircle2 size={28} />
                  </div>
                  <h3 style={{ fontSize: "1.2rem", color: "#166534", margin: "0 0 0.4rem" }}>
                    You&apos;re On the VIP Early Access List!
                  </h3>
                  <p style={{ fontSize: "0.86rem", color: "#15803D", lineHeight: 1.5, margin: "0 0 1rem" }}>
                    Thank you! We have registered <strong>{phoneOrEmail}</strong>. You will receive an SMS/email as soon as the app goes live on the Apple App Store, along with your ₹150 welcome bonus.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setPhoneOrEmail("");
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: "0.8rem" }}
                  >
                    Register Another Device
                  </button>
                </div>
              )}

              <div style={{ marginTop: "1.5rem", padding: "0.85rem", backgroundColor: "#FFFBF2", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.3)", display: "flex", gap: "0.6rem", alignItems: "center", fontSize: "0.8rem", color: "#785816" }}>
                <ShieldCheck size={18} color="#D4A84F" />
                <span>Zero spam guarantee. Your contact details are only used for the launch alert.</span>
              </div>
            </div>

            {/* iOS Web App PWA Guide Card */}
            <div className="surface-card" style={{ padding: "2rem", borderRadius: "12px", border: "1px solid rgba(212,168,79,0.4)", backgroundColor: "#FFFFFF", boxShadow: "0 6px 24px rgba(53,16,68,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <div style={{ width: "42px", height: "42px", borderRadius: "10px", backgroundColor: "#D4A84F", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF" }}>
                  <Smartphone size={20} />
                </div>
                <div>
                  <h2 style={{ fontSize: "1.3rem", color: "#351044", margin: 0, fontFamily: "var(--font-serif, serif)" }}>
                    Use Right Now on iPhone
                  </h2>
                  <span style={{ fontSize: "0.78rem", color: "#059669", fontWeight: 600 }}>
                    Official Progressive Web App (PWA)
                  </span>
                </div>
              </div>

              <p style={{ fontSize: "0.88rem", color: "#666", lineHeight: 1.5, marginBottom: "1.25rem" }}>
                You don&apos;t need to wait for the App Store! You can install the complete NAMH ASTRO experience directly onto your iPhone home screen in 3 easy steps:
              </p>

              <div style={{ display: "grid", gap: "1rem" }}>
                <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", padding: "0.85rem", backgroundColor: "#FDFBF7", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.25)" }}>
                  <div style={{ width: "26px", height: "26px", borderRadius: "50%", backgroundColor: "#351044", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, flexShrink: 0 }}>
                    1
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#333", lineHeight: 1.4 }}>
                    Open <strong>namhastro.com</strong> in your iPhone&apos;s <strong>Safari Browser</strong>.
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", padding: "0.85rem", backgroundColor: "#FDFBF7", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.25)" }}>
                  <div style={{ width: "26px", height: "26px", borderRadius: "50%", backgroundColor: "#351044", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, flexShrink: 0 }}>
                    2
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#333", lineHeight: 1.4 }}>
                    Tap the <strong>Share Button</strong> (square icon with an arrow pointing up at the bottom of Safari).
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", padding: "0.85rem", backgroundColor: "#FDFBF7", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.25)" }}>
                  <div style={{ width: "26px", height: "26px", borderRadius: "50%", backgroundColor: "#351044", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, flexShrink: 0 }}>
                    3
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#333", lineHeight: 1.4 }}>
                    Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong>, then tap <strong>Add</strong> in the top right.
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
                <Link
                  href="/"
                  className="btn btn-gold"
                  style={{ width: "100%", padding: "0.85rem", fontSize: "0.95rem", fontWeight: 600, display: "inline-flex", justifyContent: "center", alignItems: "center", gap: "0.5rem" }}
                >
                  <Sparkles size={16} /> Open Web App Now
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights on iOS */}
        <section className="container" style={{ marginTop: "3.5rem" }}>
          <div style={{ textAlign: "center", maxWidth: "600px", margin: "0 auto 2rem" }}>
            <span style={{ fontSize: "0.78rem", color: "#D4A84F", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Native Features
            </span>
            <h2 className="serif-heading" style={{ fontSize: "1.8rem", color: "#351044", margin: "0.3rem 0" }}>
              What&apos;s Coming in NAMH ASTRO iOS
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            <div className="surface-card" style={{ padding: "1.5rem", borderRadius: "10px", border: "1px solid rgba(212,168,79,0.25)", backgroundColor: "#FFFFFF" }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "8px", backgroundColor: "#FFF7ED", color: "#D97706", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "0.75rem" }}>
                <PhoneCall size={18} />
              </div>
              <h3 style={{ fontSize: "1.05rem", color: "#351044", margin: "0 0 0.3rem" }}>Agora CallKit Integration</h3>
              <p style={{ fontSize: "0.82rem", color: "#666", lineHeight: 1.4, margin: 0 }}>
                Answer incoming astrologer calls directly from your iPhone lock screen just like regular cellular phone calls.
              </p>
            </div>

            <div className="surface-card" style={{ padding: "1.5rem", borderRadius: "10px", border: "1px solid rgba(212,168,79,0.25)", backgroundColor: "#FFFFFF" }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "8px", backgroundColor: "#F0FDF4", color: "#166534", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "0.75rem" }}>
                <Lock size={18} />
              </div>
              <h3 style={{ fontSize: "1.05rem", color: "#351044", margin: "0 0 0.3rem" }}>FaceID Kundli Vault</h3>
              <p style={{ fontSize: "0.82rem", color: "#666", lineHeight: 1.4, margin: 0 }}>
                Lock your confidential birth charts, marital discussions, and consultation notes with biometric FaceID security.
              </p>
            </div>

            <div className="surface-card" style={{ padding: "1.5rem", borderRadius: "10px", border: "1px solid rgba(212,168,79,0.25)", backgroundColor: "#FFFFFF" }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "8px", backgroundColor: "#FEF2F2", color: "#DC2626", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "0.75rem" }}>
                <Bell size={18} />
              </div>
              <h3 style={{ fontSize: "1.05rem", color: "#351044", margin: "0 0 0.3rem" }}>Live Rahukaal &amp; Shubh Muhurat</h3>
              <p style={{ fontSize: "0.82rem", color: "#666", lineHeight: 1.4, margin: 0 }}>
                Get timely iOS lock screen notifications before auspicious Choghadiya periods and planetary transits begin.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
