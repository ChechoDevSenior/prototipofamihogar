import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SEED_PRODUCTS, type CartItem, type Order, type Pqrs, type Product } from "./famihogar";

type State = { products: Product[]; cart: CartItem[]; orders: Order[]; pqrs: Pqrs[] };
type Ctx = State & { set: (fn: (s: State) => State) => void; reset: () => void };

const KEY = "famihogar-prototipo-v1";
const initial: State = { products: SEED_PRODUCTS, cart: [], orders: [], pqrs: [] };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  return (
    <StoreCtx.Provider value={{ ...state, set: setState, reset: () => setState(initial) }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore fuera de StoreProvider");
  return c;
}
