import { Routes } from '@angular/router';
import { AdminPagina } from './paginas/admin/admin';
import { CarritoPagina } from './paginas/carrito/carrito';
import { CatalogoPagina } from './paginas/catalogo/catalogo';
import { IngresoPagina } from './paginas/ingreso/ingreso';
import { PedidosPagina } from './paginas/pedidos/pedidos';
import { PqrsPagina } from './paginas/pqrs/pqrs';
import { soloAdmin, soloConSesion } from './servicios/guardas';

export const routes: Routes = [
  { path: '', component: CatalogoPagina, title: 'Catálogo | FamiHogar' },
  { path: 'carrito', component: CarritoPagina, title: 'Carrito | FamiHogar' },
  { path: 'pedidos', component: PedidosPagina, canActivate: [soloConSesion], title: 'Mis pedidos | FamiHogar' },
  { path: 'pqrs', component: PqrsPagina, canActivate: [soloConSesion], title: 'PQRS | FamiHogar' },
  { path: 'ingreso', component: IngresoPagina, title: 'Ingresar | FamiHogar' },
  { path: 'admin', component: AdminPagina, canActivate: [soloAdmin], title: 'Administrador | FamiHogar' },
  { path: '**', redirectTo: '' },
];
