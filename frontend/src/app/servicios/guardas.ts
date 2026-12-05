import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

export const soloConSesion: CanActivateFn = (_ruta, estado) => {
  if (inject(SesionService).sesion()) return true;
  return inject(Router).createUrlTree(['/ingreso'], { queryParams: { volver: estado.url } });
};

export const soloAdmin: CanActivateFn = () => {
  if (inject(SesionService).esAdmin()) return true;
  return inject(Router).createUrlTree(['/ingreso']);
};
