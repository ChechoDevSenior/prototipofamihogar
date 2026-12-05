import { Injectable, signal } from '@angular/core';

export interface Aviso {
  texto: string;
  tipo: 'exito' | 'error';
}

/** Mensajes cortos que aparecen arriba a la derecha y se van solos. */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  readonly actual = signal<Aviso | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  exito(texto: string): void {
    this.mostrar({ texto, tipo: 'exito' });
  }

  error(texto: string): void {
    this.mostrar({ texto, tipo: 'error' });
  }

  private mostrar(aviso: Aviso): void {
    clearTimeout(this.temporizador);
    this.actual.set(aviso);
    this.temporizador = setTimeout(() => this.actual.set(null), 3500);
  }
}
