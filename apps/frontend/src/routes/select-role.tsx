import { Show } from "@clerk/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Building2, Heart, ShoppingBasket, Leaf, ChevronRight } from "lucide-react";

export type UserRole = "bank" | "donor" | "user";

export const ROLE_KEY = "foodshare_role";

const roles = [
  {
    role: "bank" as UserRole,
    icon: Building2,
    title: "I represent a Bank",
    description:
      "Manage inventory, track stock levels, post urgent needs, and coordinate donations across your food bank network.",
    color: "#8cc63f",
    bg: "#f0f9e0",
    border: "#d4e8b0",
    tag: "Admin Dashboard",
  },
  {
    role: "donor" as UserRole,
    icon: Heart,
    title: "I want to Give",
    description:
      "Donate food, make financial contributions, or volunteer your time. See what's needed most right now.",
    color: "#e84c3d",
    bg: "#fef2f1",
    border: "#fecaca",
    tag: "Donor & Volunteer Hub",
  },
  {
    role: "user" as UserRole,
    icon: ShoppingBasket,
    title: "I need Food",
    description:
      "Find nearby food banks, filter by your dietary needs, and discover what's currently available near you.",
    color: "#3b82f6",
    bg: "#eff6ff",
    border: "#bfdbfe",
    tag: "Recipient Portal",
  },
];

export const Route = createFileRoute("/select-role")({
  component: SelectRolePage,
});

function SelectRolePage() {
  return (
    <>
      {/* If already signed in, go straight to their dashboard */}
      <Show when="signed-in">
        <SignedInRedirect />
      </Show>
      {/* If signed out, show the role picker */}
      <Show when="signed-out">
        <RolePicker />
      </Show>
    </>
  );
}

function SignedInRedirect() {
  const navigate = useNavigate();
  const role = (localStorage.getItem(ROLE_KEY) as UserRole | null) ?? "user";
  void navigate({ to: `/${role}`, replace: true });
  return null;
}

function RolePicker() {
  const navigate = useNavigate();

  const handleSelect = (role: UserRole) => {
    if (role === "user") {
      // Recipients go straight to the portal — no sign-in required
      void navigate({ to: "/user" });
    } else {
      localStorage.setItem(ROLE_KEY, role);
      void navigate({ to: "/login" });
    }
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: "#f7fbf0" }}>
      {/* Minimal header */}
      <header className="border-border w-full border-b bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: "#8cc63f" }}
          >
            <Leaf className="h-4 w-4 text-white" />
          </div>
          <span className="font-sora text-foreground text-lg font-bold">Nutrensa</span>
        </div>
      </header>

      {/* Role picker */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div
            className="font-manrope mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
            style={{ backgroundColor: "#d4e8b0", color: "#3d6b1a" }}
          >
            <Leaf className="h-4 w-4" />
            Community Food Bank Network
          </div>
          <h1 className="font-sora text-foreground mb-4 text-4xl leading-tight font-bold sm:text-5xl">
            Welcome to <span style={{ color: "#8cc63f" }}>Nutrensa</span>
          </h1>
          <p className="font-manrope text-muted-foreground text-lg leading-relaxed">
            To get started, tell us how you'll be using the platform. You can't switch roles later,
            so choose carefully.
          </p>
        </div>

        <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {roles.map(({ role, icon: Icon, title, description, color, bg, border, tag }) => (
            <button
              key={role}
              onClick={() => {
                handleSelect(role);
              }}
              className="group rounded-3xl border-2 bg-white p-8 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus:ring-4 focus:ring-offset-2 focus:outline-none"
              style={{ borderColor: border }}
              aria-label={`Select role: ${title}`}
            >
              <div className="flex h-full flex-col">
                {/* Icon */}
                <div
                  className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl transition-transform group-hover:scale-110"
                  style={{ backgroundColor: bg }}
                >
                  <Icon className="h-8 w-8" style={{ color }} />
                </div>

                {/* Tag */}
                <div
                  className="font-manrope mb-4 inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ backgroundColor: bg, color }}
                >
                  {tag}
                </div>

                {/* Content */}
                <h3 className="font-sora text-foreground mb-3 text-xl font-bold">{title}</h3>
                <p className="font-manrope text-muted-foreground flex-1 text-sm leading-relaxed">
                  {description}
                </p>

                {/* CTA */}
                <div
                  className="font-manrope mt-6 flex items-center gap-2 text-sm font-semibold"
                  style={{ color }}
                >
                  Get Started
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="font-manrope text-muted-foreground mt-10 text-xs">
          Already have an account?{" "}
          <button
            onClick={() => void navigate({ to: "/login" })}
            className="hover:text-foreground font-semibold underline transition-colors"
            style={{ color: "#8cc63f" }}
          >
            Sign in
          </button>
        </p>
      </main>

      {/* Footer */}
      <footer className="border-border w-full border-t bg-white py-6">
        <p className="font-manrope text-muted-foreground text-center text-sm">
          Building food security through community connection
        </p>
      </footer>
    </div>
  );
}
