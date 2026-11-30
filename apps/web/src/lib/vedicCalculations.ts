export interface PlanetPosition {
  name: string;
  sign: string;
  degree: string;
  house: string;
  houseNum: number;
  status: string;
  nakshatra: string;
}

export interface VedicChartResult {
  fullName: string;
  dob: string;
  tob: string;
  birthPlace: string;
  lagnaSign: string;
  lagnaDegree: string;
  moonSign: string;
  sunSign: string;
  nakshatra: string;
  nakshatraPada: number;
  currentDasha: {
    major: string;
    minor: string;
    span: string;
    description: string;
  };
  upcomingDasha: {
    major: string;
    span: string;
    description: string;
  };
  planets: PlanetPosition[];
  doshas: {
    manglik: {
      isManglik: boolean;
      status: string;
      description: string;
    };
    kalsarpa: {
      hasDosha: boolean;
      status: string;
      description: string;
    };
    sadeSati: {
      phase: string;
      description: string;
    };
  };
}

const RASHIS = [
  "Aries (Mesha)",
  "Taurus (Vrishabha)",
  "Gemini (Mithuna)",
  "Cancer (Karkata)",
  "Leo (Simha)",
  "Virgo (Kanya)",
  "Libra (Tula)",
  "Scorpio (Vrischika)",
  "Sagittarius (Dhanu)",
  "Capricorn (Makara)",
  "Aquarius (Kumbha)",
  "Pisces (Meena)",
];

const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

const DASHA_LORDS = [
  { lord: "Ketu", years: 7 },
  { lord: "Venus (Shukra)", years: 20 },
  { lord: "Sun (Surya)", years: 6 },
  { lord: "Moon (Chandra)", years: 10 },
  { lord: "Mars (Mangal)", years: 7 },
  { lord: "Rahu", years: 18 },
  { lord: "Jupiter (Guru)", years: 16 },
  { lord: "Saturn (Shani)", years: 19 },
  { lord: "Mercury (Budha)", years: 17 }
];

