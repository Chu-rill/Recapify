import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ModeToggle } from "@/components/mode-toggle";
import { Menu, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

/** The wordmark: a tiny three-band cover beside the name. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="flex h-[26px] w-[19px] flex-col border-[1.5px] border-current"
      >
        <span className="h-[30%] bg-current" />
        <span className="flex-1" />
        <span className="h-[30%] bg-current" />
      </span>
      <span className="text-xl font-semibold tracking-tight">Recapify</span>
    </span>
  );
}

const navLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    "text-base font-medium underline-offset-[6px] decoration-2 hover:underline",
    isActive && "underline"
  );

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const initials = (name?: string) =>
    name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : "U";

  return (
    <header className="sticky top-0 z-50 w-full bg-edition text-edition-ink [@media(max-height:500px)]:static">
      {/* Short landscape screens can't spare 64px of fixed header; it scrolls away there. */}
      <div className="container flex h-16 items-center gap-8">
        <Sheet>
          <SheetTrigger asChild className="lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              className="-ml-2 touch:-ml-3 hover:bg-edition-ink/10"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <nav className="grid py-4 text-base font-medium [&>*]:flex [&>*]:min-h-11 [&>*]:items-center">
              <Link to="/">Home</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard">Library</Link>
                  <Link to="/profile">Profile</Link>
                  <button className="text-left" onClick={handleLogout}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">Log in</Link>
                  <Link to="/signup">Sign up</Link>
                </>
              )}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" aria-label="Recapify home" className="tap">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          <NavLink to="/" end className={navLink}>
            Home
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/dashboard" className={navLink}>
              Library
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <ModeToggle className="hover:bg-edition-ink/10 hover:text-edition-ink" />

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex h-9 w-9 touch:h-11 touch:w-11 items-center justify-center rounded-full bg-edition-ink text-sm font-semibold text-edition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-edition-ink focus-visible:ring-offset-2 focus-visible:ring-offset-edition"
                  aria-label="Account menu"
                >
                  {initials(user?.username)}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-2">
                  {user?.username && (
                    <p className="font-medium">{user.username}</p>
                  )}
                  {user?.email && (
                    <p className="text-sm text-muted-foreground truncate">
                      {user.email}
                    </p>
                  )}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                asChild
                variant="ghost"
                className="hover:bg-edition-ink/10 hover:text-edition-ink"
              >
                <Link to="/login">Log in</Link>
              </Button>
              <Button
                asChild
                className="bg-edition-ink text-edition hover:bg-edition-ink/85"
              >
                <Link to="/signup">Sign up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
