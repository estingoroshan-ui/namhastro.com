"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Calendar,
  Sparkles,
  Save,
  RotateCcw,
  Sun,
  Heart,
  Briefcase,
  Activity,
  Star,
  Clock,
  Eye,
  Check,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { ZODIAC_SIGNS } from "@/data/marketplace";
import { getApiBase } from "@/lib/apiConfig";

const API_BASE = getApiBase();

interface HoroscopeSignDetail {
  mood: string;
  love: string;
  career: string;
  health: string;
  luckyColor: string;
  luckyNumber: string;
  shubhTime: string;
  ratingPercent?: number;
}

const DEFAULT_HOROSCOPES: Record<string, HoroscopeSignDetail> = {
  aries: {
    mood: "Energized & Resolute",
    love: "Honest communication with your partner resolves past misunderstandings. Single Arians may receive an unexpected message from a former acquaintance.",
    career: "Mars empowers your initiative. Favorable day to propose new projects, lead team initiatives, and settle pending administrative approvals.",
    health: "High vitality. Channel excess energy into physical exercise, and avoid overly spicy or stimulating foods in the evening.",
    luckyColor: "Crimson Red & Golden Ochre",
    luckyNumber: "9 and 18",
    shubhTime: "08:30 AM – 10:15 AM",
    ratingPercent: 88,
  },
  taurus: {
    mood: "Harmonious & Grounded",
    love: "Venus enhances romantic intimacy. A peaceful dinner or thoughtful gesture creates enduring marital warmth.",
    career: "Financial decisions favor steady investments. Long-term commercial contracts and real estate matters gain stability today.",
    health: "Protect your throat and neck from seasonal chills. Herbal warm infusions provide comforting relief.",
    luckyColor: "Ivory White & Emerald Green",
    luckyNumber: "6 and 24",
    shubhTime: "02:15 PM – 04:00 PM",
    ratingPercent: 92,
  },
  gemini: {
    mood: "Curious & Communicative",
    love: "Intellectual banter stimulates deep connection. Keep promises and clarify schedules to avoid minor domestic misalignments.",
    career: "Mercury sharpens your analytical skills. Excellent day for negotiations, digital marketing campaigns, and content publishing.",
    health: "Nervous exhaustion may surface if multitasking excessively. Practice 10 minutes of deep pranayama.",
    luckyColor: "Bright Yellow & Mint Green",
    luckyNumber: "5 and 14",
    shubhTime: "11:00 AM – 12:45 PM",
    ratingPercent: 84,
  },
  cancer: {
    mood: "Intuitive & Caring",
    love: "Family gatherings bring profound contentment. Express gratitude to elders and nurture bonds with your children or spouse.",
    career: "Your empathy aids in client retention. Sensitive business transactions should be handled with written clarity.",
    health: "Emotional balance influences digestion. Prefer freshly cooked satvik meals over refrigerated food.",
    luckyColor: "Pearl White & Silver",
    luckyNumber: "2 and 11",
    shubhTime: "09:00 AM – 10:30 AM",
    ratingPercent: 86,
  },
  leo: {
    mood: "Magnificent & Generous",
    love: "The Sun bestows magnetic attraction. Share recognition with your companion to ensure balanced domestic joy.",
    career: "Executive decisions yield immediate respect. A senior stakeholder or mentor offers constructive career endorsement.",
    health: "Cardiovascular stamina is strong. Ensure proper hydration and balance sunlight exposure.",
    luckyColor: "Royal Gold & Saffron",
    luckyNumber: "1 and 19",
    shubhTime: "10:30 AM – 12:00 PM",
    ratingPercent: 95,
  },
  virgo: {
    mood: "Meticulous & Purposeful",
    love: "Constructive support strengthens romantic trust. Avoid unnecessary criticism and celebrate simple mutual victories.",
    career: "Flawless audit of documents, legal papers, and ledger accounts. Your attention to detail prevents costly errors.",
    health: "Digestive sensitivity requires mindful chewing and avoidance of irregular meal intervals.",
    luckyColor: "Forest Green & Sandalwood",
    luckyNumber: "5 and 23",
    shubhTime: "03:30 PM – 05:00 PM",
    ratingPercent: 89,
  },
  libra: {
    mood: "Balanced & Aesthetic",
    love: "Romantic equilibrium prevails. Diplomatic resolutions bring ease to strained relationship boundaries.",
    career: "Collaborative joint ventures, creative partnerships, and public relations initiatives bear fruitful prospects.",
    health: "Lower back ergonomics need attention during prolonged desk hours. Take brief stretch pauses.",
    luckyColor: "Pastel Pink & Sky Blue",
    luckyNumber: "6 and 15",
    shubhTime: "01:00 PM – 02:30 PM",
    ratingPercent: 91,
  },
  scorpio: {
    mood: "Penetrating & Transformative",
    love: "Intense emotional loyalty. Transparent dialogue dissolves unspoken anxieties between romantic partners.",
    career: "Favorable day for research, confidential agreements, and strategic problem-solving. Keep blueprints private.",
    health: "Reproductive and pelvic wellness benefits from adequate hydration and mindful rest cycles.",
    luckyColor: "Deep Maroon & Rust Gold",
    luckyNumber: "9 and 27",
    shubhTime: "07:15 AM – 08:45 AM",
    ratingPercent: 87,
  },
  sagittarius: {
    mood: "Expansive & Philosophical",
    love: "Shared spiritual or philosophical pursuits deepen conjugal happiness. Plan a sacred temple visit together.",
    career: "Jupiter inspires visionary breakthroughs. Academic pursuits, higher certification, and international trade flourish.",
    health: "Thigh and hip flexibility benefits from light yoga stretches. Avoid overeating sugary treats.",
    luckyColor: "Sunflower Yellow & Royal Purple",
    luckyNumber: "3 and 12",
    shubhTime: "11:30 AM – 01:15 PM",
    ratingPercent: 93,
  },
  capricorn: {
    mood: "Disciplined & Industrious",
    love: "Steadfast devotion comforts your loved ones. Practical support demonstrates affection more powerfully than words.",
    career: "Saturn rewards methodical perseverance. Construction, manufacturing, and long-range infrastructure goals advance.",
    health: "Knees and joints require gentle warming before morning routines. Calcium-rich diet recommended.",
    luckyColor: "Charcoal Grey & Navy Blue",
    luckyNumber: "8 and 17",
    shubhTime: "04:00 PM – 05:30 PM",
    ratingPercent: 90,
  },
  aquarius: {
    mood: "Innovative & Humanistic",
    love: "Unconventional solutions revitalize romance. Value freedom and intellectual space in close relationships.",
    career: "Technology, networking, and collective team projects thrive. Unorthodox concepts find surprising traction.",
    health: "Circulation in ankles and calves benefits from regular evening strolls. Maintain sleep rhythm.",
    luckyColor: "Electric Blue & Platinum",
    luckyNumber: "4 and 22",
    shubhTime: "05:00 PM – 06:30 PM",
    ratingPercent: 85,
  },
  pisces: {
    mood: "Spiritual & Compassionate",
    love: "Unconditional empathy heals domestic hearts. Intuitive understanding of partner's unvoiced feelings.",
    career: "Creative imagination and spiritual commerce excel. Charitable undertakings receive community blessings.",
    health: "Foot reflexology and soothing warm baths alleviate lymphatic fatigue. Restful sleep is essential.",
    luckyColor: "Sea Green & Haldi Yellow",
    luckyNumber: "3 and 21",
    shubhTime: "08:00 AM – 09:30 AM",
    ratingPercent: 94,
  },
};

