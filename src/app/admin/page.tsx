import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminLogin } from "@/components/AdminLogin";
import { ADMIN_COOKIE_NAME, isAdminConfigured, verifySessionToken } from "@/lib/auth";
import { getSiteContent } from "@/lib/content";
import { getOrders } from "@/lib/orders";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { ContactMessageRecord } from "@/lib/types";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel administrativo",
  robots: { index: false, follow: false },
  alternates: { canonical: `${siteUrl()}/admin` },
};

export default async function AdminPage() {
  const store = await cookies();
  const authorized = verifySessionToken(store.get(ADMIN_COOKIE_NAME)?.value);

  if (!authorized) {
    return <AdminLogin configured={isAdminConfigured()} />;
  }

  const [content, orders] = await Promise.all([getSiteContent(), getOrders()]);
  let messages: ContactMessageRecord[] = [];
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "data", "messages.json"), "utf8");
    messages = JSON.parse(raw) as ContactMessageRecord[];
  } catch {
    messages = [];
  }

  return <AdminDashboard initialContent={content} orders={orders} messages={messages} />;
}
