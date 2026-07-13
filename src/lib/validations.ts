import { z } from "zod";

export const businessTypes = [
  "restaurant",
  "coffee_bar",
  "bar",
  "cafe",
  "other",
] as const;

export const registerSchema = z.object({
  name: z.string().min(2, "Business name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  businessType: z.enum(businessTypes),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
});

export const menuItemSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(1, "Item name is required"),
  description: z.string().optional(),
  price: z.number().positive("Price must be greater than 0"),
  available: z.boolean().optional(),
});

export const orderSchema = z.object({
  tableLabel: z.string().optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().optional(),
        name: z.string().min(1),
        price: z.number().positive(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Order must have at least one item"),
});

export const settingsSchema = z.object({
  name: z.string().min(2).optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color")
    .optional(),
});
