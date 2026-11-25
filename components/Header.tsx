import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="header">
      <div className="brand-row">
        <Link href="/" className="brand">
          <h1>Rarity NFL</h1>
          <p>Name the answer nobody else will.</p>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
