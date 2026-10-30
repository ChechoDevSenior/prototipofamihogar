import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PQRS_RESPONSE_HOURS, newId, type Pqrs } from "@/lib/famihogar";
import { btn, card, input } from "@/components/Shell";

export const Route = createFileRoute("/pqrs")({
  head: () => ({
    meta: [
      { title: "PQRS | FamiHogar" },
      { name: "description", content: "Radica peticiones, quejas, reclamos o sugerencias sobre tu compra." },
      { property: "og:title", content: "PQRS | FamiHogar" },
      { property: "og:description", content: "Respuesta en máximo 48 horas." },
    ],
  }),
  component: PqrsPage,
});

function PqrsPage() {
  const { pqrs, set } = useStore();
  const [type, setType] = useState<Pqrs["type"]>("Petición");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { toast.error("Correo inválido"); return; }
    if (message.trim().length < 10) { toast.error("Describe tu solicitud (mín. 10 caracteres)"); return; }
    const item: Pqrs = { id: newId("RAD"), date: new Date().toISOString(), type, email, message };
    set((s) => ({ ...s, pqrs: [item, ...s.pqrs] }));
    toast.success(`Radicado ${item.id} enviado a ${email}. Respuesta en ${PQRS_RESPONSE_HOURS} h.`);
    setMessage("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={submit} className={`${card} space-y-3`}>
        <h1 className="text-3xl font-bold">Radicar PQRS</h1>
        <select className={input} value={type} onChange={(e) => setType(e.target.value as Pqrs["type"])} aria-label="Tipo">
          {["Petición", "Queja", "Reclamo", "Sugerencia"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input className={input} type="email" placeholder="Tu correo" value={email} onChange={(e) => setEmail(e.target.value)} />
        <textarea className={`${input} min-h-32`} placeholder="Cuéntanos…" value={message} onChange={(e) => setMessage(e.target.value)} />
        <button className={btn}>Enviar</button>
      </form>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Mis radicados</h2>
        {!pqrs.length && <p className="text-muted-foreground">Sin radicados.</p>}
        {pqrs.map((p) => (
          <article key={p.id} className={card}>
            <p className="font-bold">{p.id} · {p.type}</p>
            <p className="mt-1">{p.message}</p>
            <p className={`mt-2 text-base ${p.answer ? "text-success font-semibold" : "text-muted-foreground"}`}>
              {p.answer ? `Respuesta: ${p.answer}` : "En trámite"}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
