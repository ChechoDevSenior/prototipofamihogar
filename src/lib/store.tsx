import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SEED_PRODUCTS, type CartItem, type Order, type Pqrs, type Product } from "./famihogar";

export type User = {
  nombres: string;
  apellidos: string;
  tipoDoc: string;
  numDoc: string;
  telefono: string;
  email: string;
  password: string;
};

type State = {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  pqrs: Pqrs[];
  users?: User[];
  session?: string | null;
};
type Ctx = State & {
  loaded: boolean;
  set: (fn: (s: State) => State) => void;
  reset: () => void;
  currentUser: User | null;
};

const KEY = "famihogar-prototipo-v1";
const initial: State = { products: SEED_PRODUCTS, cart: [], orders: [], pqrs: [], users: [], session: null };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  const currentUser = state.users?.find((u) => u.email === state.session) ?? null;

  return (
    <StoreCtx.Provider
      value={{
        ...state,
        loaded,
        currentUser,
        set: setState,
        reset: () => setState((s) => ({ ...initial, users: s.users, session: s.session })),
      }}
    >
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore fuera de StoreProvider");
  return c;
}
