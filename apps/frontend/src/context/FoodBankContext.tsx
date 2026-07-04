import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { apiClient } from "../lib/api";

export type DietaryTag = "GF" | "Halal" | "Kosher" | "Vegan" | "Nut-Free";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  dietary: DietaryTag[];
  isUrgent: boolean;
  isLowStock: boolean;
  expiryDate: string;
  locationId: string;
}

export interface VolunteerShift {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  spotsAvailable: number;
  location: string;
  committed: boolean;
}

export interface FoodBank {
  id: string;
  name: string;
  address: string;
  distance: string;
  hours: string;
  phone: string;
  isOpen: boolean;
  urgentItems: string[];
  pinned: boolean;
  rating: number;
  dietary: DietaryTag[];
}

// Shape returned by GET /api/food-items — mirrors FoodItemEnriched from the API.
interface ApiFoodItem {
  id: string;
  foodbank_id: string;
  item_name: string;
  category: string | null;
  quantity: number;
  unit: string | null;
  expiration_date: string | null;
  status: "available" | "low" | "out";
  expiring_soon: boolean;
}

// Shape returned by GET /api/food-bank and POST /api/food-bank.
export interface ApiFoodBank {
  exists: boolean;
  id?: string;
  name?: string;
  address?: string | null;
  phone?: string | null;
  opening_hours?: string | null;
  closing_hours?: string | null;
  opening_date?: string | null;
}

// Maps an API row to the InventoryItem shape used throughout the frontend.
// Status-derived flags: isUrgent = out-of-stock, isLowStock = low quantity.
// Dietary tags have no DB column — default to [].
function mapRow(row: ApiFoodItem): InventoryItem {
  return {
    id: row.id,
    name: row.item_name,
    category: row.category ?? "",
    quantity: row.quantity,
    unit: row.unit ?? "",
    expiryDate: row.expiration_date ?? "",
    locationId: row.foodbank_id,
    dietary: [],
    isLowStock: row.status === "low",
    isUrgent: row.status === "out",
  };
}

interface FoodBankContextType {
  inventory: InventoryItem[];
  loading: boolean;
  foodBankId: string | null;
  foodBankName: string | null;
  needsRegistration: boolean;
  onRegistrationComplete: (id: string, name: string) => void;
  toggleUrgent: (id: string) => void;
  toggleLowStock: (id: string) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id">) => Promise<void>;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  deleteInventoryItem: (id: string) => Promise<void>;
  urgentItems: InventoryItem[];
  shifts: VolunteerShift[];
  commitToShift: (id: string) => void;
  banks: FoodBank[];
  togglePinBank: (id: string) => void;
  pinnedBanks: FoodBank[];
}

const defaultShifts: VolunteerShift[] = [
  {
    id: "s1",
    title: "Morning Sorting & Pack",
    date: "Mon Jan 20",
    time: "8:00 AM",
    duration: "3 hrs",
    spotsAvailable: 4,
    location: "Main Warehouse",
    committed: false,
  },
  {
    id: "s2",
    title: "Client Intake Support",
    date: "Tue Jan 21",
    time: "10:00 AM",
    duration: "2 hrs",
    spotsAvailable: 2,
    location: "Front Desk",
    committed: false,
  },
  {
    id: "s3",
    title: "Delivery Driver",
    date: "Wed Jan 22",
    time: "9:00 AM",
    duration: "4 hrs",
    spotsAvailable: 1,
    location: "Loading Bay",
    committed: false,
  },
  {
    id: "s4",
    title: "Evening Inventory Count",
    date: "Thu Jan 23",
    time: "5:00 PM",
    duration: "2 hrs",
    spotsAvailable: 6,
    location: "Main Warehouse",
    committed: false,
  },
  {
    id: "s5",
    title: "Weekend Community Drive",
    date: "Sat Jan 25",
    time: "9:00 AM",
    duration: "5 hrs",
    spotsAvailable: 10,
    location: "Community Center",
    committed: false,
  },
];

