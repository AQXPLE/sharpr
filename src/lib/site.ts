import type { Metadata } from "next";
import { CoreGameId } from "@/lib/types";

export const SITE_NAME = "Daily Benchmark";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sharpr-seven.vercel.app"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Daily Benchmark — Measure your mind against yesterday",
} as const;

export function buildGameMetadata(gameId: CoreGameId): Metadata {
  const seo = GAME_SEO[gameId];
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: `${seo.title} | ${SITE_NAME}`,
      description: seo.description,
      url: seo.path,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.title} | ${SITE_NAME}`,
      description: seo.description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export interface GameFaqItem {
  question: string;
  answer: string;
}

export interface GameSeoConfig {
  id: CoreGameId;
  path: string;
  title: string;
  description: string;
  h1: string;
  paradigm: string;
  whatItMeasures: string;
  scoreRanges: Array<{ label: string; range: string; note: string }>;
  faqs: GameFaqItem[];
  relatedIds: CoreGameId[];
}

export const GAME_SEO: Record<CoreGameId, GameSeoConfig> = {
  "reaction-time": {
    id: "reaction-time",
    path: "/games/reaction-time",
    title: "Reaction Time Test Online — Free Millisecond Reflex Benchmark",
    description:
      "Test your visual reaction time in milliseconds with zero-lag pointer capture. Compare against your own daily baseline and track your reflexes over time.",
    h1: "Reaction Time Test",
    paradigm: "Simple Visuomotor Reaction Time (Donders, 1868)",
    whatItMeasures:
      "This test measures simple visual-to-motor reaction latency: how quickly you notice an unpredictable visual color change and register a tap or keystroke. We capture your response on pointer-down so browser click-release delay does not inflate your score.",
    scoreRanges: [
      {
        label: "Fast",
        range: "160–200 ms",
        note: "Common among well-rested players on wired 120Hz+ displays.",
      },
      {
        label: "Typical Adult",
        range: "210–270 ms",
        note: "Normal visual reaction range on standard 60Hz laptops and phones.",
      },
      {
        label: "Fatigued / High Latency",
        range: "280+ ms",
        note: "Often reflects tiredness, distraction, or Bluetooth/display input lag.",
      },
    ],
    faqs: [
      {
        question: "What is an average human reaction time?",
        answer:
          "For a simple visual stimulus on a computer or phone, most adults average between 210 ms and 270 ms. Display refresh rate, touch-screen polling, and mouse hardware typically add 10–40 ms on top of biological latency.",
      },
      {
        question: "Why does Daily Benchmark track my own baseline instead of strangers?",
        answer:
          "Because hardware and input lag vary widely across devices, comparing your reaction time against your own 7-day and 30-day average on the same device gives a far more honest signal of alertness and fatigue.",
      },
      {
        question: "Can I practice more than once per day?",
        answer:
          "Yes. Your first official attempt each day feeds your daily Brain Score, and unlimited free practice is always open without an account.",
      },
    ],
    relatedIds: ["color-clash", "typing-speed", "visual-memory"],
  },
  "number-memory": {
    id: "number-memory",
    path: "/games/number-memory",
    title: "Number Memory Test — Free Online Digit Span Benchmark",
    description:
      "Test your short-term working memory with our free online digit span test. Memorize numbers flashed for one second as sequences grow by one digit each round.",
    h1: "Number Memory Test",
    paradigm: "Forward Digit Span (Jacobs, 1887; Miller, 1956)",
    whatItMeasures:
      "Number Memory adapts the classic forward digit span task from experimental psychology. A random numerical string flashes for one second and disappears; each correct recall adds one more digit, testing how much information your phonological working memory can hold before the trace decays.",
    scoreRanges: [
      {
        label: "Baseline",
        range: "5–6 digits",
        note: "Comfortable starting span without deliberate chunking strategies.",
      },
      {
        label: "Typical Adult",
        range: "7–9 digits",
        note: "Aligns with classic working-memory capacity around 7 ± 2 items.",
      },
      {
        label: "Strong Chunking",
        range: "10+ digits",
        note: "Typically achieved by grouping digits into 3- or 4-number rhythmic chunks.",
      },
    ],
    faqs: [
      {
        question: "How many digits can the average person remember?",
        answer:
          "Most adults recall between 7 and 9 digits on a forward digit span task, though grouping digits into chunks (similar to phone numbers) can extend recall further.",
      },
      {
        question: "Why does the number only show for one second?",
        answer:
          "A brief fixed exposure prevents passive re-reading and isolates immediate working-memory encoding rather than long-term study.",
      },
      {
        question: "Can I use my keyboard or phone keypad?",
        answer:
          "Yes. Desktop players can type directly with their keyboard and press Enter, while mobile players can use the built-in on-screen number pad without triggering an intrusive system keyboard.",
      },
    ],
    relatedIds: ["visual-memory", "speed-math", "reaction-time"],
  },
  "visual-memory": {
    id: "visual-memory",
    path: "/games/visual-memory",
    title: "Visual Memory Test — Online Spatial Grid Recall Benchmark",
    description:
      "Measure your visuospatial working memory with our free online Visual Memory test. Watch tiles flash and recreate the pattern as grids expand from 3x3 to 7x7.",
    h1: "Visual Memory Test",
    paradigm: "Corsi Block-Tapping & Spatial Matrix Recall (Corsi, 1972)",
    whatItMeasures:
      "Visual Memory evaluates visuospatial working memory: your ability to capture a brief geometric layout in a single glance and reconstruct tile coordinates from memory. Grids scale from 3x3 warmups up to dense 7x7 matrices with three hearts per run.",
    scoreRanges: [
      {
        label: "Warmup",
        range: "Levels 1–5",
        note: "3x3 and 4x4 grids establishing your baseline spatial recall.",
      },
      {
        label: "Typical Adult",
        range: "Levels 6–10",
        note: "4x4 to 5x5 matrices requiring holistic shape grouping.",
      },
      {
        label: "High Spatial Span",
        range: "Levels 11+",
        note: "Dense 6x6 and 7x7 patterns recalled cleanly under three-heart limits.",
      },
    ],
    faqs: [
      {
        question: "What does the Visual Memory test measure?",
        answer:
          "It measures visuospatial working memory — the mental sketchpad your brain uses to hold shapes, layouts, and spatial positions without relying on verbal labels.",
      },
      {
        question: "How do players reach higher grid levels?",
        answer:
          "Instead of memorizing individual tile coordinates, strong performers group lit tiles into familiar silhouettes (L-shapes, diagonals, or clusters) during the flash.",
      },
      {
        question: "Does Visual Memory count toward my daily Brain Score?",
        answer:
          "Yes. Your first official run each day feeds into your composite Brain Score, and you can practice freely afterward.",
      },
    ],
    relatedIds: ["number-memory", "reaction-time", "color-clash"],
  },
  "typing-speed": {
    id: "typing-speed",
    path: "/games/typing-speed",
    title: "Typing Speed Test — Free 15s, 30s, 60s & 120s WPM Benchmark",
    description:
      "Check your live words per minute (WPM) and typing accuracy with clean 15s, 30s, 60s, and 120s word streams. Track your daily typing speed over time.",
    h1: "Typing Speed Test",
    paradigm: "Timed Motor Fluency & Lexical Processing",
    whatItMeasures:
      "Typing Speed measures sustained visuomotor fluency and accuracy across clean English word streams. Standard net WPM counts every five correct characters (including spaces) as one word, ensuring speed only counts when paired with accuracy.",
    scoreRanges: [
      {
        label: "Everyday",
        range: "35–55 WPM",
        note: "Typical casual computer typing speed with high accuracy.",
      },
      {
        label: "Proficient",
        range: "60–85 WPM",
        note: "Common among touch typists, writers, and software engineers.",
      },
      {
        label: "Fast",
        range: "90+ WPM",
        note: "High-fluency touch typing with minimal backspace corrections.",
      },
    ],
    faqs: [
      {
        question: "How is WPM calculated?",
        answer:
          "Net Words Per Minute (WPM) takes your total correctly typed characters divided by 5, normalized to a 60-second window. Correctly completed words lock cleanly while typos can be backspaced and fixed.",
      },
      {
        question: "Which duration counts for the official daily Brain Score?",
        answer:
          "The 30-second test is the official daily benchmark so every day's score is directly comparable. You can also practice freely in 15s, 60s, or 120s modes.",
      },
      {
        question: "Does the timer start immediately?",
        answer:
          "No. The countdown begins on your very first keystroke so you can settle your hands before starting.",
      },
    ],
    relatedIds: ["reaction-time", "speed-math", "color-clash"],
  },
  "color-clash": {
    id: "color-clash",
    path: "/games/color-clash",
    title: "Stroop Test Online (Color Clash) — Free Cognitive Control Benchmark",
    description:
      "Take a free 30s or 60s online Stroop test. Match the ink color—not the word written—to benchmark selective attention and cognitive inhibition.",
    h1: "Stroop Test: Color Clash",
    paradigm: "Stroop Color-Word Interference (Stroop, 1935)",
    whatItMeasures:
      "Color Clash is a rapid-fire online Stroop test. Because reading words is an automatic habit, identifying the ink color when the word spells a different color forces your brain to inhibit the automatic reading response and engage executive attention.",
    scoreRanges: [
      {
        label: "Steady",
        range: "12–19 matches (30s)",
        note: "Careful accuracy while resisting color-word interference.",
      },
      {
        label: "Sharp",
        range: "20–29 matches (30s)",
        note: "Strong selective attention and quick switching under pressure.",
      },
      {
        label: "High Control",
        range: "30+ matches (30s)",
        note: "Rapid, low-error inhibition sustained across the full 30-second sprint.",
      },
    ],
    faqs: [
      {
        question: "What is the Stroop effect?",
        answer:
          "First published by John Ridley Stroop in 1935, the Stroop effect demonstrates the measurable delay and interference that happens when the meaning of a color word conflicts with the color of the ink it is printed in.",
      },
      {
        question: "How do I play Color Clash?",
        answer:
          "Ignore what the word says and select the button matching the ink color of the text. You can tap on mobile or use keys 1–4 on desktop.",
      },
      {
        question: "Is this a clinical ADHD or medical test?",
        answer:
          "No. While it adapts a well-known experimental psychology task, Daily Benchmark is a personal self-tracking tool and is not a medical or clinical diagnostic.",
      },
    ],
    relatedIds: ["reaction-time", "speed-math", "visual-memory"],
  },
  "speed-math": {
    id: "speed-math",
    path: "/games/speed-math",
    title: "Speed Math Test — Free Mental Arithmetic Benchmark Online",
    description:
      "Benchmark your mental arithmetic speed against a 30s, 60s, or 90s clock with instant auto-advance on exact answers. Track your daily calculation pace.",
    h1: "Speed Math Test",
    paradigm: "Rapid Mental Arithmetic & Processing Speed",
    whatItMeasures:
      "Speed Math tests rapid numerical retrieval and working-memory manipulation across addition, subtraction, multiplication, and division. Answers advance automatically the moment you enter the exact digits, removing Enter-key friction.",
    scoreRanges: [
      {
        label: "Warmup",
        range: "8–14 solved (30s)",
        note: "Steady mental calculation pace around 2–3 seconds per problem.",
      },
      {
        label: "Brisk",
        range: "15–23 solved (30s)",
        note: "Fluid arithmetic recall with minimal hesitation on multi-digit pairs.",
      },
      {
        label: "Rapid",
        range: "24+ solved (30s)",
        note: "Sub-1.3 second average pace across mixed operations.",
      },
    ],
    faqs: [
      {
        question: "Do I need to press Enter after typing each answer?",
        answer:
          "No. Correct answers submit and advance to the next equation automatically the instant you enter the final digit.",
      },
      {
        question: "Which duration is used for today's official Brain Score?",
        answer:
          "The 30-second sprint is today's official benchmark. You can also switch to 60s or 90s for unlimited free endurance practice.",
      },
      {
        question: "What operations appear in Speed Math?",
        answer:
          "Problems mix clean whole-number addition, subtraction, multiplication, and exact integer division designed for quick mental calculation.",
      },
    ],
    relatedIds: ["number-memory", "color-clash", "typing-speed"],
  },
};

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          "Free daily cognitive tests for reaction time, number memory, visual memory, typing speed, Stroop focus, and speed math. Track your own progress against yesterday.",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/icon-512.png`,
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: SITE_NAME,
        url: SITE_URL,
        description:
          "Free daily cognitive benchmark web app featuring six two-minute tests (Reaction Time, Number Memory, Visual Memory, Typing Speed, Color Clash Stroop Test, and Speed Math) combined into a personal daily Brain Score.",
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        image: `${SITE_URL}/og-image.png`,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Reaction Time Test (millisecond visuomotor speed)",
          "Number Memory Test (expanding forward digit span)",
          "Visual Memory Test (growing spatial grid recall)",
          "Typing Speed Test (15s, 30s, 60s, and 120s WPM & accuracy)",
          "Color Clash (Stroop color-word interference focus test)",
          "Speed Math (timed mental arithmetic sprint)",
          "Personal 30-day Brain Score logbook and daily streak tracking",
        ],
      },
    ],
  };
}

export function buildGameJsonLd(gameId: CoreGameId) {
  const cfg = GAME_SEO[gameId];
  const url = `${SITE_URL}${cfg.path}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: `${cfg.h1} — ${SITE_NAME}`,
        url,
        description: cfg.description,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: cfg.h1,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: cfg.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.answer,
          },
        })),
      },
    ],
  };
}
