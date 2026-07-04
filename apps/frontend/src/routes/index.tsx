import { Show } from "@clerk/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { ROLE_KEY } from "./select-role";
import type { UserRole } from "./select-role";

export const Route = createFileRoute("/")({
  component: IndexPage,
});

function SignedInRedirect() {
  const navigate = useNavigate();
  const role = (localStorage.getItem(ROLE_KEY) as UserRole | null) ?? "user";
  void navigate({ to: `/${role}`, replace: true });
  return null;
}

function IndexPage() {
  return (
    <>
      <Show when="signed-in">
        <SignedInRedirect />
      </Show>
      <Show when="signed-out">
        <RedirectToSelectRole />
      </Show>
    </>
  );
}

function RedirectToSelectRole() {
  const navigate = useNavigate();
  void navigate({ to: "/select-role", replace: true });
  return null;
}
