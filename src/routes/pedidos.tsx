import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { RECEIPT_FIX_HOURS, cop, type OrderStatus } from "@/lib/famihogar";
import { card } from "@/components/Shell";

export const Route = createFileRoute("/pedidos")({
  head: () => ({
    meta: [
      { title: "Mis pedidos | FamiHogar" },
      { name: "description", content: "Consulta el estado de tus pedidos de aseo y reenvía comprobantes." },
      { property: "og:title", content: "Mis pedidos | FamiHogar" },
      { property: "og:description", content: "Seguimiento de pedidos FamiHogar." },
    ],
  }),
  component: Orders,
});

export const statusStyle: Record<OrderStatus, string> = {
  "Pendiente de validación": "bg-warning/20 text-accent-foreground",
  "Pago rechazado": "bg-destructive/15 text-destructive",
  Confirmado: "bg-secondary text-secondary-foreground",
  "En camino": "bg-secondary text-secondary-foreground",
  "Listo para recoger": "bg-secondary text-secondary-foreground",
  Entregado: "bg-success/20 text-foreground",
  Cancelado: "bg-muted text-muted-foreground",
};

function Orders() {
  const { orders, set } = useStore();
  const reupload = (id: string, name: string) => {
    set((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, receipt: name, status: "Pendiente de validación" } : o)) }));
    toast.success("Comprobante reenviado");
  };
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Mis pedidos</h1>
      {!orders.length && <p className="text-muted-foreground">Aún no tienes pedidos.</p>}
      {orders.map((o) => (
        <article key={o.id} className={card}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">{o.id}</h2>
              <p className="text-muted-foreground">{new Date(o.date).toLocaleString("es-CO")} · {o.delivery === "domicilio" ? `Domicilio: ${o.address}` : "Recoger en tienda"} · {o.payment}</p>
            </div>
            <span className={`rounded-full px-3 py-1 font-semibold ${statusStyle[o.status]}`}>{o.status}</span>
          </div>
          <ul className="mt-3 text-base">
            {o.items.map((i) => <li key={i.productId}>{i.qty} × {i.name} — {cop(i.price * i.qty)}</li>)}
          </ul>
          <p className="mt-2 text-lg font-bold">Total {cop(o.total)}</p>
          {o.status === "Pago rechazado" && (
            <div className="mt-3 rounded-xl bg-destructive/10 p-3">
              <p className="font-semibold text-destructive">Tu comprobante fue rechazado. Tienes {RECEIPT_FIX_HOURS} horas para enviar uno nuevo o el pedido se cancelará.</p>
              <input type="file" className="mt-2" onChange={(e) => e.target.files?.[0] && reupload(o.id, e.target.files[0].name)} />
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
