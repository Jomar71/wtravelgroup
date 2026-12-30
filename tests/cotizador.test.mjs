import test from "node:test";
import assert from "node:assert/strict";
import { DESTINATIONS } from "../data/destinations.js";
import {
  calculateQuote,
  isDateAvailable,
  buildWhatsAppQuoteUrl,
  formatDateES
} from "../js/cotizador.js";

const rincon = DESTINATIONS.find((d) => d.id === "rincon-del-mar");
const tatacoa = DESTINATIONS.find((d) => d.id === "tatacoa");

test("calculateQuote calcula correctamente tarifa estándar adultos y niños en Rincón del Mar", () => {
  const quote = calculateQuote(rincon, {
    adults: 2,
    children: 1,
    date: rincon.availableDates[0]
  });

  assert.equal(quote.valid, true);
  assert.equal(quote.groupDiscountApplied, false);
  assert.equal(quote.subtotalAdults, 2 * 1290000);
  assert.equal(quote.subtotalChildren, 890000);
  assert.equal(quote.total, 3470000);
  assert.equal(quote.depositAmount, Math.round(3470000 * 0.4));
});

test("calculateQuote aplica tarifa grupal automáticamente desde 6 viajeros en Tatacoa", () => {
  const quote = calculateQuote(tatacoa, {
    adults: 6,
    children: 0,
    date: tatacoa.availableDates[0]
  });

  assert.equal(quote.valid, true);
  assert.equal(quote.groupDiscountApplied, true);
  assert.equal(quote.unitAdultPrice, 690000);
  assert.equal(quote.total, 6 * 690000);
});

test("calculateQuote rechaza fechas no disponibles y valida mínimo 1 adulto", () => {
  const badDate = calculateQuote(rincon, {
    adults: 2,
    children: 0,
    date: "2027-12-31"
  });
  assert.equal(badDate.valid, false);
  assert.equal(isDateAvailable(rincon, "2027-12-31"), false);

  const zeroAdults = calculateQuote(tatacoa, {
    adults: 0,
    children: 2,
    date: tatacoa.availableDates[0]
  });
  assert.equal(zeroAdults.valid, false);
});

test("buildWhatsAppQuoteUrl genera enlace wa.me válido con destino, fecha, viajeros y total", () => {
  const date = rincon.availableDates[0];
  const quote = calculateQuote(rincon, { adults: 2, children: 1, date });
  const url = buildWhatsAppQuoteUrl({
    whatsappNumber: "+573001234567",
    destination: rincon,
    date,
    adults: 2,
    children: 1,
    quote,
    mode: "quote"
  });

  assert.ok(url.startsWith("https://wa.me/573001234567?text="));
  const decoded = decodeURIComponent(url.split("?text=")[1]);
  assert.match(decoded, /Rincón del Mar, Sucre/);
  assert.match(decoded, new RegExp(formatDateES(date)));
  assert.match(decoded, /2 adulto\(s\) y 1 niño\(s\)/);
  assert.match(decoded, /3\.470\.000/);
});
