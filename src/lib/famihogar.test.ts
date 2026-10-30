import { describe, expect, it } from "vitest";
import { addBusinessDays, canAddToCart, computeTotals, initialStatus, unitPrice } from "./famihogar";

describe("Reglas Famihogar", () => {
  it("suma $5.000 de domicilio y resta descuentos", () => {
    const t = computeTotals([{ price: 10000, qty: 2 }, { price: 3500, qty: 1 }], "domicilio", 1000);
    expect(t.total).toBe(27500);
  });
  it("no cobra domicilio al recoger en punto de venta", () => {
    expect(computeTotals([{ price: 10000, qty: 1 }], "recoger").total).toBe(10000);
  });
  it("bloquea productos sin stock", () => {
    expect(canAddToCart(0, 0)).toBe(false);
    expect(canAddToCart(3, 3)).toBe(false);
    expect(canAddToCart(3, 2)).toBe(true);
  });
  it("cotización vence en 5 días hábiles (viernes -> viernes siguiente)", () => {
    const d = addBusinessDays(new Date(2026, 9, 30), 5);
    expect(d.getDate()).toBe(6);
    expect(d.getMonth()).toBe(10);
  });
  it("Nequi requiere validación; efectivo se confirma", () => {
    expect(initialStatus("nequi")).toBe("Pendiente de validación");
    expect(initialStatus("efectivo")).toBe("Confirmado");
  });
  it("calcula precio por litro", () => {
    expect(unitPrice({ price: 21500, size: 2000, unit: "ml" }).value).toBe(10750);
  });
});
