"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2, Trophy, Presentation, Users } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { BrandLogo } from "@/components/brand-logo";

const protectedLinks = [
  { href: "/dashboard/contests", label: "Contests", icon: Trophy },
  { href: "/dashboard/sessions", label: "Sessions", icon: Presentation },
  { href: "/dashboard/codefied-26-2", label: "Codefied 26.2", icon: Code2 },
];

export function PublicSiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const destination = user ? "/dashboard" : `/login?next=${encodeURIComponent(pathname || "/")}`;

  return (
    <div className="public-site">
      <header className="public-topbar">
        <div className="public-topbar-inner">
          <Link href="/" className="brand public-brand" aria-label="Knuth Programming Hub home">
            <BrandLogo className="brand-logo-nav" />
          </Link>
          <nav className="public-nav" aria-label="Main navigation">
            <Link href="/" className={`public-nav-link${pathname === "/" || pathname === "/about" ? " public-nav-active" : ""}`}>About</Link>
            {protectedLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={`public-nav-link${pathname.startsWith(href) ? " public-nav-active" : ""}`}>
                <Icon size={15} aria-hidden="true" />{label}
              </Link>
            ))}
            <Link href="/team" className={`public-nav-link${pathname.startsWith("/team") ? " public-nav-active" : ""}`}>
              <Users size={15} aria-hidden="true" />Meet the Team
            </Link>
          </nav>
          <Link href={destination} className="public-login-link">{user ? "Dashboard" : "Login"}</Link>
        </div>
      </header>
      {children}
    </div>
  );
}
