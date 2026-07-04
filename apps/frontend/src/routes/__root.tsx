import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import { FoodBankProvider } from "../context/FoodBankContext";

const RootLayout = () => (
  <FoodBankProvider>
    <Outlet />
    <TanStackRouterDevtools />
  </FoodBankProvider>
);

export const Route = createRootRoute({ component: RootLayout });
