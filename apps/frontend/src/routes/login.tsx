import { SignIn } from "@clerk/react";
import { createFileRoute } from "@tanstack/react-router";
import { Leaf } from "lucide-react";

import { ROLE_KEY } from "./select-role";
import type { UserRole } from "./select-role";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const role = (localStorage.getItem(ROLE_KEY) as UserRole | null) ?? "user";
  const redirectUrl = `/${role}`;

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
          <span className="font-sora text-foreground text-lg font-bold">FoodShare</span>
        </div>
      </header>

      {/* Centered sign-in */}
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <SignIn forceRedirectUrl={redirectUrl} />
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
