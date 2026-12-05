import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../servicios/api.service';
import { AvisosService } from '../../servicios/avisos.service';
import { mensajeHttp } from '../../servicios/errores';
import { SesionService } from '../../servicios/sesion.service';

@Component({
  selector: 'app-ingreso',
  imports: [FormsModule],
  templateUrl: './ingreso.html',
})
export class IngresoPagina {
  private readonly api = inject(ApiService);
  private readonly sesion = inject(SesionService);
  private readonly avisos = inject(AvisosService);
  private readonly router = inject(Router);
  private readonly volver = inject(ActivatedRoute).snapshot.queryParamMap.get('volver') ?? '/';

  protected readonly registrando = signal(false);
  protected datos = { nombres: '', apellidos: '', correo: '', contrasena: '' };

  protected enviar(): void {
    if (!this.registrando()) {
      this.ingresar();
      return;
    }
    this.api.registrar(this.datos).subscribe({
      next: () => this.ingresar(),
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }

  private ingresar(): void {
    this.api.ingresar(this.datos.correo, this.datos.contrasena).subscribe({
      next: (sesion) => {
        this.sesion.iniciar(sesion);
        this.avisos.exito(`Hola, ${sesion.nombres}`);
        this.router.navigateByUrl(sesion.rol === 'admin' ? '/admin' : this.volver);
      },
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }
}
