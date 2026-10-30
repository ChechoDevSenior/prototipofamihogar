import { createFileRoute } from "@tanstack/react-router";
import { card } from "@/components/Shell";

export const Route = createFileRoute("/ciclo")({
  head: () => ({
    meta: [
      { title: "Ciclo de vida del prototipo | FamiHogar" },
      { name: "description", content: "Tipos de prototipo, herramientas TIC y ciclo de vida aplicado al prototipo funcional FamiHogar." },
      { property: "og:title", content: "Ciclo de vida del prototipo | FamiHogar" },
      { property: "og:description", content: "Documentación académica del prototipo funcional." },
    ],
  }),
  component: Ciclo,
});

const tipos = [
  ["Baja fidelidad (papel / wireframe)", "Bocetos rápidos, sin interacción real.", "Validar ideas y flujo de navegación en etapas tempranas.", "Usado en la fase de diseño rápido para el mapa de navegación."],
  ["Alta fidelidad (maqueta interactiva)", "Apariencia final, interacción simulada (Figma).", "Pruebas de usabilidad sin programar.", "Validó colores, tipografía ≥16px y botones grandes."],
  ["Desechable (throwaway)", "Se construye para aprender y luego se descarta.", "Requisitos muy inciertos.", "No elegido: los requisitos de FamiHogar ya están definidos."],
  ["Evolutivo / funcional", "Código real que se refina hasta el producto final.", "Requisitos claros con necesidad de validación con usuarios.", "ELEGIDO: este prototipo ejecuta las reglas reales del negocio."],
  ["Incremental", "El sistema se entrega por módulos.", "Proyectos con entregas parciales.", "Complementario: catálogo → carrito → pagos → admin."],
];

const ciclo = [
  ["1. Recolección de requisitos", "Del documento del proyecto: registro, catálogo con comparación por unidad, carrito, cotización PDF (5 días hábiles), pagos Nequi/corresponsal/efectivo, domicilio $5.000 o recogida, PQRS (48 h), panel admin (stock, validación, envíos)."],
  ["2. Diseño rápido", "Mapa de navegación de 6 pantallas, paleta verde (limpieza/confianza), fuentes grandes (WCAG AA), botones de acción claros pensados para amas de casa con conocimientos básicos."],
  ["3. Construcción del prototipo funcional", "Aplicación web en React + TanStack Start con datos simulados persistidos en el navegador. Reglas de negocio aisladas y cubiertas con pruebas automáticas (total, stock, vigencia, estados de pago)."],
  ["4. Evaluación", "Prueba con usuarios: completar una compra en < 5 min sin ayuda (meta 85% de 20 amas de casa). Lista de verificación de los criterios de aceptación y pruebas unitarias con Vitest."],
  ["5. Refinamiento", "Ajustes por retroalimentación: ordenar por precio por unidad, alerta de 'últimas unidades', comparador de hasta 3 productos, mensajes de error en lenguaje simple."],
  ["6. Entrega", "Prototipo publicado en la web, repositorio en GitHub y acta de validación. Siguiente iteración: base de datos real, autenticación y correo automático."],
];

const criterios = [
  ["Control de inventario", "Productos con stock 0 muestran 'Producto no disponible' y no se pueden agregar.", "✔"],
  ["Cálculo financiero", "Total = Σ(precio × cantidad) + $5.000 domicilio − descuentos. Probado con Vitest.", "✔"],
  ["Validación de comprobantes", "Admin aprueba o rechaza; al rechazar se avisa al cliente con plazo de 24 h y puede reenviar.", "✔ (correo simulado)"],
  ["Atención PQRS", "Radicado automático y respuesta desde el panel admin.", "✔ (correo simulado)"],
  ["Usabilidad", "Fuente base 17px, alto contraste, flujo de compra en 3 pasos.", "Pendiente prueba con usuarias"],
];

const tic = [
  ["Figma / Balsamiq", "Wireframes y maquetas de alta fidelidad"],
  ["Lovable (IA) + React / TanStack Start", "Construcción rápida del prototipo funcional"],
  ["Tailwind CSS + Lucide", "Sistema de diseño e iconografía"],
  ["jsPDF", "Generación de la cotización en PDF"],
  ["Vitest", "Pruebas automáticas de reglas de negocio"],
  ["GitHub", "Control de versiones y trabajo colaborativo"],
  ["Google Forms / Maze", "Encuestas y pruebas de usabilidad con usuarias"],
  ["Trello / Jira", "Seguimiento del cronograma y tareas"],
];

const recomendaciones = [
  "Validar cada iteración con usuarias reales de Usaquén antes de agregar funciones nuevas.",
  "Mantener las reglas de negocio separadas de la interfaz para probarlas y reutilizarlas.",
  "Usar datos de prueba realistas (marcas y precios locales) para obtener retroalimentación útil.",
  "Documentar cada cambio del refinamiento y su motivo en el repositorio.",
  "No ampliar el alcance (chatbot, app móvil, ruteo) hasta cumplir los criterios de aceptación.",
  "Probar en celulares de gama media, que son los más usados por el público objetivo.",
];

function Ciclo() {
  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-4xl font-extrabold">Construcción del prototipo funcional</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted-foreground">Proyecto FamiHogar — tipos de prototipo, herramientas TIC, ciclo de vida aplicado y recomendaciones.</p>
      </header>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Tipos de prototipo, características y aplicabilidad</h2>
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-base">
            <thead className="text-muted-foreground"><tr><th className="py-2">Tipo</th><th>Características</th><th>Aplicabilidad</th><th>Uso en FamiHogar</th></tr></thead>
            <tbody>
              {tipos.map((r) => (
                <tr key={r[0]} className={`border-t align-top ${r[3]?.startsWith("ELEGIDO") ? "bg-secondary" : ""}`}>
                  {r.map((c, i) => <td key={i} className={`py-2 pr-3 ${i === 0 ? "font-semibold" : ""}`}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Ciclo de vida aplicado</h2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ciclo.map(([t, d]) => (
            <li key={t} className={card}>
              <h3 className="text-lg font-bold text-primary">{t}</h3>
              <p className="mt-2">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Evaluación contra criterios de aceptación</h2>
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-left text-base">
            <tbody>
              {criterios.map((r) => (
                <tr key={r[0]} className="border-t first:border-0"><td className="py-2 pr-3 font-semibold">{r[0]}</td><td className="pr-3">{r[1]}</td><td className="font-semibold text-success">{r[2]}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-3 text-2xl font-bold">Herramientas TIC</h2>
          <ul className="space-y-2">{tic.map(([t, d]) => <li key={t}><b>{t}:</b> {d}</li>)}</ul>
        </section>
        <section className={card}>
          <h2 className="mb-3 text-2xl font-bold">Recomendaciones</h2>
          <ul className="list-disc space-y-2 pl-5">{recomendaciones.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}
