import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getToken();
  const isAdmin = authService.isAdmin();
  
  console.log('Guard ejecutado - token:', token);
  console.log('Guard ejecutado - isAdmin:', isAdmin);
  console.log('localStorage user:', localStorage.getItem('user'));
  console.log('localStorage token:', localStorage.getItem('token'));

  if (token && isAdmin) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};