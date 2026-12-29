import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createPaymentLink, generatePaymentReference, verifyPaymentWebhook } from "@/lib/payments";
import type { Destination } from "@/lib/types";

const destination = {
  slug: "rincon-del-mar-sucre",
  paymentLink: "",
} as Destination;

describe("pagos", () => {
  it("genera referencia única con prefijo WTGG", () => {
    expect(generatePaymentReference("rincon-del-mar-sucre")).toMatch(/^WTGG-RINCON-[A-F0-9]{8}$/);
  });

  it("crea link interno de checkout con abono", () => {
    const link = createPaymentLink({
      reference: "WTGG-TEST-1234",
      destination,
      adults: 2,
      children: 0,
      date: "2027-01-15",
      total: 2580000,
      deposit: 1032000,
      mode: "deposit",
      provider: "manual",
      baseUrl: "https://wtravelglobalgroup.com/",
    });
    expect(link.amount).toBe(1032000);
    expect(link.isExternal).toBe(false);
    expect(link.url).toBe(
      "https://wtravelglobalgroup.com/checkout?ref=WTGG-TEST-1234&plan=rincon-del-mar-sucre&date=2027-01-15&adults=2&children=0&mode=deposit"
    );
  });

  it("usa enlace directo configurado en el CMS", () => {
    const link = createPaymentLink({
      reference: "WTGG-TEST-1234",
      destination: { ...destination, paymentLink: "https://checkout.wompi.co/l/ABC123" },
      adults: 1,
      children: 0,
      date: "2027-01-15",
      total: 1290000,
      deposit: 516000,
      mode: "full",
      provider: "wompi",
      baseUrl: "https://wtravelglobalgroup.com",
    });
    expect(link.url).toBe("https://checkout.wompi.co/l/ABC123");
    expect(link.isExternal).toBe(true);
    expect(link.amount).toBe(1290000);
  });

  it("verifica firma de webhook de Wompi", () => {
    const secret = "test_secret";
    const body = JSON.stringify({
      data: { transaction: { reference: "WTGG-1", status: "APPROVED", amount_in_cents: 103200000 } },
    });
    const timestamp = "1700000000";
    const signature = createHmac("sha256", secret)
      .update(`WTGG-1APPROVED103200000${timestamp}${secret}`)
      .digest("hex");
    expect(
      verifyPaymentWebhook("wompi", body, { "x-timestamp": timestamp, "x-signature": signature }, secret)
    ).toBe(true);
    expect(
      verifyPaymentWebhook("wompi", body, { "x-timestamp": timestamp, "x-signature": "bad" }, secret)
    ).toBe(false);
  });

  it("falla cerrado sin secreto configurado", () => {
    expect(verifyPaymentWebhook("stripe", "{}", {}, undefined)).toBe(false);
  });
});
