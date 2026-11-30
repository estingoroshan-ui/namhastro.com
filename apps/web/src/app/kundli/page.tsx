"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Compass,
  FileText,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  Star,
  User,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useAuth } from "@/context/AuthContext";
import { calculateVedicBirthChart, VedicChartResult } from "@/lib/vedicCalculations";

export default function KundliPage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    gender: "Male",
    dob: "",
    tob: "",
    birthPlace: "",
  });
  const [generated, setGenerated] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [activeTab, setActiveTab] = useState<"planets" | "dasha" | "dosha">("planets");
  const [chartResult, setChartResult] = useState<VedicChartResult | null>(null);
  const chartOutputRef = useRef<HTMLDivElement>(null);

  // Prefill ONLY if user is logged in AND has non-dummy profile data; otherwise leave strictly blank
  useEffect(() => {
    if (user) {
      const userDob = (user as any).profile?.dateOfBirth;
      const isDummyDob = !userDob || userDob === "1994-11-26" || userDob === "1995-05-15";
      const isPlaceholderName = !user.fullName || /devotee/i.test(user.fullName) || user.fullName === "Customer";

      const initName = isPlaceholderName ? "" : (user.fullName || "");
      const initDob = isDummyDob ? "" : userDob;
      const initTob = (user as any).profile?.timeOfBirth && (user as any).profile.timeOfBirth !== "08:45" ? (user as any).profile.timeOfBirth : "";
      const initPlace = (user as any).profile?.birthPlace && (user as any).profile.birthPlace !== "New Delhi, India" ? (user as any).profile.birthPlace : "";

      setFormData({
        name: initName,
        gender: (user as any).profile?.gender || "Male",
        dob: initDob,
        tob: initTob,
        birthPlace: initPlace,
      });

      // If user already has valid DOB and TOB, calculate initial chart
      if (initDob) {
        const computed = calculateVedicBirthChart(initDob, initTob || "12:00", initPlace || "India", initName || "Devotee");
        setChartResult(computed);
        setGenerated(true);
      }
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculating(true);

    setTimeout(() => {
      const computed = calculateVedicBirthChart(
        formData.dob,
        formData.tob || "12:00",
        formData.birthPlace || "India",
        formData.name || "Devotee"
      );
      setChartResult(computed);
      setGenerated(true);
      setIsCalculating(false);

      if (chartOutputRef.current) {
        chartOutputRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 350);
  };

  return (
    <>
      <SiteHeader />
      <main style={{ minHeight: "80vh", backgroundColor: "#FDFBF7", paddingBottom: "4rem" }}>
        {/* Navigation Breadcrumb & Back Bar */}
        <div style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid rgba(212,168,79,0.25)", padding: "0.85rem 0" }}>
          <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "#666" }}>
              <Link href="/" style={{ color: "#351044", fontWeight: 600, textDecoration: "none" }}>Home</Link>
              <ChevronRight size={14} color="#D4A84F" />
              <span style={{ color: "#D4A84F", fontWeight: 600 }}>Free Janam Kundli</span>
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
        <section style={{ background: "linear-gradient(135deg, #351044 0%, #240B32 100%)", color: "#FFFFFF", padding: "2.5rem 0" }}>
          <div className="container" style={{ textAlign: "center", maxWidth: "800px", margin: "0 auto" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.85rem", borderRadius: "9999px", backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(212,168,79,0.5)", color: "#F8D677", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.85rem" }}>
              <Sparkles size={14} /> Vedic Birth Chart Generator
            </span>
            <h1 className="serif-heading" style={{ fontSize: "clamp(1.75rem, 2.5vw, 2.5rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Free Janam Kundli &amp; Planetary Analysis
            </h1>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.95rem", lineHeight: 1.6 }}>
              Generate your accurate Vedic birth chart using high-precision planetary calculations. Discover your Lagna, Rashi, Nakshatra, Mahadasha cycles, and Dosha remedies prepared according to ancient Parashari principles.
            </p>
          </div>
        </section>

        {/* Kundli Form & Content */}
        <section className="container" style={{ marginTop: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "1.5rem" }}>
            {/* Input Form Card */}
            <div className="surface-card" style={{ padding: "1.75rem", alignSelf: "start" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.25rem" }}>
                <LayoutGrid size={22} color="#D4A84F" />
                <h2 style={{ fontSize: "1.2rem", color: "#351044", margin: 0, fontFamily: "var(--font-serif, serif)" }}>
                  Enter Birth Details
                </h2>
              </div>

              {user && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.45rem 0.75rem", backgroundColor: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: "6px", fontSize: "0.75rem", color: "#166534", marginBottom: "1rem" }}>
                  <User size={13} />
                  <span>Logged in as <strong>{formData.name || user.fullName || "User"}</strong></span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter full birth name"
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                    Gender *
                  </label>
                  <select
                    className="form-input"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    required
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 130px), 1fr))", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      required
                      className="form-input"
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                      Time of Birth *
                    </label>
                    <input
                      type="time"
                      required
                      className="form-input"
                      value={formData.tob}
                      onChange={(e) => setFormData({ ...formData, tob: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                    Birthplace (City, State, Country) *
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.birthPlace}
                    onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                    placeholder="e.g. Haridwar, Uttarakhand, India"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCalculating}
                  className="btn btn-gold"
                  style={{ width: "100%", padding: "0.75rem", fontSize: "0.95rem", fontWeight: 600, marginTop: "0.5rem", display: "flex", justifyContent: "center", alignItems: "center", gap: "0.4rem" }}
                >
                  {isCalculating ? (
                    <>
                      <RotateCcw size={16} className="spin" /> Calculating Ephemeris...
                    </>
                  ) : (
                    <>
                      Generate Janam Kundli <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <div style={{ marginTop: "1.25rem", padding: "0.75rem", backgroundColor: "#FFF9F0", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.3)", display: "flex", gap: "0.5rem", alignItems: "center", fontSize: "0.78rem", color: "#664D1B" }}>
                <ShieldCheck size={18} color="#D4A84F" />
                <span>100% Confidential · Free calculation with instant chart visualization.</span>
              </div>
            </div>

            {/* Generated Chart & Analysis Output */}
            <div ref={chartOutputRef} className="surface-card" style={{ padding: "1.75rem" }}>
              {!generated || !chartResult ? (
                <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--ink-muted)" }}>
                  <Compass size={48} color="#D4A84F" style={{ margin: "0 auto 1rem", opacity: 0.8 }} />
                  <h3 className="serif-heading" style={{ fontSize: "1.25rem", color: "#351044", marginBottom: "0.5rem" }}>
                    Your Vedic Chart Will Appear Here
                  </h3>
                  <p style={{ fontSize: "0.88rem", maxWidth: "24rem", margin: "0 auto", lineHeight: 1.5 }}>
                    Enter your birth date, time, and birthplace on the left and click <strong>Generate Janam Kundli</strong> to view your personalized planetary positions and Dasha timeline.
                  </p>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
                    <div>
                      <span style={{ fontSize: "0.75rem", color: "#D4A84F", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        Lagna Kundli (D1) · Parashari System
                      </span>
                      <h3 style={{ fontSize: "1.3rem", color: "#351044", margin: "0.2rem 0 0", fontFamily: "var(--font-serif, serif)" }}>
                        {chartResult.fullName}&apos;s Vedic Chart
                      </h3>
                      <span style={{ fontSize: "0.76rem", color: "var(--ink-subtle)" }}>
                        DOB: {chartResult.dob} · TOB: {chartResult.tob} · {chartResult.birthPlace}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => setActiveTab("planets")}
                        className={`btn btn-sm ${activeTab === "planets" ? "btn-purple" : "btn-outline"}`}
                      >
                        Planets (Grahas)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("dasha")}
                        className={`btn btn-sm ${activeTab === "dasha" ? "btn-purple" : "btn-outline"}`}
                      >
                        Mahadasha
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("dosha")}
                        className={`btn btn-sm ${activeTab === "dosha" ? "btn-purple" : "btn-outline"}`}
                      >
                        Dosha Check
                      </button>
                    </div>
                  </div>

                  {/* Chart Summary Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.75rem", marginBottom: "1.5rem" }}>
                    <div style={{ backgroundColor: "#F7F2EC", padding: "0.75rem", borderRadius: "8px", textAlign: "center" }}>
                      <div style={{ fontSize: "0.72rem", color: "#666" }}>Ascendant (Lagna)</div>
                      <strong style={{ fontSize: "0.95rem", color: "#351044" }}>{chartResult.lagnaSign}</strong>
                      <div style={{ fontSize: "0.7rem", color: "#888" }}>{chartResult.lagnaDegree}</div>
                    </div>
                    <div style={{ backgroundColor: "#F7F2EC", padding: "0.75rem", borderRadius: "8px", textAlign: "center" }}>
                      <div style={{ fontSize: "0.72rem", color: "#666" }}>Moon Sign (Rashi)</div>
                      <strong style={{ fontSize: "0.95rem", color: "#351044" }}>{chartResult.moonSign}</strong>
                      <div style={{ fontSize: "0.7rem", color: "#888" }}>Sun in {chartResult.sunSign.split(" ")[0]}</div>
                    </div>
                    <div style={{ backgroundColor: "#F7F2EC", padding: "0.75rem", borderRadius: "8px", textAlign: "center" }}>
                      <div style={{ fontSize: "0.72rem", color: "#666" }}>Birth Nakshatra</div>
                      <strong style={{ fontSize: "0.95rem", color: "#351044" }}>{chartResult.nakshatra}</strong>
                      <div style={{ fontSize: "0.7rem", color: "#888" }}>Pada {chartResult.nakshatraPada}</div>
                    </div>
                    <div style={{ backgroundColor: "#F7F2EC", padding: "0.75rem", borderRadius: "8px", textAlign: "center" }}>
                      <div style={{ fontSize: "0.72rem", color: "#666" }}>Current Mahadasha</div>
                      <strong style={{ fontSize: "0.95rem", color: "#351044" }}>{chartResult.currentDasha.major}</strong>
                      <div style={{ fontSize: "0.7rem", color: "#16A34A", fontWeight: 600 }}>{chartResult.currentDasha.span}</div>
                    </div>
                  </div>

                  {activeTab === "planets" && (
                    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                      <table style={{ width: "100%", minWidth: "480px", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                        <thead>
                          <tr style={{ backgroundColor: "#351044", color: "#FFFFFF", textAlign: "left" }}>
                            <th style={{ padding: "0.6rem 0.75rem" }}>Planet (Graha)</th>
                            <th style={{ padding: "0.6rem 0.75rem" }}>Rashi / Sign</th>
                            <th style={{ padding: "0.6rem 0.75rem" }}>Degree</th>
                            <th style={{ padding: "0.6rem 0.75rem" }}>House</th>
                            <th style={{ padding: "0.6rem 0.75rem" }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {chartResult.planets.map((p, idx) => (
                            <tr key={p.name} style={{ backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#FBF7F0", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                              <td style={{ padding: "0.55rem 0.75rem", fontWeight: 600, color: "#351044" }}>{p.name}</td>
                              <td style={{ padding: "0.55rem 0.75rem" }}>{p.sign}</td>
                              <td style={{ padding: "0.55rem 0.75rem", fontFamily: "monospace" }}>{p.degree}</td>
                              <td style={{ padding: "0.55rem 0.75rem" }}>{p.house}</td>
                              <td style={{ padding: "0.55rem 0.75rem", color: p.status.includes("Exalted") || p.status.includes("Own") ? "#2E7D32" : p.status.includes("Debilitated") ? "#DC2626" : "#351044" }}>
                                {p.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {activeTab === "dasha" && (
                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      <h4 style={{ fontSize: "0.95rem", color: "#351044", margin: 0 }}>Vimshottari Mahadasha Timeline (120 Years Cycle)</h4>
                      <div style={{ padding: "0.85rem", backgroundColor: "#FFF9F0", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.3)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem", flexWrap: "wrap", gap: "0.4rem" }}>
                          <strong style={{ color: "#351044" }}>Current: {chartResult.currentDasha.major} - {chartResult.currentDasha.minor}</strong>
                          <span className="status-pill" style={{ backgroundColor: "#2E7D32", color: "#FFF" }}>{chartResult.currentDasha.span}</span>
                        </div>
                        <p style={{ fontSize: "0.8rem", color: "#666", margin: 0 }}>
                          {chartResult.currentDasha.description}
                        </p>
                      </div>
                      <div style={{ padding: "0.85rem", backgroundColor: "#F7F5FA", borderRadius: "8px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem", flexWrap: "wrap", gap: "0.4rem" }}>
                          <strong style={{ color: "#351044" }}>Upcoming: {chartResult.upcomingDasha.major}</strong>
                          <span style={{ fontSize: "0.75rem", color: "#666" }}>{chartResult.upcomingDasha.span}</span>
                        </div>
                        <p style={{ fontSize: "0.8rem", color: "#666", margin: 0 }}>
                          {chartResult.upcomingDasha.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {activeTab === "dosha" && (
                    <div style={{ display: "grid", gap: "0.75rem" }}>
                      <div style={{ padding: "0.85rem", backgroundColor: chartResult.doshas.manglik.isManglik ? "#FEF2F2" : "#F0FFF4", border: `1px solid ${chartResult.doshas.manglik.isManglik ? "#FCA5A5" : "#9AE6B4"}`, borderRadius: "8px" }}>
                        <strong style={{ color: chartResult.doshas.manglik.isManglik ? "#991B1B" : "#22543D", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          {chartResult.doshas.manglik.isManglik ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                          Manglik Dosha: {chartResult.doshas.manglik.status}
                        </strong>
                        <p style={{ fontSize: "0.8rem", color: chartResult.doshas.manglik.isManglik ? "#7F1D1D" : "#276749", margin: "0.3rem 0 0" }}>
                          {chartResult.doshas.manglik.description}
                        </p>
                      </div>
                      <div style={{ padding: "0.85rem", backgroundColor: "#F0FFF4", border: "1px solid #9AE6B4", borderRadius: "8px" }}>
                        <strong style={{ color: "#22543D", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <CheckCircle2 size={16} /> Kalsarpa Dosha: {chartResult.doshas.kalsarpa.status}
                        </strong>
                        <p style={{ fontSize: "0.8rem", color: "#276749", margin: "0.3rem 0 0" }}>
                          {chartResult.doshas.kalsarpa.description}
                        </p>
                      </div>
                      <div style={{ padding: "0.85rem", backgroundColor: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: "8px" }}>
                        <strong style={{ color: "#92400E" }}>Sade Sati Phase: {chartResult.doshas.sadeSati.phase}</strong>
                        <p style={{ fontSize: "0.8rem", color: "#78350F", margin: "0.3rem 0 0" }}>
                          {chartResult.doshas.sadeSati.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Consultation CTA */}
                  <div style={{ marginTop: "1.5rem", padding: "1.25rem", background: "linear-gradient(135deg, #351044 0%, #240B32 100%)", borderRadius: "10px", color: "#FFFFFF", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                      <h4 style={{ margin: "0 0 0.25rem", color: "#FFFFFF", fontSize: "1.05rem" }}>Want deeper Kundli analysis?</h4>
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "rgba(255,255,255,0.8)" }}>Consult with India&apos;s verified Vedic astrologers via private Chat or Audio Call.</p>
                    </div>
                    <Link href="/astrologers" className="btn btn-gold btn-sm" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>
                      Talk to Astrologer <ArrowRight size={14} />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
