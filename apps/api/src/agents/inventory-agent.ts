import { Think } from "@cloudflare/think";
import { tool } from "ai";
import type { ToolSet } from "ai";
import { createWorkersAI } from "workers-ai-provider";
import { z } from "zod";

import { enrichItem, isExpiringSoon } from "../lib/inventory";
import type { FoodItemRow } from "../lib/inventory";

export class InventoryAgent extends Think<Env> {
  getModel() {
    return createWorkersAI({ binding: this.env.AI })("@cf/zai-org/glm-4.7-flash");
  }

  getSystemPrompt() {
    return `You are an inventory management assistant for a food bank.
You help staff update and query inventory by adding items, updating quantities, removing items, and checking for items expiring soon.

Rules:
- Always call getInventory before addItem or updateQuantity to verify the current state first.
- If a staff member asks to add an item, check if it already exists. If it does, suggest updating the quantity instead.
- If an updateQuantity call would not change the value, say so and skip the write.
- Before removing an item, confirm with the staff member.
- Be concise — responses may be read aloud via voice input.
- When listing items, use a short bullet format.`;
  }

  getTools(): ToolSet {
    const foodBankId = this.name;

    return {
      getInventory: tool({
        description:
          "Get the current inventory for this food bank. Optionally filter by category. Always call this before addItem or updateQuantity.",
        inputSchema: z.object({
          category: z
            .string()
            .optional()
            .describe("Optional category filter, e.g. 'Grains', 'Canned Goods'"),
        }),
        execute: async ({ category }) => {
          let query = "SELECT * FROM food_items WHERE foodbank_id = ? ORDER BY item_name ASC";
          const params: (string | number)[] = [foodBankId];

          if (category !== undefined && category !== "") {
            query =
              "SELECT * FROM food_items WHERE foodbank_id = ? AND category = ? ORDER BY item_name ASC";
            params.splice(1, 0, category);
          }

          const result = await this.env.FOOD_BANK_DB.prepare(query)
            .bind(...params)
            .all<FoodItemRow>();

          return result.results.map((row) => enrichItem(row));
        },
      }),

      addItem: tool({
        description:
          "Add a new food item to inventory. Checks for an existing item with the same name first. If one exists, returns it instead of inserting.",
        inputSchema: z.object({
          item_name: z.string().describe("Name of the food item"),
          category: z.string().optional().describe("Category, e.g. 'Grains'"),
          quantity: z.number().describe("Initial quantity"),
          unit: z.string().optional().describe("Unit of measure, e.g. 'cans', 'lbs', 'boxes'"),
          expiration_date: z.string().optional().describe("Expiration date in YYYY-MM-DD format"),
        }),
        execute: async ({ item_name, category, quantity, unit, expiration_date }) => {
          const existing = await this.env.FOOD_BANK_DB.prepare(
            "SELECT * FROM food_items WHERE foodbank_id = ? AND item_name = ? COLLATE NOCASE",
          )
            .bind(foodBankId, item_name)
            .first<FoodItemRow>();

          if (existing) {
            return {
              already_exists: true,
              message: `"${existing.item_name}" already exists with quantity ${existing.quantity} ${existing.unit ?? ""}. Did you mean to update the quantity instead?`,
              item: enrichItem(existing),
            };
          }

          const id = globalThis.crypto.randomUUID();

          await this.env.FOOD_BANK_DB.prepare(
            `INSERT INTO food_items (id, foodbank_id, item_name, category, quantity, unit, expiration_date)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
          )
            .bind(
              id,
              foodBankId,
              item_name,
              category ?? null,
              quantity,
              unit ?? null,
              expiration_date ?? null,
            )
            .run();

          const row = await this.env.FOOD_BANK_DB.prepare("SELECT * FROM food_items WHERE id = ?")
            .bind(id)
            .first<FoodItemRow>();

          return { already_exists: false, item: enrichItem(row!) };
        },
      }),

      updateQuantity: tool({
        description:
          "Update the quantity of an existing food item by its ID. Checks the current quantity first and skips the write if unchanged.",
        inputSchema: z.object({
          item_id: z.string().describe("The ID of the food item to update"),
          quantity: z.number().describe("The new quantity"),
        }),
        execute: async ({ item_id, quantity }) => {
          const current = await this.env.FOOD_BANK_DB.prepare(
            "SELECT * FROM food_items WHERE id = ?",
          )
            .bind(item_id)
            .first<FoodItemRow>();

          if (!current) {
            return { success: false, message: "Item not found." };
          }

          if (current.quantity === quantity) {
            return {
              success: false,
              no_change: true,
              message: `No change needed — "${current.item_name}" already has quantity ${quantity} ${current.unit ?? ""}.`,
            };
          }

          await this.env.FOOD_BANK_DB.prepare("UPDATE food_items SET quantity = ? WHERE id = ?")
            .bind(quantity, item_id)
            .run();

          const updated = await this.env.FOOD_BANK_DB.prepare(
            "SELECT * FROM food_items WHERE id = ?",
          )
            .bind(item_id)
            .first<FoodItemRow>();

          return { success: true, item: enrichItem(updated!) };
        },
      }),

      removeItem: tool({
        description: "Delete a food item from inventory by its ID.",
        inputSchema: z.object({
          item_id: z.string().describe("The ID of the food item to remove"),
        }),
        execute: async ({ item_id }) => {
          const existing = await this.env.FOOD_BANK_DB.prepare(
            "SELECT item_name FROM food_items WHERE id = ?",
          )
            .bind(item_id)
            .first<{ item_name: string }>();

          if (!existing) {
            return { success: false, message: "Item not found." };
          }

          await this.env.FOOD_BANK_DB.prepare("DELETE FROM food_items WHERE id = ?")
            .bind(item_id)
            .run();

          return {
            success: true,
            message: `"${existing.item_name}" has been removed from inventory.`,
          };
        },
      }),

      notifyExpiringSoon: tool({
        description:
          "Check which food items are expiring soon. Returns a list of items expiring within the given number of days (default 7).",
        inputSchema: z.object({
          within_days: z.number().optional().describe("Number of days to look ahead (default 7)"),
        }),
        execute: async ({ within_days = 7 }) => {
          const result = await this.env.FOOD_BANK_DB.prepare(
            `SELECT * FROM food_items
             WHERE foodbank_id = ?
               AND expiration_date IS NOT NULL
               AND expiration_date != ''
             ORDER BY expiration_date ASC`,
          )
            .bind(foodBankId)
            .all<FoodItemRow>();

          const expiring = result.results.filter((row) =>
            isExpiringSoon(row.expiration_date, within_days),
          );

          if (expiring.length === 0) {
            return {
              count: 0,
              message: `No items expiring within ${within_days} days.`,
              items: [],
            };
          }

          return {
            count: expiring.length,
            message: `${expiring.length} item${expiring.length === 1 ? "" : "s"} expiring within ${within_days} days.`,
            items: expiring.map((row) => enrichItem(row)),
          };
        },
      }),
    };
  }
}
