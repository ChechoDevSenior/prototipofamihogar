// Reglas de negocio del prototipo Famihogar (tomadas del documento del proyecto).
export const DELIVERY_FEE = 5000; // Tarifa fija domicilio Usaquén (COP)
export const QUOTE_VALID_BUSINESS_DAYS = 5;
export const PQRS_RESPONSE_HOURS = 48;
export const RECEIPT_FIX_HOURS = 24;

export type Unit = "ml" | "g" | "und";
export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  size: number;
  unit: Unit;
  stock: number;
  rating: number;
  tags: string[];
  emoji: string;
};

export type CartItem = { productId: string; qty: number };
export type Delivery = "domicilio" | "recoger";
export type PaymentMethod = "nequi" | "corresponsal" | "efectivo";
export type OrderStatus =
  | "Pendiente de validación"
  | "Pago rechazado"
  | "Confirmado"
  | "En camino"
  | "Listo para recoger"
  | "Entregado"
  | "Cancelado";

export type Order = {
  id: string;
  date: string;
  items: { productId: string; name: string; price: number; qty: number }[];
  delivery: Delivery;
  address?: string | undefined;
  payment: PaymentMethod;
  receipt?: string | undefined;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
};

export type Pqrs = {
  id: string;
  date: string;
  type: "Petición" | "Queja" | "Reclamo" | "Sugerencia";
  email: string;
  message: string;
  answer?: string | undefined;
};

export const SEED_PRODUCTS: Product[] = [
  { id: "p1", name: "Detergente líquido", brand: "Ariel", category: "Ropa", price: 32900, size: 3000, unit: "ml", stock: 25, rating: 4.7, tags: ["concentrado"], emoji: "🧴" },
  { id: "p2", name: "Detergente líquido", brand: "Fab", category: "Ropa", price: 21500, size: 2000, unit: "ml", stock: 18, rating: 4.3, tags: ["biodegradable"], emoji: "🧴" },
  { id: "p3", name: "Detergente en polvo", brand: "Rindex", category: "Ropa", price: 18900, size: 2000, unit: "g", stock: 0, rating: 4.1, tags: [], emoji: "📦" },
  { id: "p4", name: "Lavaloza crema", brand: "Axion", category: "Cocina", price: 8900, size: 450, unit: "g", stock: 40, rating: 4.6, tags: ["concentrado"], emoji: "🍽️" },
  { id: "p5", name: "Lavaloza líquido", brand: "Dersa", category: "Cocina", price: 7200, size: 500, unit: "ml", stock: 30, rating: 4.2, tags: ["biodegradable", "hipoalergénico"], emoji: "🍽️" },
  { id: "p6", name: "Limpiador multiusos", brand: "Fabuloso", category: "Pisos", price: 11900, size: 2000, unit: "ml", stock: 22, rating: 4.5, tags: [], emoji: "🧽" },
  { id: "p7", name: "Limpiador multiusos", brand: "Mr. Músculo", category: "Pisos", price: 9800, size: 900, unit: "ml", stock: 12, rating: 4.4, tags: ["concentrado"], emoji: "🧽" },
  { id: "p8", name: "Blanqueador", brand: "Clorox", category: "Baño", price: 6900, size: 1000, unit: "ml", stock: 35, rating: 4.8, tags: [], emoji: "🫧" },
  { id: "p9", name: "Suavizante", brand: "Suavitel", category: "Ropa", price: 14500, size: 1500, unit: "ml", stock: 3, rating: 4.6, tags: ["hipoalergénico"], emoji: "🌸" },
  { id: "p10", name: "Papel higiénico x12", brand: "Familia", category: "Baño", price: 23900, size: 12, unit: "und", stock: 50, rating: 4.7, tags: [], emoji: "🧻" },
];

export const cop = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

/** Precio por unidad de medida estándar (por litro, kilo o unidad). */
export function unitPrice(p: Pick<Product, "price" | "size" | "unit">) {
  if (p.unit === "und") return { value: p.price / p.size, label: "unidad" };
  return { value: (p.price / p.size) * 1000, label: p.unit === "ml" ? "litro" : "kilo" };
}

/** Solo se puede agregar si hay stock suficiente (stock 0 = no disponible). */
export function canAddToCart(stock: number, qtyInCart: number, add = 1) {
  return stock > 0 && qtyInCart + add <= stock;
}

/** Total = Σ(precio × cantidad) + domicilio ($5.000 fijo) − descuentos. */
export function computeTotals(
  lines: { price: number; qty: number }[],
  delivery: Delivery,
  discount = 0,
) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const deliveryFee = delivery === "domicilio" && lines.length > 0 ? DELIVERY_FEE : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);
  return { subtotal, deliveryFee, discount, total };
}

/** Fecha de vencimiento de una cotización: 5 días hábiles (lun-vie). */
export function addBusinessDays(from: Date, days: number) {
  const d = new Date(from);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) added++;
  }
  return d;
}

/** Pedidos con Nequi o corresponsal requieren comprobante y validación manual. */
export function initialStatus(payment: PaymentMethod): OrderStatus {
  return payment === "efectivo" ? "Confirmado" : "Pendiente de validación";
}

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
