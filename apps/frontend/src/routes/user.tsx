import { Input } from "@ai-starter/ui/components/input";
import { Label } from "@ai-starter/ui/components/label";
import { Switch } from "@ai-starter/ui/components/switch";
import { Show } from "@clerk/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  LogIn,
  MapPin,
  Phone,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import React, { useState } from "react";

import GlobalNav from "../components/GlobalNav";
import RestrictionBadge from "../components/RestrictionBadge";
import { useFoodBank } from "../context/FoodBankContext";
import type { DietaryTag, FoodBank } from "../context/FoodBankContext";
import { ROLE_KEY } from "./select-role";

const ALL_DIETARY: { tag: DietaryTag; label: string; color: string }[] = [
  { tag: "GF", label: "Gluten-Free", color: "#16a34a" },
  { tag: "Halal", label: "Halal", color: "#9333ea" },
  { tag: "Kosher", label: "Kosher", color: "#3b82f6" },
  { tag: "Vegan", label: "Vegan", color: "#059669" },
  { tag: "Nut-Free", label: "Nut-Free", color: "#ea580c" },
];

const BankCard = ({
  bank,
  onTogglePin,
  compact,
  isSignedIn,
  onSignInPrompt,
}: {
  bank: FoodBank;
  onTogglePin: () => void;
  compact?: boolean;
  isSignedIn: boolean;
  onSignInPrompt: () => void;
}) => (
  <div
    className={`rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${bank.pinned && isSignedIn ? "border-green-300" : "border-border"}`}
  >
    <div className="mb-3 flex items-start justify-between gap-2">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-sora text-foreground text-base leading-tight font-bold">
            {bank.name}
          </h3>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${bank.isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}
          >
            {bank.isOpen ? "● Open" : "● Closed"}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          <span className="font-manrope text-muted-foreground text-xs">
            {bank.rating} · {bank.distance}
          </span>
        </div>
      </div>

      {/* Pin button — prompts sign-in if not authenticated */}
      <button
        onClick={isSignedIn ? onTogglePin : onSignInPrompt}
        className={`shrink-0 rounded-lg p-2 transition-colors ${isSignedIn && bank.pinned ? "text-white" : "text-muted-foreground hover:bg-muted"}`}
        style={isSignedIn && bank.pinned ? { backgroundColor: "#8cc63f" } : {}}
        aria-label={
          isSignedIn ? (bank.pinned ? "Unpin bank" : "Pin bank") : "Sign in to save banks"
        }
        title={isSignedIn ? undefined : "Sign in to save banks"}
      >
        {isSignedIn && bank.pinned ? (
          <BookmarkCheck className="h-4 w-4" />
        ) : (
          <Bookmark className="h-4 w-4" />
        )}
      </button>
    </div>

    <div className="mb-3 space-y-1.5">
      <div className="flex items-start gap-2">
        <MapPin className="text-muted-foreground mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span className="font-manrope text-muted-foreground text-xs">{bank.address}</span>
      </div>
      <div className="flex items-center gap-2">
        <Clock className="text-muted-foreground h-3.5 w-3.5 shrink-0" />
        <span className="font-manrope text-muted-foreground text-xs">{bank.hours}</span>
      </div>
      <div className="flex items-center gap-2">
        <Phone className="text-muted-foreground h-3.5 w-3.5 shrink-0" />
        <span className="font-manrope text-muted-foreground text-xs">{bank.phone}</span>
      </div>
    </div>

    <div className="mb-3 flex flex-wrap gap-1">
      {bank.dietary.map((tag) => (
        <RestrictionBadge key={tag} tag={tag} size="sm" />
      ))}
    </div>

    {bank.urgentItems.length > 0 && !compact && (
      <div
        className="mb-3 flex items-start gap-2 rounded-xl p-2.5"
        style={{ backgroundColor: "#fef2f1", border: "1px solid #fca5a5" }}
      >
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "#e84c3d" }} />
        <div>
          <p className="font-manrope text-xs font-semibold" style={{ color: "#991b1b" }}>
            Urgent Needs:
          </p>
          <p className="font-manrope text-muted-foreground text-xs">
            {bank.urgentItems.join(", ")}
          </p>
        </div>
      </div>
    )}

    {!compact && (
      <button
        className="font-manrope w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: "#8cc63f" }}
      >
        View Details & Hours →
      </button>
    )}
  </div>
);

export const Route = createFileRoute("/user")({
  component: RecipientPortalPage,
});

