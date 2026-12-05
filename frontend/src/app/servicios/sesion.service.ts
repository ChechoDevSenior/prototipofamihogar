import { Injectable, computed, signal } from '@angular/core';

export interface Sesion {
  token: string;
  nombres: string;
  correo: string;
  rol: 'cliente' | 'admin';
}

const CLAVE = 'famihogar-sesion';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly actual = signal<Sesion | null>(this.leer());

  readonly sesion = this.actual.asReadonly();
  readonly esAdmin = computed(() => this.actual()?.rol === 'admin');

  iniciar(sesion: Sesion): void {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
    this.actual.set(sesion);
  }

  cerrar(): void {
    localStorage.removeItem(CLAVE);
    this.actual.set(null);
  }

  private leer(): Sesion | null {
    const guardada = localStorage.getItem(CLAVE);
    return guardada ? (JSON.parse(guardada) as Sesion) : null;
  }
}
