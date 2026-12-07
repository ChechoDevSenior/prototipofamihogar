import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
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
export class PqrsPagina implements OnInit {
  private readonly api = inject(ApiService);
  private readonly avisos = inject(AvisosService);
  private readonly sesion = inject(SesionService);

  protected readonly tipos: TipoPqrs[] = ['Petición', 'Queja', 'Reclamo', 'Sugerencia'];
  protected readonly radicada = signal<Pqrs | null>(null);
  protected readonly solicitudes = signal<Pqrs[]>([]);
  protected tipo: TipoPqrs = 'Petición';
  protected correo = this.sesion.sesion()?.correo ?? '';
  protected mensaje = '';

  ngOnInit(): void {
    if (this.sesion.sesion()) this.cargarMisPqrs();
  }

  protected cargarMisPqrs(): void {
    this.api.misPqrs().subscribe({
      next: (lista) => this.solicitudes.set(lista),
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }

  protected enviar(): void {
    const datos = { tipo: this.tipo, correo: this.correo, mensaje: this.mensaje };
    this.api.radicarPqrs(datos).subscribe({
      next: (pqrs) => {
        this.radicada.set(pqrs);
        this.mensaje = '';
        this.cargarMisPqrs();
      },
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }
}