function RecipientPortalContent({ isSignedIn }: { isSignedIn: boolean }) {
  const { banks, togglePinBank, pinnedBanks } = useFoodBank();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeDietary, setActiveDietary] = useState<DietaryTag[]>([]);
  const [showOpenOnly, setShowOpenOnly] = useState(false);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<"search" | "pinned">("search");

  const toggleDietary = (tag: DietaryTag) => {
    setActiveDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const filteredBanks = banks.filter((bank) => {
    const matchSearch =
      bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bank.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDietary =
      activeDietary.length === 0 || activeDietary.every((tag) => bank.dietary.includes(tag));
    const matchOpen = !showOpenOnly || bank.isOpen;
    return matchSearch && matchDietary && matchOpen;
  });

  const handleSignInPrompt = () => {
    // Pre-set the role so after sign-in they land back here
    localStorage.setItem(ROLE_KEY, "user");
    void navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f7fbf0" }}>
      <GlobalNav isSignedIn={isSignedIn} />

      {/* Sign-in banner — only shown to signed-out visitors */}
      {!isSignedIn && (
        <div className="w-full border-b border-blue-100 bg-blue-50 px-4 py-3">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <p className="font-manrope text-sm text-blue-800">
              <span className="font-semibold">Save your favourite banks</span> and get personalized
              updates by signing in.
            </p>
            <button
              onClick={handleSignInPrompt}
              className="font-manrope flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#3b82f6" }}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-sora text-foreground text-3xl font-bold">Find Food Near You</h1>
          <p className="font-manrope text-muted-foreground mt-1">
            Filter by your dietary needs, then find the closest open bank
          </p>
        </div>

        {/* Dietary Needs Filter (sticky) */}
        <div className="border-border sticky top-20 z-40 mb-6 rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" style={{ color: "#8cc63f" }} />
            <h2 className="font-sora text-foreground text-base font-bold">My Dietary Needs</h2>
            <span className="font-manrope text-muted-foreground ml-1 text-xs">
              — results filter live as you toggle
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {ALL_DIETARY.map(({ tag, label, color }) => {
              const isActive = activeDietary.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleDietary(tag)}
                  className={`font-manrope flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-semibold transition-all ${isActive ? "text-white shadow-sm" : "text-foreground hover:bg-muted bg-white"}`}
                  style={
                    isActive
                      ? { backgroundColor: color, borderColor: color }
                      : { borderColor: "#e2e8f0" }
                  }
                  aria-pressed={isActive}
                  aria-label={`Filter by ${label}`}
                >
                  <RestrictionBadge tag={tag} size="sm" />
                  <span className={isActive ? "text-white" : ""}>{label}</span>
                  {isActive && <CheckCircle2 className="h-3.5 w-3.5 text-white" />}
                </button>
              );
            })}
            <div className="border-border flex items-center gap-2 rounded-xl border-2 bg-white px-4 py-2">
              <Switch id="open-only" checked={showOpenOnly} onCheckedChange={setShowOpenOnly} />
              <Label
                htmlFor="open-only"
                className="font-manrope cursor-pointer text-sm font-semibold"
              >
                Open Now
              </Label>
            </div>
            {activeDietary.length > 0 && (
              <button
                onClick={() => setActiveDietary([])}
                className="font-manrope text-muted-foreground hover:text-foreground px-2 text-sm underline transition-colors"
              >
                Clear filters ({activeDietary.length})
              </button>
            )}
          </div>
        </div>

        {/* Tab Switcher — hide "Pinned Banks" for signed-out users */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setActiveView("search")}
            className={`font-manrope rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${activeView === "search" ? "text-white" : "border-border text-muted-foreground hover:bg-muted border bg-white"}`}
            style={activeView === "search" ? { backgroundColor: "#8cc63f" } : {}}
          >
            🔍 Find Banks ({filteredBanks.length})
          </button>
          {isSignedIn && (
            <button
              onClick={() => setActiveView("pinned")}
              className={`font-manrope rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${activeView === "pinned" ? "text-white" : "border-border text-muted-foreground hover:bg-muted border bg-white"}`}
              style={activeView === "pinned" ? { backgroundColor: "#8cc63f" } : {}}
            >
              📌 Saved Banks ({pinnedBanks.length})
            </button>
          )}
        </div>

        {/* SEARCH VIEW */}
        {activeView === "search" && (
          <div className="flex flex-col gap-6 xl:flex-row">
            {/* Results List */}
            <div className="min-w-0 flex-1">
              <div className="relative mb-5">
                <Search className="text-muted-foreground absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
                <Input
                  className="font-manrope rounded-xl bg-white py-3 pl-11 text-sm"
                  placeholder="Search by name or neighborhood..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                    setSearchQuery(e.target.value)
                  }
                />
              </div>

              {filteredBanks.length === 0 ? (
                <div className="border-border rounded-2xl border bg-white p-12 text-center">
                  <Search className="text-muted-foreground mx-auto mb-3 h-12 w-12 opacity-40" />
                  <h3 className="font-sora text-foreground font-bold">
                    No banks match your filters
                  </h3>
                  <p className="font-manrope text-muted-foreground mt-2 text-sm">
                    Try removing some dietary filters or expanding your search
                  </p>
                  <button
                    onClick={() => {
                      setActiveDietary([]);
                      setSearchQuery("");
                      setShowOpenOnly(false);
                    }}
                    className="font-manrope mt-4 text-sm font-semibold underline"
                    style={{ color: "#8cc63f" }}
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBanks.map((bank) => (
                    <div
                      key={bank.id}
                      onClick={() => setSelectedBank(bank.id === selectedBank ? null : bank.id)}
                      className="cursor-pointer"
                    >
                      <BankCard
                        bank={bank}
                        onTogglePin={() => togglePinBank(bank.id)}
                        isSignedIn={isSignedIn}
                        onSignInPrompt={handleSignInPrompt}
                      />

                      {selectedBank === bank.id && (
                        <div
                          className="mx-2 mt-2 rounded-2xl border border-green-200 bg-white p-5 shadow-inner"
                          style={{ backgroundColor: "#f0f9e0" }}
                        >
                          <h4 className="font-sora text-foreground mb-3 font-bold">
                            Full Details — {bank.name}
                          </h4>
                          <div className="font-manrope grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div>
                              <p className="text-foreground mb-1 font-semibold">Address</p>
                              <p className="text-muted-foreground">{bank.address}</p>
                            </div>
                            <div>
                              <p className="text-foreground mb-1 font-semibold">Hours</p>
                              <p className="text-muted-foreground">{bank.hours}</p>
                            </div>
                            <div>
                              <p className="text-foreground mb-1 font-semibold">Phone</p>
                              <a
                                href={`tel:${bank.phone}`}
                                className="underline"
                                style={{ color: "#8cc63f" }}
                              >
                                {bank.phone}
                              </a>
                            </div>
                            <div>
                              <p className="text-foreground mb-1 font-semibold">
                                Dietary Available
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {bank.dietary.map((tag) => (
                                  <RestrictionBadge key={tag} tag={tag} size="sm" />
                                ))}
                              </div>
                            </div>
                            {bank.urgentItems.length > 0 && (
                              <div className="sm:col-span-2">
                                <p className="mb-1 font-semibold" style={{ color: "#e84c3d" }}>
                                  Urgent Needs (help them by donating):
                                </p>
                                <p className="text-muted-foreground">
                                  {bank.urgentItems.join(" · ")}
                                </p>
                              </div>
                            )}
                          </div>
                          <button
                            className="font-manrope text-muted-foreground mt-4 text-sm font-semibold underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBank(null);
                            }}
                          >
                            Collapse ↑
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Map Panel */}
            <div className="shrink-0 xl:w-96">
              <div className="border-border sticky top-48 overflow-hidden rounded-2xl border bg-white shadow-sm">
                <div className="border-border border-b p-4">
                  <h3 className="font-sora text-foreground text-sm font-bold">Map View</h3>
                  <p className="font-manrope text-muted-foreground text-xs">
                    {filteredBanks.length} banks shown
                  </p>
                </div>

                {/* Stylized Map Placeholder */}
                <div className="relative h-64 xl:h-80" style={{ backgroundColor: "#e8f5d0" }}>
                  <div className="absolute inset-0 opacity-30">
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-full border-t border-green-300"
                        style={{ top: `${(i + 1) * 16.67}%` }}
                      />
                    ))}
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute h-full border-l border-green-300"
                        style={{ left: `${(i + 1) * 16.67}%` }}
                      />
                    ))}
                  </div>
                  <div
                    className="absolute"
                    style={{
                      top: "40%",
                      left: 0,
                      right: 0,
                      height: "6px",
                      backgroundColor: "#c8e5a0",
                      opacity: 0.8,
                    }}
                  />
                  <div
                    className="absolute"
                    style={{
                      top: 0,
                      bottom: 0,
                      left: "35%",
                      width: "6px",
                      backgroundColor: "#c8e5a0",
                      opacity: 0.8,
                    }}
                  />
                  <div
                    className="absolute"
                    style={{
                      top: "70%",
                      left: 0,
                      right: 0,
                      height: "3px",
                      backgroundColor: "#d4e8b0",
                      opacity: 0.6,
                    }}
                  />

                  {filteredBanks.map((bank, idx) => {
                    const positions = [
                      { top: "30%", left: "25%" },
                      { top: "20%", left: "60%" },
                      { top: "55%", left: "45%" },
                      { top: "65%", left: "70%" },
                      { top: "80%", left: "20%" },
                    ];
                    const pos = positions[idx % positions.length];
                    return (
                      <button
                        key={bank.id}
                        onClick={() => setSelectedBank(bank.id === selectedBank ? null : bank.id)}
                        className="absolute -translate-x-1/2 -translate-y-full transform"
                        style={{ top: pos.top, left: pos.left }}
                        title={bank.name}
                      >
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-md ${bank.isOpen ? "" : "opacity-60"}`}
                            style={{
                              backgroundColor: bank.id === selectedBank ? "#e84c3d" : "#8cc63f",
                            }}
                          >
                            {idx + 1}
                          </div>
                          <div
                            className="h-2 w-0.5"
                            style={{
                              backgroundColor: bank.id === selectedBank ? "#e84c3d" : "#8cc63f",
                            }}
                          />
                          <div
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor: bank.id === selectedBank ? "#e84c3d" : "#8cc63f",
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}

                  <div className="font-manrope absolute right-3 bottom-3 space-y-1 rounded-lg bg-white p-2 text-xs shadow">
                    <div className="flex items-center gap-1.5">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: "#8cc63f" }}
                      />
                      <span className="text-muted-foreground">Open</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-gray-400" />
                      <span className="text-muted-foreground">Closed</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: "#e84c3d" }}
                      />
                      <span className="text-muted-foreground">Selected</span>
                    </div>
                  </div>
                </div>

                <div className="max-h-48 space-y-2 overflow-y-auto p-3">
                  {filteredBanks.map((bank, idx) => (
                    <button
                      key={bank.id}
                      onClick={() => setSelectedBank(bank.id === selectedBank ? null : bank.id)}
                      className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors ${bank.id === selectedBank ? "text-white" : "hover:bg-muted"}`}
                      style={bank.id === selectedBank ? { backgroundColor: "#8cc63f" } : {}}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${bank.id === selectedBank ? "bg-white" : "text-white"}`}
                        style={
                          bank.id === selectedBank
                            ? { color: "#8cc63f" }
                            : { backgroundColor: "#8cc63f" }
                        }
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-manrope truncate text-xs font-semibold ${bank.id === selectedBank ? "text-white" : "text-foreground"}`}
                        >
                          {bank.name}
                        </p>
                        <p
                          className={`font-manrope text-xs ${bank.id === selectedBank ? "text-white/80" : "text-muted-foreground"}`}
                        >
                          {bank.distance}
                        </p>
                      </div>
                      <span
                        className={`font-manrope shrink-0 text-xs ${bank.isOpen ? (bank.id === selectedBank ? "text-white" : "text-green-600") : "text-muted-foreground"}`}
                      >
                        {bank.isOpen ? "Open" : "Closed"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PINNED BANKS VIEW — signed-in only */}
        {activeView === "pinned" && isSignedIn && (
          <div>
            {pinnedBanks.length === 0 ? (
              <div className="border-border rounded-2xl border bg-white p-16 text-center">
                <Bookmark className="text-muted-foreground mx-auto mb-3 h-12 w-12 opacity-40" />
                <h3 className="font-sora text-foreground font-bold">No saved banks yet</h3>
                <p className="font-manrope text-muted-foreground mt-2 text-sm">
                  Tap the bookmark icon on any bank to save it for quick access
                </p>
                <button
                  onClick={() => setActiveView("search")}
                  className="font-manrope mt-4 text-sm font-semibold"
                  style={{ color: "#8cc63f" }}
                >
                  ← Search for banks
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {pinnedBanks.map((bank) => (
                  <BankCard
                    key={bank.id}
                    bank={bank}
                    onTogglePin={() => togglePinBank(bank.id)}
                    isSignedIn={isSignedIn}
                    onSignInPrompt={handleSignInPrompt}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function RecipientPortalPage() {
  return (
    <>
      <Show when="signed-in">
        <RoleGuard requiredRole="user">
          <RecipientPortalContent isSignedIn={true} />
        </RoleGuard>
      </Show>
      <Show when="signed-out">
        {/* Public — no sign-in required */}
        <RecipientPortalContent isSignedIn={false} />
      </Show>
    </>
  );
}

function RoleGuard({
  requiredRole,
  children,
}: {
  requiredRole: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const storedRole = localStorage.getItem(ROLE_KEY) ?? "user";
  if (storedRole !== requiredRole) {
    void navigate({ to: `/${storedRole}`, replace: true });
    return null;
  }
  return <>{children}</>;
}
