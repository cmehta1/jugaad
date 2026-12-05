import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import {
  Baloo_2,
  Bricolage_Grotesque,
  Inter,
  Noto_Sans_Bengali,
  Noto_Sans_Gujarati,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
} from "next/font/google";
import { Toaster } from "sonner";
import { AuthBootstrap } from "@/components/auth-bootstrap";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { VotesProvider } from "@/components/votes-provider";
import { getDict, getLocale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/**
 * Baloo 2 covers Latin and Devanagari, which is Hindi and Marathi. Bengali,
 * Tamil, Telugu and Gujarati are separate scripts with no glyphs in any face
 * the site already loads, so without these they fall back to whatever the OS
 * has — a different weight and colour mid-page.
 *
 * Declaring them costs nothing when unused: next/font self-hosts and the
 * browser only downloads a face that rendered text actually needs.
 */
const notoBengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap" });
const notoTamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", display: "swap" });
const notoTelugu = Noto_Sans_Telugu({ subsets: ["telugu"], variable: "--font-telugu", display: "swap" });
const notoGujarati = Noto_Sans_Gujarati({ subsets: ["gujarati"], variable: "--font-gujarati", display: "swap" });

const baloo = Baloo_2({
  subsets: ["latin", "devanagari"],
  weight: ["600", "700"],
  variable: "--font-baloo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Jugaad.fyi — every Indian problem already has a desi fix",
    template: "%s · Jugaad.fyi",
  },
  description:
    "A crowdsourced collection of Indian jugaads. Search by the problem you are facing — power cut, leaking tap, mosquito, petrol khatam — and get the fix people actually use at home.",
  keywords: ["jugaad", "indian hacks", "desi jugaad", "life hacks india", "frugal innovation"],
  openGraph: {
    type: "website",
    siteName: "Jugaad.fyi",
    title: "Jugaad.fyi — every Indian problem already has a desi fix",
    description: "Search by problem. Get the jugaad. Share it on WhatsApp.",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image", title: "Jugaad.fyi", description: "Har mushkil ka desi hal." },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffcf5" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0b22" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${inter.variable} ${baloo.variable} ${notoBengali.variable} ${notoTamil.variable} ${notoTelugu.variable} ${notoGujarati.variable}`}
      data-locale={locale}
    >
      <body>
        <ThemeProvider>
          <VotesProvider>
            {/* Reads search params, so it must not block static rendering. */}
            <Suspense fallback={null}>
              <AuthBootstrap />
            </Suspense>
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
            <Toaster position="bottom-center" richColors />
          </VotesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

/** Where to find the person who built this. */
const SOCIALS = [
  { href: "https://chetas.dev/", label: "Portfolio", handle: "chetas.dev", icon: GlobeIcon },
  { href: "https://www.linkedin.com/in/chetasmehta", label: "LinkedIn", handle: "chetasmehta", icon: LinkedInIcon },
  { href: "https://x.com/chetas2", label: "X", handle: "@chetas2", icon: XIcon },
];

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="size-4">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.4 8.65 21 11.1 21 14.3V21h-4v-6c0-1.43-.03-3.27-2-3.27-2 0-2.3 1.56-2.3 3.17V21H9z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <path d="M17.53 3h3.02l-6.6 7.54L21.75 21h-6.06l-4.75-6.2L5.5 21H2.47l7.06-8.07L2.25 3h6.22l4.29 5.67L17.53 3zm-1.06 16.2h1.67L7.6 4.71H5.8l10.67 14.49z" />
    </svg>
  );
}

async function SiteFooter() {
  const t = await getDict();

  return (
    <footer className="mt-20 border-t border-line surface-sunken">
      <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-muted">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p>
            <span className="font-display font-extrabold">jugaad.fyi</span> — {t.footerLine}
          </p>
          <p className="font-deva sm:ml-auto">जो है, उसी में हो जाएगा</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="font-semibold">
            {t.builtBy} <span className="text-[var(--text)]">Chetas Mehta</span>
          </p>
          <ul className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {SOCIALS.map(({ href, label, handle, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  // noreferrer alongside noopener: the tab this opens should not
                  // be told where its visitor came from.
                  rel="me noopener noreferrer"
                  aria-label={`${label}: ${handle}`}
                  className="surface-raised inline-flex min-h-9 items-center gap-2 rounded-full border border-line px-3 font-semibold transition-colors hover:border-saffron hover:text-saffron"
                >
                  <Icon />
                  <span>{handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