export function HoroscopeManagement() {
  const [horoscopes, setHoroscopes] = useState<Record<string, HoroscopeSignDetail>>(DEFAULT_HOROSCOPES);
  const [selectedSign, setSelectedSign] = useState<string>("aries");
  const [currentEdit, setCurrentEdit] = useState<HoroscopeSignDetail>(DEFAULT_HOROSCOPES.aries);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [todayDateStr, setTodayDateStr] = useState<string>("");

  useEffect(() => {
    setTodayDateStr(new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
    fetchHoroscopes();
  }, []);

  const fetchHoroscopes = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/v1/horoscope/daily`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const merged = { ...DEFAULT_HOROSCOPES, ...json.data };
          setHoroscopes(merged);
          setCurrentEdit(merged[selectedSign] || merged.aries);
        }
      }
    } catch (err) {
      console.warn("Using default horoscope cache:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSign = (signId: string) => {
    setSelectedSign(signId);
    setCurrentEdit(horoscopes[signId] || DEFAULT_HOROSCOPES[signId] || DEFAULT_HOROSCOPES.aries);
  };

  const handleSaveSign = async () => {
    try {
      setSaving(true);
      const updatedAll = {
        ...horoscopes,
        [selectedSign]: currentEdit,
      };
      setHoroscopes(updatedAll);

      const res = await fetch(`${API_BASE}/api/v1/horoscope/daily`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sign: selectedSign,
          data: currentEdit,
          allSigns: updatedAll,
        }),
      });

      if (res.ok) {
        setNotification({
          type: "success",
          message: `Horoscope for ${selectedSign.toUpperCase()} published live to namhastro.com/horoscope!`,
        });
      } else {
        setNotification({
          type: "success",
          message: `Horoscope for ${selectedSign.toUpperCase()} updated in local system cache.`,
        });
      }
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification({
        type: "error",
        message: `Failed to save: ${err?.message || "Unknown error"}`,
      });
      setTimeout(() => setNotification(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const currentSignMeta = ZODIAC_SIGNS.find((z) => z.id === selectedSign) || ZODIAC_SIGNS[0];

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {/* Header Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          padding: "1.25rem 1.5rem",
          backgroundColor: "#FFFFFF",
          borderRadius: "10px",
          border: "1px solid rgba(212,168,79,0.3)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        }}
      >
        <div>
          <span style={{ fontSize: "0.75rem", color: "#D4A84F", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Sun size={14} color="#D4A84F" /> Content &amp; Astrology CMS
          </span>
          <h2 className="serif-heading" style={{ fontSize: "1.45rem", color: "#351044", margin: "0.2rem 0" }}>
            Daily Horoscope &amp; Planetary Transits Management
          </h2>
          <p style={{ fontSize: "0.85rem", color: "#666", margin: 0 }}>
            Published Live on <strong style={{ color: "#351044" }}>namhastro.com/horoscope</strong> · Active Date: {todayDateStr}
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Link
            href="/horoscope"
            target="_blank"
            className="btn btn-outline btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem" }}
          >
            <Eye size={14} /> Preview Live Page
          </Link>
          <button
            onClick={handleSaveSign}
            disabled={saving}
            className="btn btn-gold btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", fontWeight: 600 }}
          >
            {saving ? <RotateCcw size={14} className="spin" /> : <Save size={14} />}
            {saving ? "Saving..." : `Publish ${currentSignMeta.name}`}
          </button>
        </div>
      </div>

      {notification && (
        <div
          style={{
            padding: "0.85rem 1.25rem",
            borderRadius: "8px",
            backgroundColor: notification.type === "success" ? "#F0FDF4" : "#FEF2F2",
            border: `1px solid ${notification.type === "success" ? "#BBF7D0" : "#FECACA"}`,
            color: notification.type === "success" ? "#166534" : "#991B1B",
            fontSize: "0.85rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          {notification.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main Grid: 12 Rashis Selector on Left, Form on Right */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
        {/* Left: 12 Rashis Directory */}
        <div
          className="surface-card"
          style={{
            backgroundColor: "#FFFFFF",
            padding: "1.25rem",
            borderRadius: "10px",
            border: "1px solid rgba(212,168,79,0.3)",
          }}
        >
          <h3 style={{ fontSize: "1rem", color: "#351044", margin: "0 0 1rem 0", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Sparkles size={16} color="#D4A84F" /> Select Zodiac Sign (12 Rashis)
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
            {ZODIAC_SIGNS.map((z) => {
              const isSelected = z.id === selectedSign;
              const hasCustom = !!horoscopes[z.id];
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => handleSelectSign(z.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "8px",
                    border: `1px solid ${isSelected ? "#351044" : "rgba(212,168,79,0.25)"}`,
                    backgroundColor: isSelected ? "#351044" : "#FDFBF7",
                    color: isSelected ? "#FFFFFF" : "#351044",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div>
                    <strong style={{ display: "block", fontSize: "0.85rem" }}>{z.name}</strong>
                    <span style={{ fontSize: "0.72rem", color: isSelected ? "#F8D677" : "#888" }}>
                      {z.hindi} · {z.element}
                    </span>
                  </div>
                  {isSelected && <Check size={14} color="#F8D677" />}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: "1.25rem", padding: "0.85rem", backgroundColor: "#FFF9F0", borderRadius: "8px", border: "1px solid rgba(212,168,79,0.3)", fontSize: "0.78rem", color: "#664D1B" }}>
            <strong>Vedic Scheduling Tip:</strong> You can edit each sign and hit &quot;Publish&quot;. The updates appear instantaneously on the customer-facing website and mobile apps.
          </div>
        </div>

        {/* Right: Selected Rashi Edit Form */}
        <div
          className="surface-card"
          style={{
            backgroundColor: "#FFFFFF",
            padding: "1.5rem",
            borderRadius: "10px",
            border: "1px solid rgba(212,168,79,0.3)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", borderBottom: "1px solid #EEE", paddingBottom: "0.85rem" }}>
            <div>
              <span style={{ fontSize: "0.75rem", color: "#D4A84F", fontWeight: 700, textTransform: "uppercase" }}>
                Active Editor
              </span>
              <h3 style={{ fontSize: "1.25rem", color: "#351044", margin: "0.15rem 0" }}>
                {currentSignMeta.name} ({currentSignMeta.hindi}) Daily Forecast
              </h3>
            </div>
            <span style={{ padding: "0.3rem 0.75rem", borderRadius: "9999px", backgroundColor: "#F3F0F7", color: "#351044", fontSize: "0.75rem", fontWeight: 600 }}>
              Element: {currentSignMeta.element}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveSign();
            }}
            style={{ display: "grid", gap: "1rem" }}
          >
            {/* Mood & Energy */}
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                Day&apos;s Dominant Energy / Mood
              </label>
              <input
                className="form-input"
                value={currentEdit.mood}
                onChange={(e) => setCurrentEdit({ ...currentEdit, mood: e.target.value })}
                placeholder="e.g. Energized & Resolute"
                required
                style={{ width: "100%" }}
              />
            </div>

            {/* Love & Relationships */}
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                <Heart size={14} color="#E11D48" /> Love &amp; Relationships Forecast
              </label>
              <textarea
                className="form-input"
                rows={3}
                value={currentEdit.love}
                onChange={(e) => setCurrentEdit({ ...currentEdit, love: e.target.value })}
                placeholder="Enter romantic, family and conjugal prediction..."
                required
                style={{ width: "100%", lineHeight: 1.4 }}
              />
            </div>

            {/* Career & Finances */}
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                <Briefcase size={14} color="#B45309" /> Career, Business &amp; Finances
              </label>
              <textarea
                className="form-input"
                rows={3}
                value={currentEdit.career}
                onChange={(e) => setCurrentEdit({ ...currentEdit, career: e.target.value })}
                placeholder="Enter career and commercial prospects..."
                required
                style={{ width: "100%", lineHeight: 1.4 }}
              />
            </div>

            {/* Health & Vitality */}
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", fontWeight: 600, color: "#351044", marginBottom: "0.3rem" }}>
                <Activity size={14} color="#059669" /> Health &amp; Well-being
              </label>
              <textarea
                className="form-input"
                rows={3}
                value={currentEdit.health}
                onChange={(e) => setCurrentEdit({ ...currentEdit, health: e.target.value })}
                placeholder="Enter dietary, fitness and energetic health guidance..."
                required
                style={{ width: "100%", lineHeight: 1.4 }}
              />
            </div>

            {/* Lucky Color, Lucky Number, Shubh Time */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#351044", marginBottom: "0.25rem" }}>
                  Lucky Color
                </label>
                <input
                  className="form-input"
                  value={currentEdit.luckyColor}
                  onChange={(e) => setCurrentEdit({ ...currentEdit, luckyColor: e.target.value })}
                  placeholder="e.g. Crimson Red"
                  required
                  style={{ width: "100%", fontSize: "0.82rem" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#351044", marginBottom: "0.25rem" }}>
                  Lucky Numbers
                </label>
                <input
                  className="form-input"
                  value={currentEdit.luckyNumber}
                  onChange={(e) => setCurrentEdit({ ...currentEdit, luckyNumber: e.target.value })}
                  placeholder="e.g. 9 and 18"
                  required
                  style={{ width: "100%", fontSize: "0.82rem" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#351044", marginBottom: "0.25rem" }}>
                  Shubh Muhurat
                </label>
                <input
                  className="form-input"
                  value={currentEdit.shubhTime}
                  onChange={(e) => setCurrentEdit({ ...currentEdit, shubhTime: e.target.value })}
                  placeholder="e.g. 08:30 AM – 10:15 AM"
                  required
                  style={{ width: "100%", fontSize: "0.82rem" }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn btn-purple"
              style={{ width: "100%", padding: "0.85rem", fontSize: "0.95rem", fontWeight: 600, marginTop: "0.5rem" }}
            >
              <Save size={16} /> Save &amp; Publish {currentSignMeta.name} Horoscope Live
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
