import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const requestSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = requestSchema.parse(json);

    const requested = parsed.items;

    // Fetch all products in one go.
    const ids = requested.map((i) => i.id);
    const uniqueIds = Array.from(new Set(ids));

    const products = await prisma.product.findMany({
      where: { id: { in: uniqueIds } },
    });

    const byId = new Map(products.map((p) => [p.id, p]));

    // Preserve request order and quantities.
    const verifiedItems = requested
      .map((reqItem) => {
        const product = byId.get(reqItem.id);
        if (!product) return null;

        return {
          product: {
            id: product.id,
            name: product.name,
            description: product.description,
            images: product.images,
            stock: product.stock,
            isActive: product.isActive,
            price: product.price, // Decimal
          },
          quantity: reqItem.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    // If any products are missing, treat as error (prevents phantom items).
    if (verifiedItems.length !== requested.length) {
      return NextResponse.json(
        { error: "One or more products could not be verified" },
        { status: 400 }
      );
    }

    const subtotal = verifiedItems.reduce((acc, item) => {
      const priceAny = item.product.price as unknown;
      const priceNum =
        typeof priceAny === "number"
          ? priceAny
          : priceAny && typeof priceAny === "object" && "toNumber" in priceAny
            ? // Prisma Decimal
              (priceAny as { toNumber: () => number }).toNumber()
            : Number(priceAny);

      return acc + priceNum * item.quantity;
    }, 0);

    return NextResponse.json({
      items: verifiedItems.map((i) => ({
        product: {
          id: i.product.id,
          name: i.product.name,
          description: i.product.description,
          images: i.product.images,
          stock: i.product.stock,
          isActive: i.product.isActive,
          // Serialize Decimal safely
          price: (() => {
            const priceAny = i.product.price as unknown;
            return typeof priceAny === "number"
              ? priceAny
              : priceAny && typeof priceAny === "object" && "toNumber" in priceAny
                ? (priceAny as { toNumber: () => number }).toNumber()
                : Number(priceAny);
          })(),
        },
        quantity: i.quantity,
      })),
      subtotal,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues.map((i) => i.message).join(", ") }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Unable to verify checkout items" },
      { status: 500 }
    );
  }
}

