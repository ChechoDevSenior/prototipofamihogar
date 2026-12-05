import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Pqrs, TipoPqrs } from '../../modelos/pqrs';
import { ApiService } from '../../servicios/api.service';
import { AvisosService } from '../../servicios/avisos.service';
import { mensajeHttp } from '../../servicios/errores';
import { SesionService } from '../../servicios/sesion.service';

@Component({
  selector: 'app-pqrs',
  imports: [FormsModule, DatePipe],
  templateUrl: './pqrs.html',
})
export class PqrsPagina {
  private readonly api = inject(ApiService);
  private readonly avisos = inject(AvisosService);

  protected readonly tipos: TipoPqrs[] = ['Petición', 'Queja', 'Reclamo', 'Sugerencia'];
  protected readonly radicada = signal<Pqrs | null>(null);
  protected tipo: TipoPqrs = 'Petición';
  protected correo = inject(SesionService).sesion()?.correo ?? '';
  protected mensaje = '';

  protected enviar(): void {
    const datos = { tipo: this.tipo, correo: this.correo, mensaje: this.mensaje };
    this.api.radicarPqrs(datos).subscribe({
      next: (pqrs) => {
        this.radicada.set(pqrs);
        this.mensaje = '';
      },
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }
}