const defaultBanks: FoodBank[] = [
  {
    id: "b1",
    name: "Greenway Community Food Bank",
    address: "145 Harvest Lane, Eastside",
    distance: "0.4 mi",
    hours: "Mon–Fri 9am–5pm",
    phone: "(555) 012-3456",
    isOpen: true,
    urgentItems: ["Whole Wheat Bread", "Baby Formula"],
    pinned: true,
    rating: 4.8,
    dietary: ["GF", "Halal", "Kosher", "Vegan"],
  },
  {
    id: "b2",
    name: "Sunrise Pantry & Kitchen",
    address: "88 Cedar Ave, Northville",
    distance: "1.2 mi",
    hours: "Tue, Thu 10am–6pm",
    phone: "(555) 098-7654",
    isOpen: false,
    urgentItems: ["Gluten-Free Oats"],
    pinned: false,
    rating: 4.5,
    dietary: ["GF", "Vegan"],
  },
  {
    id: "b3",
    name: "Sacred Heart Food Mission",
    address: "210 Mission Blvd",
    distance: "1.8 mi",
    hours: "Mon, Wed, Fri 8am–3pm",
    phone: "(555) 234-5678",
    isOpen: true,
    urgentItems: ["Canned Chickpeas", "Peanut Butter"],
    pinned: true,
    rating: 4.9,
    dietary: ["Halal", "Kosher"],
  },
  {
    id: "b4",
    name: "Valley Harvest Collective",
    address: "55 River Rd, Westend",
    distance: "2.3 mi",
    hours: "Sat 9am–1pm",
    phone: "(555) 345-6789",
    isOpen: false,
    urgentItems: [],
    pinned: false,
    rating: 4.2,
    dietary: ["Vegan", "GF"],
  },
  {
    id: "b5",
    name: "Community Roots Pantry",
    address: "320 Oak Street, Midtown",
    distance: "3.1 mi",
    hours: "Mon–Sat 9am–4pm",
    phone: "(555) 456-7890",
    isOpen: true,
    urgentItems: ["Lentil Soup"],
    pinned: false,
    rating: 4.6,
    dietary: ["GF", "Halal", "Vegan"],
  },
];

const FoodBankContext = createContext<FoodBankContextType | undefined>(undefined);

