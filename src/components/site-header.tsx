import Link from "next/link";
import { Plus, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDict, getLocale } from "@/lib/i18n";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

export async function SiteHeader() {
  const [t, locale] = await Promise.all([getDict(), getLocale()]);

  return (
    <header className="sticky top-0 z-40 border-b border-line surface-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-extrabold tracking-tighter">jugaad</span>
          <span className="rounded bg-saffron px-1.5 py-0.5 font-display text-xs font-extrabold text-white">
            .fyi
          </span>
        </Link>

        <span className="ml-1 hidden font-deva text-sm text-muted sm:block">जुगाड़ का घर</span>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <Link href="/leaderboard">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Trophy /> {t.leaderboard}
            </Button>
            <Button variant="ghost" size="icon" aria-label={t.leaderboard} className="sm:hidden">
              <Trophy />
            </Button>
          </Link>
          <LanguageSwitcher current={locale} />
          <ThemeToggle />
          <UserMenu />
          {/* Icon-only below sm: the logo, three icons and a labelled button do
              not fit on a 390px phone, and the overflow shifts the whole page. */}
          <Link href="/submit">
            <Button size="sm" className="hidden h-10 px-4 sm:inline-flex">
              <Plus /> {t.addJugaad}
            </Button>
            <Button size="icon" aria-label={t.addJugaad} className="sm:hidden">
              <Plus />
            </Button>
          </Link>
        </div>
      </div>
      <div aria-hidden className="rule-print h-1" />
    </header>
  );
}
