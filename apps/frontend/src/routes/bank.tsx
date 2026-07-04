import { Button } from "@ai-starter/ui/components/button";
import { Input } from "@ai-starter/ui/components/input";
import { Label } from "@ai-starter/ui/components/label";
import { Switch } from "@ai-starter/ui/components/switch";
import { Show, RedirectToSignIn } from "@clerk/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Package,
  AlertTriangle,
  ToggleLeft,
  ToggleRight,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  TrendingDown,
  Bell,
  Search,
  FileSpreadsheet,
  Bot,
} from "lucide-react";
import React, { useState } from "react";

import { AiAgentChat } from "../components/AiAgentChat";
import { CsvImportDrawer } from "../components/CsvImportDrawer";
import { FoodBankRegistrationModal } from "../components/FoodBankRegistrationModal";
import GlobalNav from "../components/GlobalNav";
import RestrictionBadge from "../components/RestrictionBadge";
import { useFoodBank } from "../context/FoodBankContext";
import type { InventoryItem, DietaryTag } from "../context/FoodBankContext";
import { ROLE_KEY } from "./select-role";

const CATEGORIES = [
  "Bakery",
  "Grains",
  "Legumes",
  "Canned Goods",
  "Breakfast",
  "Protein",
  "Spreads",
  "Oils",
  "Infant",
  "Produce",
];
const ALL_DIETARY: DietaryTag[] = ["GF", "Halal", "Kosher", "Vegan", "Nut-Free"];

const emptyForm = {
  name: "",
  category: "Grains",
  quantity: 0,
  unit: "units",
  dietary: [] as DietaryTag[],
  isUrgent: false,
  isLowStock: false,
  expiryDate: "",
  locationId: "bank-1",
};

export const Route = createFileRoute("/bank")({
  component: BankAdminPage,
});

