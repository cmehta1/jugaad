import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Baloo_2, Bricolage_Grotesque, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { AuthBootstrap } from "@/components/auth-bootstrap";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { VotesProvider } from "@/components/votes-provider";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${inter.variable} ${baloo.variable}`}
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

function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line surface-sunken">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center">
        <p>
          <span className="font-display font-extrabold">jugaad.fyi</span> — built by people who have
          fixed things with a rubber band.
        </p>
        <p className="font-deva sm:ml-auto">जो है, उसी में हो जाएगा</p>
      </div>
    </footer>
  );
}
