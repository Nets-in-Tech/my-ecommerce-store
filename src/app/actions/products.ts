"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";

const imageUrlSchema = z
  .string()
  .min(1)
  .url({ message: "images must contain valid URLs" });

const productInputSchema = z
  .object({
    name: z.string().min(3),
    description: z.string().min(10),
    price: z.coerce.number().gt(0, { message: "price must be greater than 0" }),
    images: z
      .array(imageUrlSchema)
      .min(1, { message: "images must contain at least one image URL" }),
    stock: z
      .coerce.number()
      .int({ message: "stock must be an integer" })
      .min(0, { message: "stock must be greater than or equal to 0" }),
    isActive: z.boolean().optional(),
  })
  .strict();

type CreateProductResult =
  | { success: true; data: { id: string } }
  | { success: false; error: string };

type Product = {
  id: string;
  name: string;
  description: string;
  price: unknown;
  images: string[];
  stock: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function toPrismaDecimal(price: number): string {
  // Prisma Decimal accepts string representations. Normalize to 2 decimals.
  return price.toFixed(2);
}

function normalizeFromFormData(input: unknown): Record<string, unknown> {
  // Server actions may receive a FormData-like object; normalize where possible.
  // We intentionally only support the shapes required for this task.
  if (typeof input === "object" && input !== null) {
    if ("name" in input || "description" in input) {
      return input as Record<string, unknown>;
    }

    // If someone passes actual FormData instance, convert entries.
    const maybeAny = input as { entries?: () => Iterable<[string, unknown]> };
    if (typeof maybeAny.entries === "function") {
      const obj: Record<string, unknown> = {};
      for (const [k, v] of maybeAny.entries()) obj[k] = v;
      return obj;
    }
  }

  return {};
}

export async function createProduct(
  input:
    | {
        name: string;
        description: string;
        price: number;
        images: string[];
        stock: number;
        isActive?: boolean;
      }
    | FormData
    | Record<string, unknown>
): Promise<CreateProductResult> {
  try {
    const normalized = normalizeFromFormData(input);

    const candidate: Record<string, unknown> = {
      ...normalized,
      price:
        typeof normalized.price === "string" ? Number(normalized.price) : normalized.price,
      stock:
        typeof normalized.stock === "string" ? Number(normalized.stock) : normalized.stock,
      images:
        Array.isArray(normalized.images)
          ? normalized.images
          : typeof normalized.images === "string"
            ? // Accept comma-separated string as a fallback.
              normalized.images
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
            : normalized.images,
    };

    const parsed = productInputSchema.parse(candidate);

    const created = await prisma.product.create({
      data: {
        name: parsed.name,
        description: parsed.description,
        price: toPrismaDecimal(parsed.price),
        images: parsed.images,
        stock: parsed.stock,
        isActive: parsed.isActive ?? true,
      },
      select: { id: true },
    });

    return { success: true, data: { id: created.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        success: false,
        error: err.issues.map((i) => i.message).join(", "),
      };
    }
    return { success: false, error: "Unable to create product" };
  }
}


export async function getAvailableProducts(): Promise<
  | { success: true; data: unknown[] }
  | { success: false; error: string }
> {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: { gt: 0 },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: products };
  } catch {
    return { success: false, error: "Unable to fetch available products" };
  }
}

export async function getProductById(
  id: string
): Promise<{ success: true; data: Product | null } | { success: false; error: string }> {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    return { success: true, data: product ?? null };
  } catch {
    return { success: false, error: "Unable to fetch product" };
  }
}

