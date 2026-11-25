"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const path = usePathname();
  return (
    <header className="header">
      <div className="brand-row">
        <Link href="/" className="brand">
          <h1>Rarity NFL</h1>
          <p>Name the answer nobody else will.</p>
        </Link>
        <ThemeToggle />
      </div>
      <nav className="tabs">
        <Link href="/" className={path === "/" ? "on" : ""}>
          Today
        </Link>
        <Link href="/all" className={path !== "/" ? "on" : ""}>
          All Questions
        </Link>
      </nav>
    </header>
  );
}
