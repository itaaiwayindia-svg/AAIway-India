// Structured editorial copy, program taxonomy, Happython archive metadata, and data helpers.

export const ORGANIZATION = {
  name: "AAIWay India",
  youthWing: "AAIWay Young Entrepreneurs Group (AYEG)",
  city: "Indore, Madhya Pradesh, India",
  domain: "aaiwayindia.in",
  logo: "/media/d0ebaa98-cropped-aaiway-india-logo.jpg",
  flagshipYear: 2027,
  flagshipTitle: "Happython 2027: Healthy Living",
  contactEmail: "it.aaiwayindia@gmail.com",
};

export const HOME_STATS = [
  {
    value: "10",
    suffix: "+",
    label: "Editions of Happython",
    detail: "Continuous annual community and youth innovation cycles since 2018.",
  },
  {
    value: "23",
    suffix: "",
    label: "Programs & Initiatives",
    detail: "Mentorship, startup advisory, senior wellness, and women-led ventures.",
  },
  {
    value: "Indore",
    suffix: "",
    label: "Rooted Locally, Built to Scale",
    detail: "Connecting colleges, mentors, civic partners, and first-time founders.",
  },
];

export const WHAT_WE_DO_PROGRAMS = [
  {
    number: "01",
    slug: "mentorship",
    title: "Mentorship",
    kicker: "Founder Guidance",
    summary:
      "Structured one-on-one and cohort guidance pairing aspiring founders with seasoned operators and domain experts.",
  },
  {
    number: "02",
    slug: "startup-advisory-support",
    title: "Startup Advisory & Support",
    kicker: "Execution Readiness",
    summary:
      "Practical validation, business model refinement, and operational hand-holding from early idea to launch.",
  },
  {
    number: "03",
    slug: "startup-funding",
    title: "Startup Funding",
    kicker: "Capital Access",
    summary:
      "Connecting promising youth and social ventures with pitch readiness, angel networks, and early-stage capital.",
  },
  {
    number: "04",
    slug: "startup-marketing",
    title: "Startup Marketing",
    kicker: "Market Reach",
    summary:
      "Storytelling, positioning, and grassroots distribution support to help purpose-driven products find their audience.",
  },
  {
    number: "05",
    slug: "social-entrepreneurs",
    title: "Social Entrepreneurs",
    kicker: "Community Impact",
    summary:
      "Backing ventures tackling healthcare, nutrition, senior wellness, women's empowerment, and civic resilience.",
  },
  {
    number: "06",
    slug: "mentors",
    title: "Our Mentors",
    kicker: "Advisory Circle",
    summary:
      "Industry leaders, educators, clinicians, and entrepreneurs who volunteer time to guide AYEG cohorts.",
  },
];

export const AYEG_BENEFITS = [
  {
    number: "01",
    title: "Hands-on Happython Sprints",
    description: "Move from community problem statement to tested prototype with mentor checkpoints.",
  },
  {
    number: "02",
    title: "Direct Mentor Access",
    description: "Feedback from practicing founders, healthcare specialists, and business advisors.",
  },
  {
    number: "03",
    title: "Peer Founder Network",
    description: "Collaborate with students and young professionals across Indore's campuses.",
  },
  {
    number: "04",
    title: "Showcase & Recognition",
    description: "Present solutions publicly to civic stakeholders, partners, and prospective backers.",
  },
];

