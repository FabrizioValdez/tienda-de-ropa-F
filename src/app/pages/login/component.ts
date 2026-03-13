import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-8 text-center">
          <span class="text-5xl">🛍️</span>
          <h1 class="text-2xl font-bold text-white mt-3">Bienvenido</h1>
          <p class="text-blue-100 text-sm mt-1">Inicia sesión en tu cuenta</p>
        </div>

        <div class="p-8">
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" formControlName="email"
                placeholder="tu@email.com"
                class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-sm"
                [class.border-red-400]="isInvalid('email')" />
              @if (isInvalid('email')) {
                <p class="text-red-500 text-xs mt-1">Email válido requerido</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <input type="password" formControlName="password"
                placeholder="••••••••"
                class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-sm"
                [class.border-red-400]="isInvalid('password')" />
              @if (isInvalid('password')) {
                <p class="text-red-500 text-xs mt-1">Contraseña requerida</p>
              }
            </div>

            @if (errorMsg) {
              <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                {{ errorMsg }}
              </div>
            }

            <button type="submit" [disabled]="loading"
              class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 active:scale-95 text-white font-semibold py-3 rounded-xl transition">
              {{ loading ? 'Ingresando...' : 'Iniciar sesión' }}
            </button>

          </form>

          <!-- Divider -->
          <div class="flex items-center gap-3 my-6">
            <div class="flex-1 h-px bg-gray-200"></div>
            <span class="text-xs text-gray-400">¿No tienes cuenta?</span>
            <div class="flex-1 h-px bg-gray-200"></div>
          </div>

          <!-- Botón registro -->
          <a routerLink="/register"
            class="block w-full text-center border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 rounded-xl transition text-sm">
            Crear cuenta nueva
          </a>

          <!-- Volver al catálogo -->
          <p class="text-center text-sm text-gray-400 mt-5">
            <a routerLink="/catalog" class="hover:text-blue-600 transition">← Volver al catálogo</a>
          </p>
        </div>

      </div>
    </div>
  `,
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  isInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.authService.login(this.loginForm.value).subscribe({
      next: () => { this.loading = false; },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Credenciales incorrectas';
        this.loading = false;
      },
    });
  }
}