function BankAdminContent() {
  const {
    inventory,
    loading,
    toggleUrgent,
    toggleLowStock,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    urgentItems,
    needsRegistration,
    onRegistrationComplete,
    foodBankName,
    foodBankId,
  } = useFoodBank();

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [csvDrawerOpen, setCsvDrawerOpen] = useState(false);
  const [aiAgentOpen, setAiAgentOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [editForm, setEditForm] = useState<Partial<InventoryItem>>({});
  const [sortBy, setSortBy] = useState<"name" | "quantity" | "urgent">("urgent");
  const [activeTab, setActiveTab] = useState<"stock" | "urgent">("stock");

  const filtered = inventory
    .filter((item) => {
      const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCategory === "All" || item.category === filterCategory;
      return matchSearch && matchCat;
    })
    .toSorted((a, b) => {
      if (sortBy === "urgent") {return (b.isUrgent ? 1 : 0) - (a.isUrgent ? 1 : 0);}
      if (sortBy === "quantity") {return a.quantity - b.quantity;}
      return a.name.localeCompare(b.name);
    });

  const handleAdd = () => {
    if (!form.name.trim()) {
      return;
    }
    void addInventoryItem(form);
    setForm({ ...emptyForm });
    setShowAddForm(false);
  };

  const startEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const saveEdit = () => {
    if (editingId !== null && editForm.name) {
      void updateInventoryItem(editingId, editForm);
      setEditingId(null);
      setEditForm({});
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const toggleFormDietary = (tag: DietaryTag) => {
    setForm((prev) => ({
      ...prev,
      dietary: prev.dietary.includes(tag)
        ? prev.dietary.filter((t) => t !== tag)
        : [...prev.dietary, tag],
    }));
  };

  const urgentCount = urgentItems.length;
  const lowStockCount = inventory.filter((i) => i.isLowStock).length;
  const totalItems = inventory.reduce((s, i) => s + i.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#f7fbf0" }}>
        <GlobalNav />
        <div className="flex items-center justify-center py-32">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4"
            style={{ borderColor: "#8cc63f", borderTopColor: "transparent" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f7fbf0" }}>
      <GlobalNav />

      <FoodBankRegistrationModal open={needsRegistration} onComplete={onRegistrationComplete} />

      <CsvImportDrawer open={csvDrawerOpen} onClose={() =>{  setCsvDrawerOpen(false); }} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-sora text-foreground text-3xl font-bold">Stock Monitor</h1>
            <p className="font-manrope text-muted-foreground mt-1">
              Bank Admin Dashboard — {foodBankName ?? "Loading…"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* AI Agent toggle */}
            <button
              onClick={() =>{  setAiAgentOpen((v) => !v); }}
              className={`font-manrope flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-semibold transition-all ${
                aiAgentOpen
                  ? "text-white shadow-md"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-green-300"
              }`}
              style={aiAgentOpen ? { backgroundColor: "#8cc63f", borderColor: "#8cc63f" } : {}}
            >
              <Bot className="h-4 w-4" />
              AI Agent
              <span
                className={`ml-1 h-2 w-2 rounded-full transition-colors ${aiAgentOpen ? "animate-pulse bg-white" : "bg-muted-foreground/40"}`}
              />
            </button>

            <Button
              onClick={() =>{  setCsvDrawerOpen(true); }}
              variant="outline"
              className="flex items-center gap-2 font-semibold"
              style={{ borderColor: "#d4e8b0", color: "#3d6b1a" }}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Import CSV
            </Button>
            <Button
              onClick={() =>{  setShowAddForm(!showAddForm); }}
              className="flex items-center gap-2 font-semibold text-white"
              style={{ backgroundColor: "#8cc63f" }}
            >
              <Plus className="h-4 w-4" />
              Add Item
            </Button>
          </div>
        </div>

        {/* AI Agent chat interface */}
        {aiAgentOpen && (
          <div className="mb-8">
            <AiAgentChat foodBankId={foodBankId ?? ""} />
          </div>
        )}

        {/* Empty state — shown when no inventory exists and the add form isn't open */}
        {!aiAgentOpen && inventory.length === 0 && !showAddForm && (
          <div className="border-border flex flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-white px-8 py-20 text-center shadow-sm">
            <div
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl"
              style={{ backgroundColor: "#f0f9e0" }}
            >
              <Package className="h-10 w-10" style={{ color: "#8cc63f" }} />
            </div>
            <h2 className="font-sora text-foreground mb-2 text-2xl font-bold">No inventory yet</h2>
            <p className="font-manrope text-muted-foreground mb-8 max-w-sm text-sm leading-relaxed">
              Add items one at a time, or upload a CSV file from Excel or Google Sheets to populate
              your inventory automatically.
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <Button
                onClick={() =>{  setShowAddForm(true); }}
                className="flex items-center gap-2 font-semibold text-white"
                style={{ backgroundColor: "#8cc63f" }}
              >
                <Plus className="h-4 w-4" />
                Add Item Manually
              </Button>
              <Button
                onClick={() =>{  setCsvDrawerOpen(true); }}
                variant="outline"
                className="flex items-center gap-2 font-semibold"
                style={{ borderColor: "#d4e8b0", color: "#3d6b1a" }}
              >
                <FileSpreadsheet className="h-4 w-4" />
                Import from CSV
              </Button>
            </div>
          </div>
        )}

        {/* Stats row + full table — only shown when inventory exists or add form is open */}
        {!aiAgentOpen && (inventory.length > 0 || showAddForm) && (
          <>
            {/* Stats Row */}
            <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: "Total Items",
                  value: inventory.length,
                  icon: Package,
                  color: "#8cc63f",
                  bg: "#f0f9e0",
                },
                {
                  label: "Total Units",
                  value: totalItems,
                  icon: TrendingDown,
                  color: "#3b82f6",
                  bg: "#eff6ff",
                },
                {
                  label: "Low Stock",
                  value: lowStockCount,
                  icon: AlertTriangle,
                  color: "#f59e0b",
                  bg: "#fffbeb",
                },
                {
                  label: "Urgent",
                  value: urgentCount,
                  icon: Bell,
                  color: "#e84c3d",
                  bg: "#fef2f1",
                },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div
                  key={label}
                  className="border-border flex items-center gap-3 rounded-2xl border bg-white p-4 shadow-sm"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: bg }}
                  >
                    <Icon className="h-5 w-5" style={{ color }} />
                  </div>
                  <div>
                    <div className="font-sora text-foreground text-2xl font-bold">{value}</div>
                    <div className="font-manrope text-muted-foreground text-xs">{label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Form */}
            {showAddForm && (
              <div
                className="mb-6 rounded-2xl border-2 border-dashed bg-white p-6 shadow-sm"
                style={{ borderColor: "#8cc63f" }}
              >
                <h3 className="font-sora text-foreground mb-4 text-lg font-bold">
                  Add New Inventory Item
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label className="font-manrope mb-1 block text-sm font-semibold">
                      Item Name *
                    </Label>
                    <Input
                      value={form.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                        setForm((p) => ({ ...p, name: e.target.value })); }
                      }
                      placeholder="e.g. Brown Rice"
                    />
                  </div>
                  <div>
                    <Label className="font-manrope mb-1 block text-sm font-semibold">
                      Category
                    </Label>
                    <select
                      className="border-input bg-background font-manrope w-full rounded-lg border px-3 py-2 text-sm"
                      value={form.category}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                        setForm((p) => ({ ...p, category: e.target.value })); }
                      }
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="font-manrope mb-1 block text-sm font-semibold">
                      Quantity
                    </Label>
                    <Input
                      type="number"
                      value={form.quantity}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                        setForm((p) => ({ ...p, quantity: Number(e.target.value) })); }
                      }
                    />
                  </div>
                  <div>
                    <Label className="font-manrope mb-1 block text-sm font-semibold">Unit</Label>
                    <Input
                      value={form.unit}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                        setForm((p) => ({ ...p, unit: e.target.value })); }
                      }
                      placeholder="cans, bags, boxes..."
                    />
                  </div>
                  <div>
                    <Label className="font-manrope mb-1 block text-sm font-semibold">
                      Expiry Date
                    </Label>
                    <Input
                      type="date"
                      value={form.expiryDate}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                        setForm((p) => ({ ...p, expiryDate: e.target.value })); }
                      }
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Label className="font-manrope mb-2 block text-sm font-semibold">
                    Dietary Tags
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_DIETARY.map((tag) => (
                      <button
                        key={tag}
                        onClick={() =>{  toggleFormDietary(tag); }}
                        className={`rounded-full border px-3 py-1 text-xs font-bold transition-opacity ${form.dietary.includes(tag) ? "opacity-100" : "opacity-40"}`}
                        style={{
                          backgroundColor:
                            tag === "GF"
                              ? "#dcfce7"
                              : tag === "Halal"
                                ? "#f3e8ff"
                                : tag === "Kosher"
                                  ? "#dbeafe"
                                  : tag === "Vegan"
                                    ? "#d1fae5"
                                    : "#ffedd5",
                        }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.isUrgent}
                      onCheckedChange={(v: boolean) =>{  setForm((p) => ({ ...p, isUrgent: v })); }}
                    />
                    <Label className="font-manrope text-sm">Mark Urgent</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.isLowStock}
                      onCheckedChange={(v: boolean) =>{  setForm((p) => ({ ...p, isLowStock: v })); }}
                    />
                    <Label className="font-manrope text-sm">Low Stock</Label>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <Button
                    onClick={handleAdd}
                    className="text-white"
                    style={{ backgroundColor: "#8cc63f" }}
                  >
                    <Check className="mr-1 h-4 w-4" /> Save Item
                  </Button>
                  <Button variant="outline" onClick={() =>{  setShowAddForm(false); }}>
                    <X className="mr-1 h-4 w-4" /> Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="mb-6 flex gap-2">
              {(["stock", "urgent"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() =>{  setActiveTab(tab); }}
                  className={`font-manrope rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${activeTab === tab ? "text-white" : "border-border text-muted-foreground hover:bg-muted border bg-white"}`}
                  style={
                    activeTab === tab
                      ? { backgroundColor: tab === "urgent" ? "#e84c3d" : "#8cc63f" }
                      : {}
                  }
                >
                  {tab === "stock"
                    ? `All Stock (${inventory.length})`
                    : `Urgent Needs (${urgentCount})`}
                </button>
              ))}
            </div>

            {activeTab === "stock" && (
              <>
                {/* Filters */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      className="pl-9"
                      placeholder="Search items..."
                      value={search}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                        setSearch(e.target.value); }
                      }
                    />
                  </div>
                  <select
                    className="border-input font-manrope rounded-lg border bg-white px-3 py-2 text-sm"
                    value={filterCategory}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                      setFilterCategory(e.target.value); }
                    }
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    className="border-input font-manrope rounded-lg border bg-white px-3 py-2 text-sm"
                    value={sortBy}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>{ 
                      setSortBy(e.target.value as "name" | "quantity" | "urgent"); }
                    }
                  >
                    <option value="urgent">Sort: Urgent First</option>
                    <option value="quantity">Sort: Lowest Qty</option>
                    <option value="name">Sort: Name A-Z</option>
                  </select>
                </div>

                {/* Table */}
                <div className="border-border overflow-hidden rounded-2xl border bg-white shadow-sm">
                  <div className="bg-muted text-muted-foreground font-manrope border-border hidden grid-cols-[2fr_1fr_1fr_2fr_1fr_1fr_auto] gap-4 border-b px-6 py-3 text-xs font-semibold tracking-wide uppercase lg:grid">
                    <span>Item</span>
                    <span>Category</span>
                    <span>Qty</span>
                    <span>Dietary Tags</span>
                    <span>Expiry</span>
                    <span>Status</span>
                    <span>Actions</span>
                  </div>

                  <div className="divide-border divide-y">
                    {filtered.map((item) => (
                      <div
                        key={item.id}
                        className={`px-4 py-4 lg:px-6 ${item.isLowStock || item.isUrgent ? "bg-red-50" : ""}`}
                      >
                        {editingId === item.id ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <Input
                                value={editForm.name ?? ""}
                                onChange={(
                                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                                ) =>{  setEditForm((p) => ({ ...p, name: e.target.value })); }}
                                placeholder="Name"
                              />
                              <Input
                                type="number"
                                value={editForm.quantity ?? 0}
                                onChange={(
                                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                                ) =>{ 
                                  setEditForm((p) => ({ ...p, quantity: Number(e.target.value) })); }
                                }
                                placeholder="Qty"
                              />
                              <Input
                                value={editForm.unit ?? ""}
                                onChange={(
                                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                                ) =>{  setEditForm((p) => ({ ...p, unit: e.target.value })); }}
                                placeholder="Unit"
                              />
                            </div>
                            <div className="flex gap-3">
                              <Button
                                size="sm"
                                onClick={saveEdit}
                                className="text-white"
                                style={{ backgroundColor: "#8cc63f" }}
                              >
                                <Check className="mr-1 h-3 w-3" /> Save
                              </Button>
                              <Button size="sm" variant="outline" onClick={cancelEdit}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[2fr_1fr_1fr_2fr_1fr_1fr_auto] lg:items-center lg:gap-4">
                            <div className="flex items-center gap-2">
                              {(item.isUrgent || item.isLowStock) && (
                                <AlertTriangle
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: "#e84c3d" }}
                                />
                              )}
                              <span className="font-manrope text-foreground text-sm font-semibold">
                                {item.name}
                              </span>
                            </div>
                            <span className="font-manrope text-muted-foreground text-xs">
                              <span className="font-semibold lg:hidden">Cat: </span>
                              {item.category}
                            </span>
                            <span
                              className={`font-sora text-sm font-bold ${item.quantity <= 5 ? "text-red-600" : (item.quantity <= 15 ? "text-amber-600" : "text-foreground")}`}
                            >
                              <span className="font-manrope text-foreground font-semibold lg:hidden">
                                Qty:{" "}
                              </span>
                              {item.quantity} {item.unit}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {item.dietary.length === 0 ? (
                                <span className="text-muted-foreground text-xs">—</span>
                              ) : (
                                item.dietary.map((tag) => (
                                  <RestrictionBadge key={tag} tag={tag} size="sm" />
                                ))
                              )}
                            </div>
                            <span className="font-manrope text-muted-foreground text-xs">
                              <span className="font-semibold lg:hidden">Exp: </span>
                              {item.expiryDate || "—"}
                            </span>
                            <div className="flex flex-row gap-2 lg:flex-col">
                              <button
                                onClick={() =>{  toggleUrgent(item.id); }}
                                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${item.isUrgent ? "text-white" : "bg-muted text-muted-foreground"}`}
                                style={item.isUrgent ? { backgroundColor: "#e84c3d" } : {}}
                                title="Toggle Urgent"
                              >
                                {item.isUrgent ? (
                                  <ToggleRight className="h-3 w-3" />
                                ) : (
                                  <ToggleLeft className="h-3 w-3" />
                                )}
                                Urgent
                              </button>
                              <button
                                onClick={() =>{  toggleLowStock(item.id); }}
                                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${item.isLowStock ? "bg-amber-500 text-white" : "bg-muted text-muted-foreground"}`}
                                title="Toggle Low Stock"
                              >
                                {item.isLowStock ? (
                                  <ToggleRight className="h-3 w-3" />
                                ) : (
                                  <ToggleLeft className="h-3 w-3" />
                                )}
                                Low Stock
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>{  startEdit(item); }}
                                className="hover:bg-muted rounded-lg p-1.5 transition-colors"
                                title="Edit"
                              >
                                <Edit3 className="text-muted-foreground h-4 w-4" />
                              </button>
                              <button
                                onClick={() => deleteInventoryItem(item.id)}
                                className="rounded-lg p-1.5 transition-colors hover:bg-red-50"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" style={{ color: "#e84c3d" }} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    {filtered.length === 0 && (
                      <div className="px-6 py-12 text-center">
                        <Package className="text-muted-foreground mx-auto mb-3 h-12 w-12 opacity-40" />
                        <p className="font-manrope text-muted-foreground">
                          No items match your search
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Urgent Needs Tab */}
            {activeTab === "urgent" && (
              <div className="space-y-4">
                <div
                  className="mb-2 flex items-center gap-3 rounded-2xl border-2 p-4"
                  style={{ backgroundColor: "#fef2f1", borderColor: "#fca5a5" }}
                >
                  <Bell className="h-5 w-5 shrink-0" style={{ color: "#e84c3d" }} />
                  <p className="font-manrope text-sm" style={{ color: "#991b1b" }}>
                    These items are marked Urgent and are <strong>live on the Donor feed</strong>.
                    Donors can see these needs in real time.
                  </p>
                </div>
                {urgentItems.length === 0 ? (
                  <div className="border-border rounded-2xl border bg-white p-12 text-center">
                    <Check className="mx-auto mb-3 h-12 w-12" style={{ color: "#8cc63f" }} />
                    <p className="font-sora text-foreground font-semibold">All stocked up!</p>
                    <p className="font-manrope text-muted-foreground mt-1 text-sm">
                      No urgent needs at this time.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {urgentItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border-2 bg-white p-5 shadow-sm"
                        style={{ borderColor: "#fca5a5" }}
                      >
                        <div className="mb-3 flex items-start justify-between">
                          <div>
                            <h4 className="font-sora text-foreground font-bold">{item.name}</h4>
                            <p className="font-manrope text-muted-foreground text-xs">
                              {item.category}
                            </p>
                          </div>
                          <span
                            className="font-sora rounded-full px-2 py-1 text-xs font-bold text-white"
                            style={{ backgroundColor: "#e84c3d" }}
                          >
                            {item.isLowStock ? "Low Stock" : "Urgent"}
                          </span>
                        </div>
                        <p className="font-manrope mb-3 text-sm">
                          <span className="font-semibold">{item.quantity}</span> {item.unit}{" "}
                          remaining
                        </p>
                        <div className="mb-4 flex flex-wrap gap-1">
                          {item.dietary.map((tag) => (
                            <RestrictionBadge key={tag} tag={tag} size="sm" />
                          ))}
                        </div>
                        <button
                          onClick={() =>{  toggleUrgent(item.id); }}
                          className="hover:bg-muted font-manrope w-full rounded-xl border py-2 text-xs font-semibold transition-colors"
                        >
                          Remove from Urgent
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BankAdminPage() {
  return (
    <>
      <Show when="signed-in">
        <RoleGuard requiredRole="bank">
          <BankAdminContent />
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