export const FoodBankProvider = ({ children }: { children: ReactNode }) => {
  const [foodBankId, setFoodBankId] = useState<string | null>(null);
  const [foodBankName, setFoodBankName] = useState<string | null>(null);
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [shifts, setShifts] = useState<VolunteerShift[]>(defaultShifts);
  const [banks, setBanks] = useState<FoodBank[]>(defaultBanks);

  // Read the stored role once — donors and recipients never need the food bank lookup.
  const role = globalThis.localStorage.getItem("foodshare_role");

  // On mount, check whether the logged-in Clerk user has a food bank row in D1.
  // Only runs for the bank role — skipped entirely for donor and user roles.
  useEffect(() => {
    if (role !== "bank") {
      // oxlint-disable-next-line react/react-compiler -- intentional immediate load resolution for non-bank roles
      setLoading(false);
      return;
    }
    void apiClient
      .get("food-bank")
      .json<ApiFoodBank>()
      .then(
        // oxlint-disable-next-line promise/always-return -- void callbacks, no return value needed
        (result) => {
          if (result.exists && result.id !== undefined) {
            setFoodBankId(result.id);
            setFoodBankName(result.name ?? null);
          } else {
            setNeedsRegistration(true);
            setLoading(false);
          }
        },
        () => {
          // Not signed in yet — inventory stays empty, no modal shown.
          setLoading(false);
        },
      );
  }, [role]);

  const refetch = useCallback(async (id: string) => {
    const rows = await apiClient.get(`food-items?foodbankId=${id}`).json<ApiFoodItem[]>();
    setInventory(rows.map((row) => mapRow(row)));
  }, []);

  // Load inventory from D1 once foodBankId is resolved.
  useEffect(() => {
    if (foodBankId === null) {
      return;
    }
    // oxlint-disable-next-line react/react-compiler -- loading state is set in async callback, not synchronously
    void refetch(foodBankId).then(
      // oxlint-disable-next-line promise/always-return -- void callbacks, no return value needed
      () => {
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );
  }, [foodBankId, refetch]);

  // Called by FoodBankRegistrationModal after a successful POST /api/food-bank.
  const onRegistrationComplete = useCallback((id: string, name: string) => {
    setFoodBankId(id);
    setFoodBankName(name);
    setNeedsRegistration(false);
  }, []);

  const toggleUrgent = useCallback((id: string) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isUrgent: !item.isUrgent } : item)),
    );
  }, []);

  const toggleLowStock = useCallback((id: string) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isLowStock: !item.isLowStock } : item)),
    );
  }, []);

  const addInventoryItem = useCallback(
    async (item: Omit<InventoryItem, "id">) => {
      if (foodBankId === null) {
        return;
      }
      await apiClient.post("food-items", {
        json: {
          foodbank_id: foodBankId,
          item_name: item.name,
          category: item.category,
          quantity: item.quantity,
          unit: item.unit,
          expiration_date: item.expiryDate || null,
        },
      });
      await refetch(foodBankId);
    },
    [foodBankId, refetch],
  );

  const updateInventoryItem = useCallback(
    async (id: string, updates: Partial<InventoryItem>) => {
      if (foodBankId === null) {
        return;
      }
      const body: Record<string, string | number | null> = {};
      if (updates.name !== undefined) {
        body.item_name = updates.name;
      }
      if (updates.category !== undefined) {
        body.category = updates.category;
      }
      if (updates.quantity !== undefined) {
        body.quantity = updates.quantity;
      }
      if (updates.unit !== undefined) {
        body.unit = updates.unit;
      }
      if (updates.expiryDate !== undefined) {
        body.expiration_date = updates.expiryDate || null;
      }
      await apiClient.put(`food-items/${id}`, { json: body });
      await refetch(foodBankId);
    },
    [foodBankId, refetch],
  );

  const deleteInventoryItem = useCallback(
    async (id: string) => {
      if (foodBankId === null) {
        return;
      }
      await apiClient.delete(`food-items/${id}`);
      await refetch(foodBankId);
    },
    [foodBankId, refetch],
  );

  const commitToShift = useCallback((id: string) => {
    setShifts((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              committed: !s.committed,
              spotsAvailable: s.committed ? s.spotsAvailable + 1 : s.spotsAvailable - 1,
            }
          : s,
      ),
    );
  }, []);

  const togglePinBank = useCallback((id: string) => {
    setBanks((prev) => prev.map((b) => (b.id === id ? { ...b, pinned: !b.pinned } : b)));
  }, []);

  const urgentItems = useMemo(
    () => inventory.filter((item) => item.isUrgent || item.isLowStock),
    [inventory],
  );

  const pinnedBanks = useMemo(() => banks.filter((b) => b.pinned), [banks]);

  const value = useMemo<FoodBankContextType>(
    () => ({
      inventory,
      loading,
      foodBankId,
      foodBankName,
      needsRegistration,
      onRegistrationComplete,
      toggleUrgent,
      toggleLowStock,
      addInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      urgentItems,
      shifts,
      commitToShift,
      banks,
      togglePinBank,
      pinnedBanks,
    }),
    [
      inventory,
      loading,
      foodBankId,
      foodBankName,
      needsRegistration,
      onRegistrationComplete,
      toggleUrgent,
      toggleLowStock,
      addInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      urgentItems,
      shifts,
      commitToShift,
      banks,
      togglePinBank,
      pinnedBanks,
    ],
  );

  return <FoodBankContext.Provider value={value}>{children}</FoodBankContext.Provider>;
};

export const useFoodBank = () => {
  const ctx = useContext(FoodBankContext);
  if (!ctx) {
    throw new Error("useFoodBank must be used within FoodBankProvider");
  }
  return ctx;
};
