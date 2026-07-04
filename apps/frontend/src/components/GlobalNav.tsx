import { UserButton } from "@clerk/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Leaf, LogIn, Menu, X } from "lucide-react";
import React, { useState } from "react";

import { ROLE_KEY } from "../routes/select-role";
import type { UserRole } from "../routes/select-role";

const roleNavLink: Record<UserRole, { to: string; label: string }> = {
  bank: { to: "/bank", label: "Admin Bank" },
  donor: { to: "/donor", label: "Donor Hub" },
  user: { to: "/user", label: "Find Food" },
};

const GlobalNav: React.FC<{ isSignedIn?: boolean }> = ({ isSignedIn = true }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const role = (localStorage.getItem(ROLE_KEY) as UserRole | null) ?? "user";
  const roleLink = roleNavLink[role];

  const handleSignIn = () => {
    localStorage.setItem(ROLE_KEY, "user");
    void navigate({ to: "/login" });
  };

  return (
    <nav className="border-border sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Nutrensa Home">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: "#8cc63f" }}
            >
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <span className="font-sora text-foreground text-lg font-bold">Nutrensa</span>
          </Link>

          {/* Desktop nav — only the user's own dashboard link when signed in */}
          {isSignedIn && (
            <div className="hidden items-center gap-1 md:flex">
              <Link
                to={roleLink.to}
                className="font-manrope text-muted-foreground hover:text-foreground hover:bg-muted [&.active]:text-foreground [&.active]:bg-muted rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
              >
                {roleLink.label}
              </Link>
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <button
                onClick={handleSignIn}
                className="font-manrope flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#8cc63f" }}
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
            )}
            {isSignedIn && (
              <button
                className="hover:bg-muted rounded-lg p-2 transition-colors md:hidden"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                }}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu — signed-in only */}
      {isSignedIn && menuOpen && (
        <div className="border-border border-t bg-white px-4 pt-2 pb-4 md:hidden">
          <Link
            to={roleLink.to}
            onClick={() => {
              setMenuOpen(false);
            }}
            className="font-manrope text-muted-foreground hover:text-foreground hover:bg-muted [&.active]:text-foreground [&.active]:bg-muted block rounded-lg px-4 py-3 text-sm font-semibold transition-colors"
          >
            {roleLink.label}
          </Link>
        </div>
      )}
    </nav>
  );
};

export default GlobalNav;
