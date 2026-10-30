import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Star, Scale, Plus } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { canAddToCart, cop, unitPrice } from "@/lib/famihogar";
import { btn, card, input } from "@/components/Shell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Catálogo de aseo | FamiHogar" },
      { name: "description", content: "Consulta, compara precios por litro o kilo y compra productos de aseo con entrega en Usaquén." },
      { property: "og:title", content: "Catálogo de aseo | FamiHogar" },
      { property: "og:description", content: "Compara precios por unidad de medida y compra desde casa." },
    ],
  }),
  component: Catalog,
});

function Catalog() {
  const { products, cart, set } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todas");
  const [sort, setSort] = useState("unit");
  const [compare, setCompare] = useState<string[]>([]);

  const cats = ["Todas", ...new Set(products.map((p) => p.category))];
  const list = useMemo(() => {
    const r = products.filter(
      (p) =>
        (cat === "Todas" || p.category === cat) &&
        `${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase()),
    );
    return r.sort((a, b) =>
      sort === "price" ? a.price - b.price : sort === "rating" ? b.rating - a.rating : unitPrice(a).value - unitPrice(b).value,
    );
  }, [products, q, cat, sort]);

  const add = (id: string) => {
    const p = products.find((x) => x.id === id)!;
    const inCart = cart.find((c) => c.productId === id)?.qty ?? 0;
    if (!canAddToCart(p.stock, inCart)) {
      toast.error(p.stock === 0 ? "Producto no disponible" : "No hay más unidades en stock");
      return;
    }
    set((s) => ({
      ...s,
      cart: inCart
        ? s.cart.map((c) => (c.productId === id ? { ...c, qty: c.qty + 1 } : c))
        : [...s.cart, { productId: id, qty: 1 }],
    }));
    toast.success(`${p.name} ${p.brand} agregado`);
  };

  const toggleCompare = (id: string) =>
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 3 ? [...c, id] : c));
  const compared = products.filter((p) => compare.includes(p.id));

  return (
    <div className="space-y-8">
      <section className="bg-hero rounded-3xl p-8 text-primary-foreground md:p-12">
        <p className="text-base font-semibold opacity-80">Usaquén · Cedritos · Santa Bárbara · El Contador</p>
        <h1 className="mt-2 max-w-2xl text-4xl font-extrabold md:text-5xl">El aseo de tu hogar, sin filas y al mejor precio.</h1>
        <p className="mt-3 max-w-xl text-lg opacity-90">Compara precio por litro o kilo, cotiza en PDF y recibe en casa por $5.000.</p>
      </section>

      <div className="flex flex-wrap gap-3">
        <input className={`${input} max-w-xs`} placeholder="Buscar producto o marca…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        <select className={`${input} max-w-[180px]`} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría">
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={`${input} max-w-[240px]`} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
          <option value="unit">Menor precio por unidad</option>
          <option value="price">Menor precio</option>
          <option value="rating">Mejor valorados</option>
        </select>
      </div>

      {compared.length > 0 && (
        <section className={card}>
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold"><Scale className="h-5 w-5" /> Comparador ({compared.length}/3)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead className="text-muted-foreground"><tr><th className="py-2">Producto</th><th>Precio</th><th>Contenido</th><th>Precio por unidad</th><th>Valoración</th><th>Características</th></tr></thead>
              <tbody>
                {compared.map((p) => {
                  const u = unitPrice(p);
                  const best = Math.min(...compared.map((x) => unitPrice(x).value)) === u.value;
                  return (
                    <tr key={p.id} className="border-t">
                      <td className="py-2 font-semibold">{p.name} · {p.brand}</td>
                      <td>{cop(p.price)}</td>
                      <td>{p.size} {p.unit}</td>
                      <td className={best ? "font-bold text-success" : ""}>{cop(u.value)} / {u.label}{best && " ✓ mejor"}</td>
                      <td>{p.rating} ★</td>
                      <td>{p.tags.join(", ") || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => {
          const u = unitPrice(p);
          const out = p.stock === 0;
          return (
            <article key={p.id} className={`${card} flex flex-col ${out ? "opacity-70" : ""}`}>
              <div className="flex items-start justify-between">
                <span className="text-5xl" aria-hidden>{p.emoji}</span>
                <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">{p.category}</span>
              </div>
              <h3 className="mt-3 text-xl font-bold">{p.name}</h3>
              <p className="text-muted-foreground">{p.brand} · {p.size} {p.unit}</p>
              <p className="mt-1 flex items-center gap-1 text-base"><Star className="h-4 w-4 fill-accent text-accent" /> {p.rating}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {p.tags.map((t) => <span key={t} className="rounded-full border px-2 text-sm">{t}</span>)}
              </div>
              <div className="mt-auto pt-4">
                <p className="text-2xl font-extrabold">{cop(p.price)}</p>
                <p className="text-base text-muted-foreground">{cop(u.value)} por {u.label}</p>
                {out ? (
                  <p className="mt-2 rounded-xl bg-destructive/10 px-3 py-2 font-semibold text-destructive">Producto no disponible</p>
                ) : p.stock <= 5 ? (
                  <p className="mt-2 text-base font-semibold text-warning">¡Últimas {p.stock} unidades!</p>
                ) : null}
                <div className="mt-3 flex gap-2">
                  <button className={`${btn} flex-1`} disabled={out} onClick={() => add(p.id)}><Plus className="h-4 w-4" /> Agregar</button>
                  <label className="flex items-center gap-1 text-base">
                    <input type="checkbox" checked={compare.includes(p.id)} onChange={() => toggleCompare(p.id)} className="h-5 w-5 accent-primary" /> Comparar
                  </label>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