export const HAPPYTHON_EDITIONS = [
  {
    year: 2027,
    slug: "happython-2027",
    theme: "Healthy Living",
    status: "Upcoming Flagship",
    summary:
      "Our flagship 2027 edition uniting youth innovators, wellness practitioners, and community leaders around sustainable daily health.",
  },
  {
    year: 2026,
    slug: "happython-2026-empowering-youth-to-build-nutrition-led-startups-for-a-healthier-society",
    theme: "Nutrition-Led Startups for a Healthier Society",
    status: "2026 Edition",
    summary:
      "Empowering young founders to design accessible, nutrition-first ventures that strengthen everyday family wellbeing.",
  },
  {
    year: 2025,
    slug: "happython-2025",
    theme: "Diabetes Education & Preventive Health",
    status: "2025 Edition",
    summary:
      "Community awareness, practical screening conversations, and youth-led health communication around diabetes prevention.",
  },
  {
    year: 2024,
    slug: "happython-2024",
    theme: "Happython 2024",
    status: "2024 Edition",
    summary:
      "Continuing the annual platform for collaborative civic wellbeing, mentorship, and student entrepreneurship.",
  },
  {
    year: 2023,
    slug: "happython-2023",
    theme: "Health & Wellness for Senior Citizens",
    status: "2023 Edition",
    summary:
      "Dedicated wellness sessions, intergenerational engagement, and active-ageing initiatives for senior citizens.",
  },
  {
    year: 2022,
    slug: "happython-2022",
    theme: "Happython 2022",
    status: "2022 Edition",
    summary:
      "Rebuilding community momentum through collaborative workshops, startup conversations, and grassroots outreach.",
  },
  {
    year: 2021,
    slug: "happython-2021",
    theme: "RaiseHer Awards & Women's Leadership",
    status: "2021 Edition",
    summary:
      "Celebrating women changemakers, entrepreneurs, and community builders through the RaiseHer Awards.",
  },
  {
    year: 2020,
    slug: "our-work",
    theme: "Community Resilience & Outreach",
    status: "2020 Edition",
    summary:
      "Adapting AAIWay's community work to support families, students, and local ecosystems through an unprecedented year.",
  },
  {
    year: 2019,
    slug: "happython-2019",
    theme: "Happython 2019",
    status: "2019 Edition",
    summary:
      "Expanding youth participation and campus partnerships across Indore in the second annual Happython.",
  },
  {
    year: 2018,
    slug: "happython-2018",
    theme: "The Inaugural Happython",
    status: "Inaugural Edition",
    summary:
      "Where the Happython movement began—bringing together citizens, students, and mentors around purposeful action.",
  },
];

// Known partner filename overrides (e.g. legacy numeric filenames from WordPress).
export const KNOWN_PARTNER_NAMES = {
  "1524147058479.jpg": "CloudWiz Consulting",
};

export function extractHtml(record) {
  if (!record || typeof record !== "object") {
    return "";
  }
  return (
    record.html ||
    record.content_html ||
    record.body_html ||
    record.content ||
    ""
  );
}

export function extractText(record) {
  if (!record || typeof record !== "object") {
    return "";
  }
  if (typeof record.excerpt === "string" && record.excerpt.trim()) {
    return record.excerpt.trim();
  }
  if (typeof record.text === "string" && record.text.trim()) {
    return record.text.trim();
  }
  return stripHtml(extractHtml(record));
}

export function stripHtml(html) {
  if (typeof html !== "string" || !html) {
    return "";
  }
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasDevanagari(text) {
  return typeof text === "string" && /[\u0900-\u097F]/.test(text);
}

export function detectLang(record) {
  if (record?.lang === "hi") {
    return "hi";
  }
  const sample = `${record?.title || ""} ${extractText(record).slice(0, 240)}`;
  return hasDevanagari(sample) ? "hi" : "en";
}

export function formatDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") {
    return "";
  }
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) {
    return dateStr;
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(parsed));
}

export function estimateReadingTime(record) {
  const words = stripHtml(extractHtml(record)).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export function normalizeGalleryItem(item, index = 0) {
  if (typeof item === "string") {
    const filename = item.split("/").pop() || `photo-${index + 1}`;
    const label = KNOWN_PARTNER_NAMES[filename] || prettifyFilename(filename);
    return {
      id: `${index}-${filename}`,
      src: item,
      alt: label,
      caption: label,
      category: "Archive",
    };
  }
  const src = item?.src || item?.url || item?.path || "";
  const filename = src.split("/").pop() || `photo-${index + 1}`;
  const cleanName = KNOWN_PARTNER_NAMES[filename] || prettifyFilename(filename);
  return {
    id: item?.id || `${index}-${filename}`,
    src,
    alt: item?.alt || item?.title || item?.caption || cleanName,
    caption: item?.caption || item?.title || cleanName,
    category: item?.category || item?.group || item?.source || "Archive",
    sourceSlug: item?.page_slug || item?.slug || "",
  };
}

export function prettifyFilename(filename) {
  if (!filename) {
    return "AAIWay India";
  }
  const base = filename
    .replace(/^[a-f0-9]{6,10}-/i, "")
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!base || /^\d+$/.test(base)) {
    return "AAIWay India Archive";
  }
  return base.replace(/\b\w/g, (ch) => ch.toUpperCase());
}