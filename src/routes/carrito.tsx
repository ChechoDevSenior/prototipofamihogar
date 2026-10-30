import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, Trash2, FileDown } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import {
  QUOTE_VALID_BUSINESS_DAYS, addBusinessDays, canAddToCart, computeTotals, cop, initialStatus, newId,
  type Delivery, type PaymentMethod,
} from "@/lib/famihogar";
import { btn, btnGhost, card, input } from "@/components/Shell";

export const Route = createFileRoute("/carrito")({
  head: () => ({
    meta: [
      { title: "Carrito y cotización | FamiHogar" },
      { name: "description", content: "Revisa tu carrito, descarga la cotización en PDF y elige pago y entrega." },
      { property: "og:title", content: "Carrito y cotización | FamiHogar" },
      { property: "og:description", content: "Cotización PDF válida por 5 días hábiles." },
    ],
  }),
  component: Cart,
});

function Cart() {
  const { cart, products, set } = useStore();
  const nav = useNavigate();
  const [delivery, setDelivery] = useState<Delivery>("domicilio");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("nequi");
  const [receipt, setReceipt] = useState("");

  const lines = cart
    .map((c) => ({ ...c, p: products.find((p) => p.id === c.productId)! }))
    .filter((l) => l.p)
    .map((l) => ({ ...l, price: l.p.price }));
  const t = computeTotals(lines, delivery);

  const changeQty = (id: string, d: number) => {
    const l = lines.find((x) => x.productId === id)!;
    if (d > 0 && !canAddToCart(l.p.stock, l.qty)) { toast.error("No hay más unidades en stock"); return; }
    set((s) => ({
      ...s,
      cart: s.cart.map((c) => (c.productId === id ? { ...c, qty: c.qty + d } : c)).filter((c) => c.qty > 0),
    }));
  };

  const downloadQuote = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    const now = new Date();
    const exp = addBusinessDays(now, QUOTE_VALID_BUSINESS_DAYS);
    doc.setFontSize(20).text("FamiHogar - Cotización", 14, 20);
    doc.setFontSize(11).text(`N° ${newId("COT")}   Fecha: ${now.toLocaleDateString("es-CO")}`, 14, 30);
    doc.text(`Vigencia: hasta ${exp.toLocaleDateString("es-CO")} (${QUOTE_VALID_BUSINESS_DAYS} días hábiles, precio reservado)`, 14, 37);
    let y = 50;
    doc.setFont("helvetica", "bold").text("Producto", 14, y).text("Cant.", 120, y).text("Subtotal", 160, y);
    doc.setFont("helvetica", "normal");
    lines.forEach((l) => {
      y += 8;
      doc.text(`${l.p.name} ${l.p.brand} (${l.p.size} ${l.p.unit})`, 14, y);
      doc.text(String(l.qty), 120, y);
      doc.text(cop(l.price * l.qty), 160, y);
    });
    y += 12;
    doc.text(`Subtotal: ${cop(t.subtotal)}`, 120, y);
    doc.text(`Domicilio: ${cop(t.deliveryFee)}`, 120, (y += 7));
    doc.setFont("helvetica", "bold").text(`Total: ${cop(t.total)}`, 120, (y += 7));
    doc.save("cotizacion-famihogar.pdf");
    toast.success("Cotización descargada");
  };

  const placeOrder = () => {
    if (delivery === "domicilio" && address.trim().length < 5) { toast.error("Escribe la dirección de entrega"); return; }
    if (payment !== "efectivo" && !receipt) { toast.error("Adjunta el comprobante de pago"); return; }
    const order = {
      id: newId("PED"),
      date: new Date().toISOString(),
      items: lines.map((l) => ({ productId: l.productId, name: `${l.p.name} ${l.p.brand}`, price: l.price, qty: l.qty })),
      delivery, address: delivery === "domicilio" ? address : undefined, payment,
      receipt: receipt || undefined, ...t, status: initialStatus(payment),
    };
    set((s) => ({
      ...s,
      cart: [],
      orders: [order, ...s.orders],
      products: s.products.map((p) => {
        const l = lines.find((x) => x.productId === p.id);
        return l ? { ...p, stock: p.stock - l.qty } : p;
      }),
    }));
    toast.success(`Pedido ${order.id} registrado`);
    nav({ to: "/pedidos" });
  };

  if (!lines.length)
    return (
      <div className={`${card} mx-auto max-w-lg text-center`}>
        <h1 className="text-3xl font-bold">Tu carrito está vacío</h1>
        <p className="mt-2 text-muted-foreground">Explora el catálogo y agrega productos.</p>
        <button className={`${btn} mt-5`} onClick={() => nav({ to: "/" })}>Ir al catálogo</button>
      </div>
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <section className={card}>
        <h1 className="mb-4 text-3xl font-bold">Carrito de compras</h1>
        <ul className="divide-y">
          {lines.map((l) => (
            <li key={l.productId} className="flex flex-wrap items-center gap-4 py-3">
              <span className="text-3xl">{l.p.emoji}</span>
              <div className="flex-1">
                <p className="font-semibold">{l.p.name} · {l.p.brand}</p>
                <p className="text-muted-foreground">{cop(l.price)} c/u</p>
              </div>
              <div className="flex items-center gap-2">
                <button className={btnGhost} onClick={() => changeQty(l.productId, -1)} aria-label="Restar"><Minus className="h-4 w-4" /></button>
                <span className="w-6 text-center font-bold">{l.qty}</span>
                <button className={btnGhost} onClick={() => changeQty(l.productId, 1)} aria-label="Sumar"><Plus className="h-4 w-4" /></button>
              </div>
              <p className="w-28 text-right font-bold">{cop(l.price * l.qty)}</p>
              <button onClick={() => changeQty(l.productId, -l.qty)} aria-label="Eliminar" className="text-destructive"><Trash2 className="h-5 w-5" /></button>
            </li>
          ))}
        </ul>
        <button className={`${btnGhost} mt-4`} onClick={downloadQuote}><FileDown className="h-4 w-4" /> Descargar cotización PDF</button>
      </section>

      <aside className={`${card} space-y-4`}>
        <h2 className="text-2xl font-bold">Finalizar compra</h2>
        <fieldset className="space-y-2">
          <legend className="font-semibold">Entrega</legend>
          {(["domicilio", "recoger"] as const).map((d) => (
            <label key={d} className="flex items-center gap-2">
              <input type="radio" checked={delivery === d} onChange={() => setDelivery(d)} className="h-5 w-5 accent-primary" />
              {d === "domicilio" ? "Domicilio Usaquén (+$5.000)" : "Recoger en punto de venta"}
            </label>
          ))}
          {delivery === "domicilio" && <input className={input} placeholder="Dirección (ej. Cra 19 #140-20)" value={address} onChange={(e) => setAddress(e.target.value)} />}
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="font-semibold">Método de pago</legend>
          {([["nequi", "Nequi"], ["corresponsal", "Corresponsal bancario"], ["efectivo", "Efectivo contra entrega"]] as const).map(([v, l]) => (
            <label key={v} className="flex items-center gap-2">
              <input type="radio" checked={payment === v} onChange={() => setPayment(v)} className="h-5 w-5 accent-primary" /> {l}
            </label>
          ))}
          {payment !== "efectivo" && (
            <div className="rounded-xl bg-muted p-3 text-base">
              <p>Transfiere a Nequi <b>300 000 0000</b> y adjunta el comprobante. El administrador lo validará.</p>
              <input type="file" accept="image/*,.pdf" className="mt-2 text-base" onChange={(e) => setReceipt(e.target.files?.[0]?.name ?? "")} />
            </div>
          )}
        </fieldset>
        <dl className="space-y-1 border-t pt-3 text-base">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{cop(t.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Domicilio</dt><dd>{cop(t.deliveryFee)}</dd></div>
          <div className="flex justify-between text-xl font-extrabold"><dt>Total</dt><dd>{cop(t.total)}</dd></div>
        </dl>
        <button className={`${btn} w-full`} onClick={placeOrder}>Confirmar pedido</button>
      </aside>
    </div>
  );
}
