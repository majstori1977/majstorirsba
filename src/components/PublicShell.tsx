import { Link, useRouterState } from "@tanstack/react-router";
import { Home, FileText, Users, Clock } from "lucide-react";
import type { ReactNode } from "react";

interface PublicShellProps {
  title: string;
  children: ReactNode;
}

export function PublicShell({ title, children }: PublicShellProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isHome = pathname === "/";
  const isServices = pathname.startsWith("/usluge");
  const isProviders = pathname.startsWith("/izvodjaci");
  const isEmergency = pathname.startsWith("/hitne-intervencije");

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <aside className="flex w-full flex-col bg-sidebar px-3 py-3 text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:px-4 md:py-5">
        <Link
          to="/"
          className="flex items-center justify-center border-b border-sidebar-border pb-3.5 md:mb-5"
        >
          <img
            src="/logo.png"
            alt="Majstori.rs.ba"
            width={1920}
            height={640}
            className="h-auto w-full max-w-[200px] object-contain"
          />
        </Link>

        <div className="hidden px-2 pb-1.5 text-[10px] font-semibold tracking-widest uppercase text-sidebar-foreground/55 md:block">
          Glavni meni
        </div>

        <nav className="mt-2 flex flex-wrap gap-1.5 md:mt-0 md:flex-col md:gap-1" aria-label="Glavna navigacija">
          <Link
            to="/"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isHome
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Početna</span>
          </Link>
          <Link
            to="/usluge"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isServices
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span>Katalog usluga</span>
          </Link>
          <Link
            to="/izvodjaci"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isProviders
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>Izvođači</span>
          </Link>
          <Link
            to="/hitne-intervencije"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isEmergency
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>Hitne intervencije 0–24</span>
          </Link>
        </nav>

        <div className="mt-auto hidden border-t border-sidebar-border pt-3 text-[11px] text-sidebar-foreground/55 md:block">
          www.majstori.rs.ba
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-5 md:px-7">
          <div className="truncate font-display text-base font-semibold text-primary">{title}</div>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            220 usluga • 4 kategorije
          </span>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-7 md:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}