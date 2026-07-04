import { clerkMiddleware, getAuth } from "@hono/clerk-auth";
import { routeAgentRequest } from "agents";
import { Hono } from "hono";

import { enrichItem } from "./lib/inventory";
import type { FoodItemRow } from "./lib/inventory";

export { InventoryAgent } from "./agents/inventory-agent";

interface FoodBankRow {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  opening_hours: string | null;
  closing_hours: string | null;
  opening_date: string | null;
}

const app = new Hono<{ Bindings: Env }>();

app.use("*", clerkMiddleware());

// GET /api/food-items?foodbankId= — returns items enriched with status + expiry warning.
// Optionally filter by category.
app.get("/api/food-items", async (c) => {
  const { userId } = getAuth(c);
  if (userId === null) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const foodbankId = c.req.query("foodbankId");
  const category = c.req.query("category");

  if (foodbankId === undefined || foodbankId === "") {
    return c.json({ error: "foodbankId is required" }, 400);
  }

  let query = "SELECT * FROM food_items WHERE foodbank_id = ?";
  const params: (string | number)[] = [foodbankId];

  if (category !== undefined && category !== "") {
    query += " AND category = ?";
    params.push(category);
  }

  query += " ORDER BY item_name ASC";

  const result = await c.env.FOOD_BANK_DB.prepare(query)
    .bind(...params)
    .all<FoodItemRow>();

  return c.json(result.results.map(enrichItem));
});

// POST /api/food-items
// Inserts a new food item. Generates a UUID for the id.
app.post("/api/food-items", async (c) => {
  const { userId } = getAuth(c);
  if (userId === null) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const body = await c.req.json<{
    foodbank_id: string;
    item_name: string;
    category?: string;
    quantity: number;
    unit?: string;
    expiration_date?: string;
  }>();

  if (!body.foodbank_id || !body.item_name) {
    return c.json({ error: "foodbank_id, item_name and quantity are required" }, 400);
  }

  const id = globalThis.crypto.randomUUID();

  await c.env.FOOD_BANK_DB.prepare(
    `INSERT INTO food_items (id, foodbank_id, item_name, category, quantity, unit, expiration_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      body.foodbank_id,
      body.item_name,
      body.category ?? null,
      body.quantity,
      body.unit ?? null,
      body.expiration_date ?? null,
    )
    .run();

  const row = await c.env.FOOD_BANK_DB.prepare("SELECT * FROM food_items WHERE id = ?")
    .bind(id)
    .first<FoodItemRow>();

  return c.json(enrichItem(row!), 201);
});

// PUT /api/food-items/:id
// Updates an existing food item. Only supplied fields are changed.
app.put("/api/food-items/:id", async (c) => {
  const { userId } = getAuth(c);
  if (userId === null) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const id = c.req.param("id");
  const body = await c.req.json<
    Partial<{
      item_name: string;
      category: string;
      quantity: number;
      unit: string;
      expiration_date: string;
    }>
  >();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (body.item_name !== undefined) {
    fields.push("item_name = ?");
    values.push(body.item_name);
  }
  if (body.category !== undefined) {
    fields.push("category = ?");
    values.push(body.category);
  }
  if (body.quantity !== undefined) {
    fields.push("quantity = ?");
    values.push(body.quantity);
  }
  if (body.unit !== undefined) {
    fields.push("unit = ?");
    values.push(body.unit);
  }
  if (body.expiration_date !== undefined) {
    fields.push("expiration_date = ?");
    values.push(body.expiration_date);
  }

  if (fields.length === 0) {
    return c.json({ error: "No fields to update" }, 400);
  }

  values.push(id);

  await c.env.FOOD_BANK_DB.prepare(`UPDATE food_items SET ${fields.join(", ")} WHERE id = ?`)
    .bind(...values)
    .run();

  const row = await c.env.FOOD_BANK_DB.prepare("SELECT * FROM food_items WHERE id = ?")
    .bind(id)
    .first<FoodItemRow>();

  if (!row) {
    return c.json({ error: "Item not found" }, 404);
  }

  return c.json(enrichItem(row));
});

// DELETE /api/food-items/:id
// Deletes a food item by id.
app.delete("/api/food-items/:id", async (c) => {
  const { userId } = getAuth(c);
  if (userId === null) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const id = c.req.param("id");

  const { meta } = await c.env.FOOD_BANK_DB.prepare("DELETE FROM food_items WHERE id = ?")
    .bind(id)
    .run();

  if (meta.changes === 0) {
    return c.json({ error: "Item not found" }, 404);
  }

  return c.json({ success: true, id });
});

// GET /api/food-bank — looks up the food bank row for the logged-in Clerk user.
// Returns the row if found, or { exists: false } if the user has not registered yet.
app.get("/api/food-bank", async (c) => {
  const { userId } = getAuth(c);
  if (userId === null) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const row = await c.env.FOOD_BANK_DB.prepare("SELECT * FROM food_banks WHERE id = ?")
    .bind(userId)
    .first<FoodBankRow>();

  if (!row) {
    return c.json({ exists: false });
  }

  return c.json({ exists: true, ...row });
});

// POST /api/food-bank — registers a new food bank for the logged-in Clerk user.
// The Clerk userId is used as the food_banks primary key.
app.post("/api/food-bank", async (c) => {
  const { userId } = getAuth(c);
  if (userId === null) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const body = await c.req.json<{
    name: string;
    address?: string;
    phone?: string;
    opening_hours?: string;
    closing_hours?: string;
    opening_date?: string;
  }>();

  if (!body.name) {
    return c.json({ error: "name is required" }, 400);
  }

  const existing = await c.env.FOOD_BANK_DB.prepare("SELECT id FROM food_banks WHERE id = ?")
    .bind(userId)
    .first<{ id: string }>();

  if (existing) {
    return c.json({ error: "Food bank already registered" }, 409);
  }

  await c.env.FOOD_BANK_DB.prepare(
    `INSERT INTO food_banks (id, name, address, phone, opening_hours, closing_hours, opening_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      userId,
      body.name,
      body.address ?? null,
      body.phone ?? null,
      body.opening_hours ?? null,
      body.closing_hours ?? null,
      body.opening_date ?? null,
    )
    .run();

  const row = await c.env.FOOD_BANK_DB.prepare("SELECT * FROM food_banks WHERE id = ?")
    .bind(userId)
    .first<FoodBankRow>();

  return c.json({ exists: true, ...row! }, 201);
});

export default {
  async fetch(request: Request, env: Env) {
    return (await routeAgentRequest(request, env)) ?? app.fetch(request, env);
  },
} satisfies ExportedHandler<Env>;