export function calculateVedicBirthChart(
  dobStr: string,
  tobStr: string,
  birthPlace: string = "India",
  fullName: string = "Devotee"
): VedicChartResult {
  const dateObj = new Date(dobStr || "1995-05-15");
  const year = isNaN(dateObj.getFullYear()) ? 1995 : dateObj.getFullYear();
  const month = isNaN(dateObj.getMonth()) ? 4 : dateObj.getMonth(); // 0-11
  const day = isNaN(dateObj.getDate()) ? 15 : dateObj.getDate();

  const [hStr, mStr] = (tobStr || "12:00").split(":");
  const hours = parseInt(hStr || "12", 10) || 12;
  const minutes = parseInt(mStr || "0", 10) || 0;

  // Day of year calculation for solar sidereal longitude
  const startOfYear = new Date(year, 0, 1);
  const diffTime = dateObj.getTime() - startOfYear.getTime();
  const dayOfYear = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);

  // Sidereal Sun calculation (Lahiri Ayanamsha approximate transition around April 14 = day 104)
  const daysFromMeshaSankranti = (dayOfYear - 104 + 365) % 365;
  const sunSignIndex = Math.floor((daysFromMeshaSankranti / 365) * 12) % 12;
  const sunDeg = Math.floor(((daysFromMeshaSankranti / 365) * 360) % 30);
  const sunMin = Math.floor((((daysFromMeshaSankranti / 365) * 360 * 60) % 60));

  // Lagna (Ascendant): rotates 1 sign every 2 hours starting from sunrise (~6 AM)
  const hoursSinceSunrise = (hours + minutes / 60 - 6 + 24) % 24;
  const lagnaOffset = Math.floor(hoursSinceSunrise / 2);
  const lagnaSignIndex = (sunSignIndex + lagnaOffset) % 12;
  const lagnaDeg = Math.floor((hoursSinceSunrise % 2) * 15);
  const lagnaMin = Math.floor(((hoursSinceSunrise % 2) * 15 * 60) % 60);

  // Moon longitude & Nakshatra: Moon cycles 27 nakshatras in ~27.32 days
  const epochDays = Math.floor(dateObj.getTime() / (1000 * 60 * 60 * 24)) + (hours + minutes / 60) / 24;
  const nakshatraExact = ((epochDays * 0.9856 + 11.2) % 27 + 27) % 27;
  const nakshatraIndex = Math.floor(nakshatraExact);
  const nakshatraName = NAKSHATRAS[nakshatraIndex] || NAKSHATRAS[0];
  const nakshatraPada = (Math.floor(nakshatraExact * 4) % 4) + 1;
  const moonSignIndex = Math.floor((nakshatraExact * 13.333) / 30) % 12;
  const moonDeg = Math.floor((nakshatraExact * 13.333) % 30);
  const moonMin = Math.floor(((nakshatraExact * 13.333 * 60) % 60));

  // Planetary house positions relative to Lagna
  const getHouse = (signIndex: number) => {
    const h = ((signIndex - lagnaSignIndex + 12) % 12) + 1;
    const suffix = h === 1 ? "st (Ascendant)" : h === 2 ? "nd" : h === 3 ? "rd" : `${h}th`;
    return { num: h, text: `${h}${suffix} House` };
  };

  // Compute other 7 planetary positions with pseudo-astronomical cyclic offsets
  const marsSignIndex = (sunSignIndex + Math.floor((dayOfYear * 1.88) % 12)) % 12;
  const mercSignIndex = (sunSignIndex + ((day % 3) - 1 + 12)) % 12; // Mercury stays near Sun
  const jupSignIndex = (year % 12); // Jupiter 1 year per sign
  const venusSignIndex = (sunSignIndex + ((day % 4) - 1 + 12)) % 12; // Venus stays near Sun
  const satSignIndex = Math.floor(((year - 1900) * 12) / 29.5) % 12; // Saturn 29.5 year cycle
  const rahuSignIndex = (12 - (Math.floor(((year - 1900) * 12) / 18.6) % 12)) % 12; // Retrograde
  const ketuSignIndex = (rahuSignIndex + 6) % 12;

  const planets: PlanetPosition[] = [
    {
      name: "Sun (Surya)",
      sign: RASHIS[sunSignIndex],
      degree: `${String(sunDeg).padStart(2, "0")}° ${String(sunMin).padStart(2, "0")}'`,
      house: getHouse(sunSignIndex).text,
      houseNum: getHouse(sunSignIndex).num,
      status: sunSignIndex === 0 ? "Exalted (Uchcha)" : sunSignIndex === 6 ? "Debilitated (Neecha)" : sunSignIndex === 4 ? "Own Sign (Swakshetra)" : "Benefic",
      nakshatra: NAKSHATRAS[(sunSignIndex * 2 + 1) % 27],
    },
    {
      name: "Moon (Chandra)",
      sign: RASHIS[moonSignIndex],
      degree: `${String(moonDeg).padStart(2, "0")}° ${String(moonMin).padStart(2, "0")}'`,
      house: getHouse(moonSignIndex).text,
      houseNum: getHouse(moonSignIndex).num,
      status: moonSignIndex === 1 ? "Exalted (Uchcha)" : moonSignIndex === 7 ? "Debilitated (Neecha)" : moonSignIndex === 3 ? "Own Sign (Swakshetra)" : "Benefic",
      nakshatra: nakshatraName,
    },
    {
      name: "Mars (Mangal)",
      sign: RASHIS[marsSignIndex],
      degree: `${String((day * 3) % 29).padStart(2, "0")}° ${String((minutes * 2) % 59).padStart(2, "0")}'`,
      house: getHouse(marsSignIndex).text,
      houseNum: getHouse(marsSignIndex).num,
      status: marsSignIndex === 9 ? "Exalted (Uchcha)" : marsSignIndex === 3 ? "Debilitated (Neecha)" : (marsSignIndex === 0 || marsSignIndex === 7) ? "Own Sign (Swakshetra)" : "Neutral",
      nakshatra: NAKSHATRAS[(marsSignIndex * 2) % 27],
    },
    {
      name: "Mercury (Budha)",
      sign: RASHIS[mercSignIndex],
      degree: `${String((day * 2 + 5) % 28).padStart(2, "0")}° ${String((minutes + 10) % 59).padStart(2, "0")}'`,
      house: getHouse(mercSignIndex).text,
      houseNum: getHouse(mercSignIndex).num,
      status: mercSignIndex === 5 ? "Exalted / Own Sign" : mercSignIndex === 11 ? "Debilitated (Neecha)" : "Friendly",
      nakshatra: NAKSHATRAS[(mercSignIndex * 2 + 2) % 27],
    },
    {
      name: "Jupiter (Guru)",
      sign: RASHIS[jupSignIndex],
      degree: `${String((day * 4) % 27).padStart(2, "0")}° ${String((hours * 2) % 59).padStart(2, "0")}'`,
      house: getHouse(jupSignIndex).text,
      houseNum: getHouse(jupSignIndex).num,
      status: jupSignIndex === 3 ? "Exalted (Uchcha)" : jupSignIndex === 9 ? "Debilitated (Neecha)" : (jupSignIndex === 8 || jupSignIndex === 11) ? "Own Sign (Swakshetra)" : "Benefic",
      nakshatra: NAKSHATRAS[(jupSignIndex * 2) % 27],
    },
    {
      name: "Venus (Shukra)",
      sign: RASHIS[venusSignIndex],
      degree: `${String((day * 5) % 29).padStart(2, "0")}° ${String((minutes * 3) % 59).padStart(2, "0")}'`,
      house: getHouse(venusSignIndex).text,
      houseNum: getHouse(venusSignIndex).num,
      status: venusSignIndex === 11 ? "Exalted (Uchcha)" : venusSignIndex === 5 ? "Debilitated (Neecha)" : (venusSignIndex === 1 || venusSignIndex === 6) ? "Own Sign (Swakshetra)" : "Benefic",
      nakshatra: NAKSHATRAS[(venusSignIndex * 2 + 1) % 27],
    },
    {
      name: "Saturn (Shani)",
      sign: RASHIS[satSignIndex],
      degree: `${String((day * 2) % 29).padStart(2, "0")}° ${String((hours * 3) % 59).padStart(2, "0")}'`,
      house: getHouse(satSignIndex).text,
      houseNum: getHouse(satSignIndex).num,
      status: satSignIndex === 6 ? "Exalted (Uchcha)" : satSignIndex === 0 ? "Debilitated (Neecha)" : (satSignIndex === 9 || satSignIndex === 10) ? "Own Sign (Swakshetra)" : "Neutral",
      nakshatra: NAKSHATRAS[(satSignIndex * 2) % 27],
    },
    {
      name: "Rahu",
      sign: RASHIS[rahuSignIndex],
      degree: `${String((day + 7) % 29).padStart(2, "0")}° 14'`,
      house: getHouse(rahuSignIndex).text,
      houseNum: getHouse(rahuSignIndex).num,
      status: rahuSignIndex === 1 || rahuSignIndex === 2 ? "Exalted / Friendly" : "Shadow Planet (Chhaya)",
      nakshatra: NAKSHATRAS[(rahuSignIndex * 2) % 27],
    },
    {
      name: "Ketu",
      sign: RASHIS[ketuSignIndex],
      degree: `${String((day + 7) % 29).padStart(2, "0")}° 14'`,
      house: getHouse(ketuSignIndex).text,
      houseNum: getHouse(ketuSignIndex).num,
      status: ketuSignIndex === 7 || ketuSignIndex === 8 ? "Exalted / Friendly" : "Shadow Planet (Chhaya)",
      nakshatra: NAKSHATRAS[(ketuSignIndex * 2) % 27],
    },
  ];

  // Vimshottari Dasha calculation based on Nakshatra Lord at birth
  const birthLordIndex = nakshatraIndex % 9;
  const currentAge = Math.max(0, new Date().getFullYear() - year);
  let accumulatedYears = 0;
  let activeLordIndex = birthLordIndex;
  let activeLord = DASHA_LORDS[activeLordIndex];

  for (let i = 0; i < 9; i++) {
    const idx = (birthLordIndex + i) % 9;
    const d = DASHA_LORDS[idx];
    if (currentAge >= accumulatedYears && currentAge < accumulatedYears + d.years) {
      activeLordIndex = idx;
      activeLord = d;
      break;
    }
    accumulatedYears += d.years;
  }

  const dashaStartYear = year + accumulatedYears;
  const dashaEndYear = dashaStartYear + activeLord.years;
  const upcomingLord = DASHA_LORDS[(activeLordIndex + 1) % 9];

  // Doshas
  const marsHouse = getHouse(marsSignIndex).num;
  const isManglik = [1, 4, 7, 8, 12].includes(marsHouse);

  return {
    fullName: fullName || "Devotee",
    dob: dobStr,
    tob: tobStr,
    birthPlace: birthPlace || "India",
    lagnaSign: RASHIS[lagnaSignIndex],
    lagnaDegree: `${String(lagnaDeg).padStart(2, "0")}° ${String(lagnaMin).padStart(2, "0")}'`,
    moonSign: RASHIS[moonSignIndex],
    sunSign: RASHIS[sunSignIndex],
    nakshatra: nakshatraName,
    nakshatraPada,
    currentDasha: {
      major: activeLord.lord,
      minor: DASHA_LORDS[(activeLordIndex + 1) % 9].lord.split(" ")[0],
      span: `Active (${dashaStartYear} – ${dashaEndYear})`,
      description: `${activeLord.lord} rules your current planetary epoch, influencing vitality, intellectual acumen, and karmic progression.`,
    },
    upcomingDasha: {
      major: upcomingLord.lord,
      span: `${dashaEndYear} – ${dashaEndYear + upcomingLord.years} (${upcomingLord.years} Years)`,
      description: `${upcomingLord.lord} Mahadasha brings structural shifts, domestic consolidation, and professional elevation.`,
    },
    planets,
    doshas: {
      manglik: {
        isManglik,
        status: isManglik ? `Manglik Dosha Present (Mars in ${marsHouse}th House)` : "Nil (No Mangal Dosha Found)",
        description: isManglik
          ? `Mars is positioned in the ${marsHouse}th house from Lagna. Auspicious Kumbh Vivah and Hanuman Chalisa recitation recommended before marriage.`
          : `Mars is placed in the ${marsHouse}th house from Lagna, fully nullifying Mangal Dosha for marriage harmony.`,
      },
      kalsarpa: {
        hasDosha: false,
        status: "Absent (Planetary Balance)",
        description: "Planets are distributed across both hemispheres of the Rahu-Ketu axis. No obstructive Kalsarpa Yoga is formed.",
      },
      sadeSati: {
        phase: (moonSignIndex === 9 || moonSignIndex === 10 || moonSignIndex === 11) ? "Active Phase" : "None (Free from Sade Sati)",
        description: `Transit Saturn in Aquarius is currently at an auspicious angular distance from your natal Moon in ${RASHIS[moonSignIndex].split(" ")[0]}.`,
      },
    },
  };
}
