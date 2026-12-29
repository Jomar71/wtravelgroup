import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteContent } from "@/lib/content";
import { buildContactMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Ingresa tu nombre completo.").max(120),
  email: z.string().trim().email("Ingresa un correo válido."),
  phone: z.string().trim().min(7, "Ingresa un teléfono válido.").max(30),
  interest: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres).").max(1500),
});

export async function POST(request: Request) {
  try {
    const parsed = contactSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Formulario inválido." },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const content = await getSiteContent();
    const whatsappUrl = buildWhatsAppUrl(
      content.brand.whatsapp,
      buildContactMessage(`${data.name} · Tel: ${data.phone} · Interés: ${data.interest}`, data.message, data.email)
    );

    const messagesFile = path.join(process.cwd(), "data", "messages.json");
    let messages: unknown[] = [];
    try {
      messages = JSON.parse(await fs.readFile(messagesFile, "utf8")) as unknown[];
    } catch {
      messages = [];
    }
    messages.unshift({ ...data, createdAt: new Date().toISOString() });
    await fs.writeFile(messagesFile, JSON.stringify(messages.slice(0, 200), null, 2), "utf8");

    if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL ?? "W Travel <onboarding@resend.dev>",
          to: [process.env.CONTACT_TO_EMAIL],
          subject: `Nuevo contacto web: ${data.name}`,
          text: `Nombre: ${data.name}\nCorreo: ${data.email}\nTeléfono: ${data.phone}\nInterés: ${data.interest}\n\n${data.message}`,
        }),
      }).catch(() => undefined);
    }

    return NextResponse.json({ ok: true, whatsappUrl });
  } catch {
    return NextResponse.json({ error: "No se pudo enviar el mensaje." }, { status: 500 });
  }
}
