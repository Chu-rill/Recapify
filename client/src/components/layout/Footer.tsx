import { Link } from "react-router-dom";
import { Wordmark } from "@/components/layout/Navbar";

export default function Footer() {
  return (
    <footer className="mt-12 border-t-2 border-foreground">
      <div className="container flex flex-col gap-4 py-8 text-meta text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
          <Link to="/" className="tap self-start text-foreground" aria-label="Recapify home">
            <Wordmark />
          </Link>
          <p>© {new Date().getFullYear()} Recapify. All rights reserved.</p>
        </div>
        <nav className="flex gap-6" aria-label="Legal">
          <Link to="/privacy" className="tap hover:text-foreground hover:underline">
            Privacy
          </Link>
          <Link to="/terms" className="tap hover:text-foreground hover:underline">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
