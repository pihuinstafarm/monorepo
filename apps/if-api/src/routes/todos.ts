import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, like } from "@repo/db/drizzle-orm";
import { requireAuth, optionalAuth } from "../middleware/auth";

const route = new Hono();

// Validation schemas
const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  status: z.enum(["pending", "in-progress", "completed"]).default("pending"),
  dueDate: z.string().optional(),
  assignedTo: z.string().optional(),
});

const updateTodoSchema = createTodoSchema.partial();

// Get all todos
route.get("/", optionalAuth, async (c) => {
  try {
    const result = await db.select().from(s.todos);
    return c.json({ data: result });
  } catch (error) {
    return c.json({ error: "Failed to fetch todos" }, 500);
  }
});

// Get todo by ID
route.get("/:id", optionalAuth, async (c) => {
  try {
    const id = c.req.param("id");
    const result = await db
      .select()
      .from(s.todos)
      .where(eq(s.todos.id, id))
      .limit(1);

    if (result.length === 0) {
      return c.json({ error: "Todo not found" }, 404);
    }

    return c.json({ data: result }[0]);
  } catch (error) {
    return c.json({ error: "Failed to fetch todo" }, 500);
  }
});

// Create new todo
route.post(
  "/",
  requireAuth,
  zValidator("json", createTodoSchema),
  async (c) => {
    try {
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      const result = await db
        .insert(s.todos)
        .values({
          ...data,
          createdBy: authUser.uid,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      return c.json({ data: result }[0], 201);
    } catch (error) {
      return c.json({ error: "Failed to create todo" }, 409);
    }
  }
);

// Delete todo
route.delete("/:id", requireAuth, async (c) => {
  try {
    const id = c.req.param("id");
    const authUser = c.get("authUser");

    const result = await db
      .delete(s.todos)
      .where(eq(s.todos.id, id))
      .returning();

    if (result.length === 0) {
      return c.json({ error: "Todo not found" }, 404);
    }

    return c.json(
      {
        message: "Todo deleted successfully",
        deletedBy: authUser.uid,
      },
      200
    );
  } catch (error) {
    return c.json({ error: "Failed to delete todo" }, 500);
  }
});

// Update todo (PATCH)
route.patch(
  "/:id",
  requireAuth,
  zValidator("json", updateTodoSchema),
  async (c) => {
    try {
      const id = c.req.param("id");
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      // Check if todo exists
      const existing = await db
        .select()
        .from(s.todos)
        .where(eq(s.todos.id, id))
        .limit(1);

      if (existing.length === 0) {
        return c.json({ error: "Todo not found" }, 404);
      }

      const result = await db
        .update(s.todos)
        .set({
          ...data,
          updatedBy: authUser.uid,
          updatedAt: new Date(),
        })
        .where(eq(s.todos.id, id))
        .returning();

      return c.json({ data: result }[0]);
    } catch (error) {
      return c.json({ error: "Failed to update todo" }, 500);
    }
  }
);

export default route;
