import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAXIMO_COMPARAR } from '../../config';
import { cop } from '../../modelos/formato';
import { mensajeDeError } from '../../modelos/mensajes';
import { Producto } from '../../modelos/producto';
import { ApiService } from '../../servicios/api.service';
import { AvisosService } from '../../servicios/avisos.service';
import { CarritoService } from '../../servicios/carrito.service';
import { mensajeHttp } from '../../servicios/errores';

@Component({
  selector: 'app-catalogo',
  imports: [FormsModule],
  templateUrl: './catalogo.html',
})
export class CatalogoPagina implements OnInit {
  private readonly api = inject(ApiService);
  private readonly carrito = inject(CarritoService);
  private readonly avisos = inject(AvisosService);

  protected readonly cop = cop;
  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<string[]>([]);
  protected readonly comparando = signal<string[]>([]);
  protected busqueda = '';
  protected categoria = '';
  protected orden = 'unidad';

  protected readonly comparados = computed(() =>
    this.productos().filter((p) => this.comparando().includes(p.id)),
  );
  protected readonly mejorPrecioUnidad = computed(() =>
    Math.min(...this.comparados().map((p) => p.precioPorUnidad)),
  );

  ngOnInit(): void {
    this.api.productos().subscribe((lista) => {
      this.categorias.set([...new Set(lista.map((p) => p.categoria))]);
    });
    this.buscar();
  }

  protected buscar(): void {
    this.api.productos(this.busqueda, this.categoria, this.orden).subscribe({
      next: (lista) => this.productos.set(lista),
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }

  protected agregar(producto: Producto): void {
    const resultado = this.carrito.agregar(producto);
    if (!resultado.ok) {
      this.avisos.error(mensajeDeError(resultado.error));
      return;
    }
    this.avisos.exito(`${producto.descripcion} agregado`);
  }

  protected alternarComparar(id: string): void {
    this.comparando.update((ids) => {
      if (ids.includes(id)) return ids.filter((x) => x !== id);
      return ids.length < MAXIMO_COMPARAR ? [...ids, id] : ids;
    });
  }
}
