import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AvisosService } from './servicios/avisos.service';
import { CarritoService } from './servicios/carrito.service';
import { SesionService } from './servicios/sesion.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  protected readonly sesion = inject(SesionService);
  protected readonly carrito = inject(CarritoService);
  protected readonly avisos = inject(AvisosService);
  private readonly router = inject(Router);

  protected salir(): void {
    this.sesion.cerrar();
    this.router.navigate(['/']);
  }
}
