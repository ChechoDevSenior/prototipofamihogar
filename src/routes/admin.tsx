import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { cop, type OrderStatus } from "@/lib/famihogar";
import { btn, btnGhost, card, input } from "@/components/Shell";
import { statusStyle } from "./pedidos";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel administrador | FamiHogar" },
      { name: "description", content: "Gestión de stock, validación de pagos, envíos y respuesta a PQRS." },
      { property: "og:title", content: "Panel administrador | FamiHogar" },
      { property: "og:description", content: "Operación del punto de venta FamiHogar." },
    ],
  }),
  component: Admin,
});

const tabs = ["Pedidos", "Inventario", "PQRS"] as const;

function Admin() {
  const { orders, products, pqrs, set, reset } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Pedidos");
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const setStatus = (id: string, status: OrderStatus) => {
    set((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
    if (status === "Pago rechazado") toast.info("Notificación enviada al cliente: 24 h para reenviar comprobante");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Panel administrador</h1>
        <button className={btnGhost} onClick={() => { reset(); toast.success("Datos de demostración restaurados"); }}>Reiniciar demo</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ["Pedidos", orders.length],
          ["Por validar", orders.filter((o) => o.status === "Pendiente de validación").length],
          ["Sin stock", products.filter((p) => p.stock === 0).length],
          ["PQRS abiertas", pqrs.filter((p) => !p.answer).length],
        ].map(([l, v]) => (
          <div key={l} className={card}><p className="text-muted-foreground">{l}</p><p className="text-3xl font-extrabold">{v}</p></div>
        ))}
      </div>
      <div className="flex gap-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? btn : btnGhost}>{t}</button>
        ))}
      </div>

      {tab === "Pedidos" && (
        <div className="space-y-3">
          {!orders.length && <p className="text-muted-foreground">No hay pedidos todavía.</p>}
          {orders.map((o) => (
            <div key={o.id} className={`${card} flex flex-wrap items-center gap-3`}>
              <div className="flex-1">
                <p className="font-bold">{o.id} · {cop(o.total)}</p>
                <p className="text-muted-foreground">{o.payment}{o.receipt ? ` · comprobante: ${o.receipt}` : ""} · {o.delivery}</p>
              </div>
              <span className={`rounded-full px-3 py-1 font-semibold ${statusStyle[o.status]}`}>{o.status}</span>
              {o.status === "Pendiente de validación" ? (
                <>
                  <button className={btn} onClick={() => setStatus(o.id, "Confirmado")}>Aprobar pago</button>
                  <button className={btnGhost} onClick={() => setStatus(o.id, "Pago rechazado")}>Rechazar</button>
                </>
              ) : (
                <select className={`${input} max-w-[200px]`} value={o.status} onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)} aria-label="Estado">
                  {Object.keys(statusStyle).map((s) => <option key={s}>{s}</option>)}
                </select>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "Inventario" && (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-base">
            <thead className="text-muted-foreground"><tr><th className="py-2">Producto</th><th>Precio</th><th>Stock</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="py-2">{p.emoji} {p.name} · {p.brand}</td>
                  <td><input type="number" className={`${input} max-w-[140px]`} value={p.price} onChange={(e) => set((s) => ({ ...s, products: s.products.map((x) => (x.id === p.id ? { ...x, price: Math.max(0, +e.target.value) } : x)) }))} aria-label="Precio" /></td>
                  <td><input type="number" className={`${input} max-w-[100px] ${p.stock === 0 ? "border-destructive" : ""}`} value={p.stock} onChange={(e) => set((s) => ({ ...s, products: s.products.map((x) => (x.id === p.id ? { ...x, stock: Math.max(0, +e.target.value) } : x)) }))} aria-label="Stock" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "PQRS" && (
        <div className="space-y-3">
          {!pqrs.length && <p className="text-muted-foreground">Sin PQRS.</p>}
          {pqrs.map((p) => (
            <div key={p.id} className={card}>
              <p className="font-bold">{p.id} · {p.type} · {p.email}</p>
              <p className="mt-1">{p.message}</p>
              {p.answer ? (
                <p className="mt-2 font-semibold text-success">Respondida: {p.answer}</p>
              ) : (
                <div className="mt-2 flex gap-2">
                  <input className={input} placeholder="Escribe la respuesta" value={answers[p.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [p.id]: e.target.value })} />
                  <button className={btn} onClick={() => { if (!answers[p.id]?.trim()) return; set((s) => ({ ...s, pqrs: s.pqrs.map((x) => (x.id === p.id ? { ...x, answer: answers[p.id] } : x)) })); toast.success("Respuesta enviada"); }}>Responder</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
