import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";

const orderSchema = z.object({
  reference: z.string().min(1),
  slug: z.string().min(1),
  destinationName: z.string().min(1),
  date: z.string().min(1),
  adults: z.number().int().positive(),
  children: z.number().int().nonnegative(),
  total: z.number().nonnegative(),
  amount: z.number().nonnegative(),
  mode: z.enum(["deposit", "full"]),
  currency: z.literal("COP"),
  provider: z.enum(["wompi", "mercadopago", "stripe", "manual"]),
  paymentUrl: z.string(),
  status: z.enum(["pending", "approved", "rejected"]),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Order = z.infer<typeof orderSchema>;

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");

async function readOrders(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    const parsed = z.array(orderSchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

async function writeOrders(orders: Order[]): Promise<void> {
  await fs.mkdir(path.dirname(ORDERS_FILE), { recursive: true });
  const temp = `${ORDERS_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(orders, null, 2) + "\n", "utf8");
  await fs.rename(temp, ORDERS_FILE);
}

export async function getOrders(): Promise<Order[]> {
  return readOrders();
}

export async function getOrderByReference(reference: string): Promise<Order | undefined> {
  const orders = await readOrders();
  return orders.find((order) => order.reference === reference);
}

export async function saveOrder(order: Order): Promise<void> {
  const orders = await readOrders();
  const filtered = orders.filter((existing) => existing.reference !== order.reference);
  filtered.unshift(order);
  await writeOrders(filtered.slice(0, 200));
}

export async function updateOrderStatus(
  reference: string,
  status: Order["status"]
): Promise<Order | undefined> {
  const orders = await readOrders();
  const index = orders.findIndex((order) => order.reference === reference);
  if (index === -1) return undefined;
  orders[index] = { ...orders[index], status, updatedAt: new Date().toISOString() };
  await writeOrders(orders);
  return orders[index];
}
