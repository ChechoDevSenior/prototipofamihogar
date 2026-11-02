import { useState, type FormEvent } from "react";
import { Leaf } from "lucide-react";
import { toast } from "sonner";
import { useStore, type User } from "@/lib/store";
import { btn, card, input } from "@/components/Shell";

export function AuthScreen() {
  const { users = [], set } = useStore();
  const [mode, setMode] = useState<"login" | "registro">("login");
  const [error, setError] = useState("");

  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim().toLowerCase();
    const pass = String(f.get("password"));
    const u = users.find((x) => x.email === email && x.password === pass);
    if (!u) return setError("Correo o contraseña incorrectos.");
    set((s) => ({ ...s, session: u.email }));
    toast.success(`¡Bienvenido(a), ${u.nombres}!`);
  }

  function register(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "").trim();
    const u: User = {
      nombres: g("nombres"),
      apellidos: g("apellidos"),
      tipoDoc: g("tipoDoc"),
      numDoc: g("numDoc"),
      telefono: g("telefono"),
      email: g("email").toLowerCase(),
      password: String(f.get("password")),
    };
    if (!/^\d{6,12}$/.test(u.numDoc)) return setError("El número de documento debe tener entre 6 y 12 dígitos.");
    if (!/^3\d{9}$/.test(u.telefono)) return setError("El teléfono debe ser un celular de 10 dígitos que empiece por 3.");
    if (u.password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres.");
    if (u.password !== String(f.get("confirm"))) return setError("Las contraseñas no coinciden.");
    if (users.some((x) => x.email === u.email)) return setError("Ya existe una cuenta con ese correo.");
    set((s) => ({ ...s, users: [...(s.users ?? []), u], session: u.email }));
    toast.success("Cuenta creada. ¡Bienvenido(a) a FamiHogar!");
  }

  const label = "mb-1 block text-sm font-semibold";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-center gap-2 font-display text-3xl font-bold text-primary">
          <Leaf className="h-8 w-8" /> FamiHogar
        </div>
        <div className={card}>
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-secondary p-1">
            {(["login", "registro"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(""); }}
                className={`rounded-full py-2 text-base font-semibold ${mode === m ? "bg-card shadow-soft" : "text-muted-foreground"}`}
              >
                {m === "login" ? "Iniciar sesión" : "Registrarme"}
              </button>
            ))}
          </div>

          {mode === "login" ? (
            <form onSubmit={login} className="space-y-4">
              <div><label className={label}>Correo electrónico</label><input name="email" type="email" required className={input} /></div>
              <div><label className={label}>Contraseña</label><input name="password" type="password" required className={input} /></div>
              {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
              <button className={`${btn} w-full`}>Entrar</button>
              <p className="text-center text-sm text-muted-foreground">
                ¿No tienes cuenta?{" "}
                <button type="button" className="font-semibold text-primary underline" onClick={() => { setMode("registro"); setError(""); }}>Regístrate aquí</button>
              </p>
            </form>
          ) : (
            <form onSubmit={register} autoComplete="off" className="grid gap-4 sm:grid-cols-2">
              <div><label className={label}>Nombres</label><input name="nombres" required className={input} /></div>
              <div><label className={label}>Apellidos</label><input name="apellidos" required className={input} /></div>
              <div>
                <label className={label}>Tipo de documento</label>
                <select name="tipoDoc" required className={input}>
                  <option>Cédula de ciudadanía</option>
                  <option>Cédula de extranjería</option>
                  <option>Pasaporte</option>
                  <option>Tarjeta de identidad</option>
                </select>
              </div>
              <div><label className={label}>Número de documento</label><input name="numDoc" inputMode="numeric" required className={input} /></div>
              <div><label className={label}>Teléfono</label><input name="telefono" inputMode="tel" placeholder="3001234567" required className={input} /></div>
              <div><label className={label}>Correo electrónico</label><input name="email" type="email" required className={input} /></div>
              <div><label className={label}>Contraseña</label><input name="password" type="password" required className={input} /></div>
              <div><label className={label}>Confirmar contraseña</label><input name="confirm" type="password" required className={input} /></div>
              {error && <p className="text-sm font-semibold text-destructive sm:col-span-2">{error}</p>}
              <button className={`${btn} w-full sm:col-span-2`}>Crear cuenta</button>
            </form>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Prototipo: los datos se guardan solo en este equipo.</p>
      </div>
    </div>
  );
}
