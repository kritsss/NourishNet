import { Button } from "@ai-starter/ui/components/button";
import { Input } from "@ai-starter/ui/components/input";
import { Label } from "@ai-starter/ui/components/label";
import { Show, RedirectToSignIn } from "@clerk/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Heart,
  ShoppingBag,
  DollarSign,
  Clock,
  Check,
  AlertTriangle,
  Calendar,
  MapPin,
  Users,
  ChevronRight,
  CreditCard,
} from "lucide-react";
import React, { useState } from "react";

import GlobalNav from "../components/GlobalNav";
import RestrictionBadge from "../components/RestrictionBadge";
import { useFoodBank } from "../context/FoodBankContext";
import { ROLE_KEY } from "./select-role";

const DONATION_AMOUNTS = [10, 25, 50, 100, 250];

export const Route = createFileRoute("/donor")({
  component: DonorHubPage,
});

function DonorHubContent() {
  const { urgentItems, shifts, commitToShift } = useFoodBank();
  const [activeTab, setActiveTab] = useState<"shopping" | "donate" | "volunteer">("shopping");
  const [donationAmount, setDonationAmount] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [donationStep, setDonationStep] = useState<1 | 2 | 3>(1);
  const [cardNum, setCardNum] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [donorName, setDonorName] = useState("");
  const [pledgeItem, setPledgeItem] = useState<string | null>(null);

  const handleDonate = () => {
    if (donationStep < 3) setDonationStep((s) => (s + 1) as 1 | 2 | 3);
  };

  const finalAmount = customAmount ? Number(customAmount) : donationAmount;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f7fbf0" }}>
      <GlobalNav />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: "#fef2f1" }}
            >
              <Heart className="h-5 w-5" style={{ color: "#e84c3d" }} />
            </div>
            <h1 className="font-sora text-foreground text-3xl font-bold">Donor & Volunteer Hub</h1>
          </div>
          <p className="font-manrope text-muted-foreground">
            Give food, funds, or your time — every contribution matters
          </p>
        </div>

        {/* Tab Bar */}
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              {
                key: "shopping",
                icon: ShoppingBag,
                label: "Shopping List",
                count: urgentItems.length,
              },
              { key: "donate", icon: DollarSign, label: "Financial Gift", count: null },
              {
                key: "volunteer",
                icon: Clock,
                label: "Volunteer Shifts",
                count: shifts.filter((s) => !s.committed).length,
              },
            ] as const
          ).map(({ key, icon: Icon, label, count }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`font-manrope flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${activeTab === key ? "text-white shadow-md" : "border-border text-muted-foreground hover:bg-muted border bg-white"}`}
              style={activeTab === key ? { backgroundColor: "#e84c3d" } : {}}
            >
              <Icon className="h-4 w-4" />
              {label}
              {count !== null && (
                <span
                  className={`ml-1 rounded-full px-2 py-0.5 text-xs font-bold ${activeTab === key ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"}`}
                >
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* SHOPPING LIST TAB */}
        {activeTab === "shopping" && (
          <div>
            <div
              className="mb-6 flex items-start gap-3 rounded-2xl border-2 p-4"
              style={{ backgroundColor: "#fef2f1", borderColor: "#fca5a5" }}
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: "#e84c3d" }} />
              <div>
                <p className="font-manrope text-sm font-semibold" style={{ color: "#991b1b" }}>
                  Real-time Needs — Updated Live from Admin
                </p>
                <p className="font-manrope text-muted-foreground mt-0.5 text-xs">
                  These items are urgently needed. Bring donations directly to any partner bank.
                </p>
              </div>
            </div>

            {urgentItems.length === 0 ? (
              <div className="border-border rounded-2xl border bg-white p-16 text-center">
                <Check className="mx-auto mb-3 h-12 w-12" style={{ color: "#8cc63f" }} />
                <h3 className="font-sora text-foreground font-bold">
                  All needs are currently met!
                </h3>
                <p className="font-manrope text-muted-foreground mt-2 text-sm">
                  Check back soon or consider a financial donation.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {urgentItems.map((item) => (
                  <div
                    key={item.id}
                    className="border-border rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <h3 className="font-sora text-foreground text-base font-bold">
                          {item.name}
                        </h3>
                        <p className="font-manrope text-muted-foreground text-xs">
                          {item.category}
                        </p>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2 py-1 text-xs font-bold text-white"
                        style={{ backgroundColor: "#e84c3d" }}
                      >
                        {item.isLowStock ? "⚠ Low Stock" : "🔔 Urgent"}
                      </span>
                    </div>

                    <div className="mb-4 flex flex-wrap gap-1">
                      {item.dietary.map((tag) => (
                        <RestrictionBadge key={tag} tag={tag} size="sm" />
                      ))}
                      {item.dietary.length === 0 && (
                        <span className="text-muted-foreground text-xs">No dietary tags</span>
                      )}
                    </div>

                    <div className="mb-4 rounded-xl p-3" style={{ backgroundColor: "#f7fbf0" }}>
                      <p className="font-manrope text-muted-foreground text-xs">Current stock</p>
                      <p
                        className="font-sora text-lg font-bold"
                        style={{ color: item.quantity <= 5 ? "#e84c3d" : "#f59e0b" }}
                      >
                        {item.quantity} {item.unit}
                      </p>
                    </div>

                    {pledgeItem === item.id ? (
                      <div
                        className="flex items-center gap-2 rounded-xl p-3"
                        style={{ backgroundColor: "#f0f9e0", border: "1px solid #d4e8b0" }}
                      >
                        <Check className="h-4 w-4" style={{ color: "#8cc63f" }} />
                        <span
                          className="font-manrope text-sm font-semibold"
                          style={{ color: "#3d6b1a" }}
                        >
                          Pledged! Thank you!
                        </span>
                      </div>
                    ) : (
                      <button
                        onClick={() => setPledgeItem(item.id)}
                        className="font-manrope w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                        style={{ backgroundColor: "#8cc63f" }}
                      >
                        I'll Bring This →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 text-center">
              <button className="font-manrope text-muted-foreground hover:text-foreground text-sm font-semibold underline transition-colors">
                Print Shopping List
              </button>
            </div>
          </div>
        )}

        {/* FINANCIAL DONATION TAB */}
        {activeTab === "donate" && (
          <div className="mx-auto max-w-xl">
            {/* Progress */}
            <div className="mb-8 flex items-center gap-2">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div
                    className={`font-sora flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${donationStep >= step ? "text-white" : "bg-muted text-muted-foreground"}`}
                    style={donationStep >= step ? { backgroundColor: "#8cc63f" } : {}}
                  >
                    {donationStep > step ? <Check className="h-4 w-4" /> : step}
                  </div>
                  {step < 3 && (
                    <div
                      className={`h-1 flex-1 rounded-full transition-colors ${donationStep > step ? "" : "bg-muted"}`}
                      style={donationStep > step ? { backgroundColor: "#8cc63f" } : {}}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            {donationStep === 1 && (
              <div className="border-border rounded-2xl border bg-white p-6 shadow-sm">
                <h2 className="font-sora mb-2 text-xl font-bold">Choose an Amount</h2>
                <p className="font-manrope text-muted-foreground mb-6 text-sm">
                  100% of your donation goes directly to food procurement
                </p>
                <div className="mb-4 grid grid-cols-3 gap-3">
                  {DONATION_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => {
                        setDonationAmount(amt);
                        setCustomAmount("");
                      }}
                      className={`font-sora rounded-xl border-2 py-3 text-base font-bold transition-colors ${donationAmount === amt && !customAmount ? "text-white" : "text-foreground border-border hover:border-primary bg-white"}`}
                      style={
                        donationAmount === amt && !customAmount
                          ? { backgroundColor: "#8cc63f", borderColor: "#8cc63f" }
                          : {}
                      }
                    >
                      ${amt}
                    </button>
                  ))}
                  <div
                    className="relative overflow-hidden rounded-xl border-2"
                    style={customAmount ? { borderColor: "#8cc63f" } : { borderColor: "" }}
                  >
                    <span className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 font-bold">
                      $
                    </span>
                    <input
                      className="font-sora w-full bg-transparent py-3 pr-3 pl-7 text-base font-bold outline-none"
                      placeholder="Other"
                      value={customAmount}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
                        setCustomAmount(e.target.value);
                        setDonationAmount(null);
                      }}
                    />
                  </div>
                </div>
                <div
                  className="mb-6 rounded-xl p-4 text-center"
                  style={{ backgroundColor: "#f0f9e0" }}
                >
                  <p className="font-manrope text-muted-foreground text-xs">Your donation of</p>
                  <p className="font-sora text-3xl font-bold" style={{ color: "#8cc63f" }}>
                    ${finalAmount ?? "—"}
                  </p>
                  <p className="font-manrope text-muted-foreground text-xs">
                    can feed a family for a week
                  </p>
                </div>
                <Button
                  className="w-full py-3 font-semibold text-white"
                  style={{ backgroundColor: "#e84c3d" }}
                  onClick={handleDonate}
                >
                  Continue <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            )}

            {donationStep === 2 && (
              <div className="border-border rounded-2xl border bg-white p-6 shadow-sm">
                <h2 className="font-sora mb-2 text-xl font-bold">Your Information</h2>
                <p className="font-manrope text-muted-foreground mb-6 text-sm">
                  Donating <strong>${finalAmount}</strong> — optional tax receipt
                </p>
                <div className="space-y-4">
                  <div>
                    <Label className="font-manrope text-sm font-semibold">Full Name</Label>
                    <Input
                      className="mt-1"
                      placeholder="Jane Smith"
                      value={donorName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                        setDonorName(e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label className="font-manrope text-sm font-semibold">
                      Email (for receipt)
                    </Label>
                    <Input className="mt-1" type="email" placeholder="jane@example.com" />
                  </div>
                  <Button
                    className="w-full font-semibold text-white"
                    style={{ backgroundColor: "#e84c3d" }}
                    onClick={handleDonate}
                  >
                    Proceed to Payment <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                  <button
                    className="font-manrope text-muted-foreground w-full text-sm underline"
                    onClick={handleDonate}
                  >
                    Donate anonymously
                  </button>
                </div>
              </div>
            )}

            {donationStep === 3 && (
              <div className="border-border rounded-2xl border bg-white p-6 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <CreditCard className="h-5 w-5" style={{ color: "#8cc63f" }} />
                  <h2 className="font-sora text-xl font-bold">Secure Payment</h2>
                </div>
                <p className="font-manrope text-muted-foreground mb-6 text-sm">
                  Donating <strong>${finalAmount}</strong>
                </p>
                <div className="space-y-4">
                  <div>
                    <Label className="font-manrope text-sm font-semibold">Card Number</Label>
                    <Input
                      className="mt-1"
                      placeholder="1234 5678 9012 3456"
                      value={cardNum}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                        setCardNum(e.target.value)
                      }
                      maxLength={19}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="font-manrope text-sm font-semibold">Expiry</Label>
                      <Input
                        className="mt-1"
                        placeholder="MM/YY"
                        value={cardExp}
                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                          setCardExp(e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label className="font-manrope text-sm font-semibold">CVV</Label>
                      <Input
                        className="mt-1"
                        placeholder="123"
                        value={cardCvv}
                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                          setCardCvv(e.target.value)
                        }
                        maxLength={3}
                      />
                    </div>
                  </div>
                  <div
                    className="font-manrope text-muted-foreground flex items-center gap-2 rounded-xl p-3 text-xs"
                    style={{ backgroundColor: "#f0f9e0" }}
                  >
                    <span>🔒</span> Your payment is encrypted and secure
                  </div>
                  <Button
                    className="w-full py-3 text-base font-bold text-white"
                    style={{ backgroundColor: "#e84c3d" }}
                    onClick={() => setDonationStep(1)}
                  >
                    Donate ${finalAmount} Now ❤
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VOLUNTEER SHIFTS TAB */}
        {activeTab === "volunteer" && (
          <div className="mx-auto max-w-2xl">
            <div
              className="mb-6 flex items-center gap-3 rounded-2xl p-4"
              style={{ backgroundColor: "#d4e8b0" }}
            >
              <Users className="h-5 w-5 shrink-0" style={{ color: "#3d6b1a" }} />
              <p className="font-manrope text-sm font-medium" style={{ color: "#1a3d08" }}>
                {shifts.filter((s) => s.committed).length} shifts committed this week ·{" "}
                {shifts.reduce((a, s) => a + (s.committed ? 0 : s.spotsAvailable), 0)} spots still
                open
              </p>
            </div>

            <div className="relative">
              <div className="bg-border absolute top-0 bottom-0 left-6 w-0.5" />
              <div className="space-y-4">
                {shifts.map((shift) => (
                  <div key={shift.id} className="relative flex gap-4">
                    <div
                      className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 ${shift.committed ? "border-white" : "border-border bg-white"}`}
                      style={
                        shift.committed
                          ? { backgroundColor: "#8cc63f", borderColor: "#8cc63f" }
                          : {}
                      }
                    >
                      {shift.committed ? (
                        <Check className="h-5 w-5 text-white" />
                      ) : (
                        <Calendar className="text-muted-foreground h-5 w-5" />
                      )}
                    </div>

                    <div
                      className={`mb-1 flex-1 rounded-2xl border bg-white p-5 shadow-sm ${shift.committed ? "border-green-200" : "border-border"}`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="font-sora text-foreground font-bold">{shift.title}</h3>
                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <span className="font-manrope text-muted-foreground flex items-center gap-1 text-xs">
                              <Calendar className="h-3 w-3" /> {shift.date}
                            </span>
                            <span className="font-manrope text-muted-foreground flex items-center gap-1 text-xs">
                              <Clock className="h-3 w-3" /> {shift.time} · {shift.duration}
                            </span>
                            <span className="font-manrope text-muted-foreground flex items-center gap-1 text-xs">
                              <MapPin className="h-3 w-3" /> {shift.location}
                            </span>
                            <span className="font-manrope text-muted-foreground flex items-center gap-1 text-xs">
                              <Users className="h-3 w-3" /> {shift.spotsAvailable} spots left
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => commitToShift(shift.id)}
                          className={`font-manrope shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                            shift.committed
                              ? "border border-green-200 bg-green-50 text-green-800 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                              : "text-white hover:opacity-90"
                          }`}
                          style={!shift.committed ? { backgroundColor: "#8cc63f" } : {}}
                        >
                          {shift.committed ? "✓ Committed — Cancel?" : "Commit →"}
                        </button>
                      </div>

                      {shift.committed && (
                        <div
                          className="font-manrope mt-3 flex items-center gap-2 rounded-xl p-3 text-xs"
                          style={{ backgroundColor: "#f0f9e0" }}
                        >
                          <span>📅</span>
                          <span style={{ color: "#3d6b1a" }}>
                            You're confirmed! A reminder will be sent 24hrs before your shift.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DonorHubPage() {
  return (
    <>
      <Show when="signed-in">
        <RoleGuard requiredRole="donor">
          <DonorHubContent />
        </RoleGuard>
      </Show>
      <Show when="signed-out">
        <RedirectToSignIn />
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
