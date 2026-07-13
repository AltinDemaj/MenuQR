import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Business } from "@/lib/db/schema";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatPrice(price: number, currency = "€"): string {
  return `${price.toFixed(2)}${currency}`;
}

export const BUSINESS_TYPE_PATHS: Record<string, string> = {
  coffee_bar: "coffee-bars",
  restaurant: "restaurants",
  bar: "bars",
  cafe: "cafes",
  other: "places",
};

export const BUSINESS_TYPE_LABELS: Record<string, string> = {
  coffee_bar: "Coffee Bar",
  restaurant: "Restaurant",
  bar: "Bar",
  cafe: "Cafe",
  other: "Place",
};

export function getBusinessTypePath(businessType: string): string {
  return BUSINESS_TYPE_PATHS[businessType] ?? "places";
}

export function getBusinessMenuPath(business: Pick<Business, "businessType" | "slug">): string {
  return `/${getBusinessTypePath(business.businessType)}/${business.slug}`;
}

export function getBusinessMenuUrl(
  business: Pick<Business, "businessType" | "slug">,
  origin: string
): string {
  return `${origin.replace(/\/$/, "")}${getBusinessMenuPath(business)}`;
}

export const RESERVED_SLUGS = new Set([
  "admin",
  "login",
  "register",
  "api",
  "menu",
  "pos",
  "_next",
]);
