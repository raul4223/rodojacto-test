import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    // Se a rota exige permissão MANAGER
    if (route.data && route.data['role'] === 'MANAGER' && !authService.isManager()) {
      router.navigate(['/dashboard']);
      return false;
    }
    return true;
  }

  // Redireciona para o login se não estiver autenticado
  router.navigate(['/login']);
  return false;
};
