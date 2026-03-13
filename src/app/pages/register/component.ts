import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        <div class="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-8 text-center">
          <span class="text-5xl">👤</span>
          <h1 class="text-2xl font-bold text-white mt-3">Crear cuenta</h1>
          <p class="text-indigo-100 text-sm mt-1">Regístrate para empezar</p>
        </div>

        <div class="p-8">

          @if (success) {
            <div class="text-center py-6">
              <div class="text-6xl mb-4">🎉</div>
              <h3 class="text-xl font-bold text-gray-800 mb-2">¡Cuenta creada!</h3>
              <p class="text-gray-500 text-sm mb-6">Tu cuenta fue creada exitosamente.</p>
              <a routerLink="/login"
                class="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition">
                Iniciar sesión →
              </a>
            </div>
          }

          @if (!success) {
            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-5">

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" formControlName="email"
                  placeholder="tu@email.com"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm"
                  [class.border-red-400]="isInvalid('email')" />
                @if (isInvalid('email')) {
                  <p class="text-red-500 text-xs mt-1">Email válido requerido</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <input type="password" formControlName="password"
                  placeholder="Mínimo 6 caracteres"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm"
                  [class.border-red-400]="isInvalid('password')" />
                @if (isInvalid('password')) {
                  <p class="text-red-500 text-xs mt-1">Mínimo 6 caracteres</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
                <input type="password" formControlName="confirmPassword"
                  placeholder="Repite tu contraseña"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm"
                  [class.border-red-400]="passwordMismatch" />
                @if (passwordMismatch) {
                  <p class="text-red-500 text-xs mt-1">Las contraseñas no coinciden</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select formControlName="role"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-sm bg-white">
                  <option value="client">👤 Cliente</option>
                  <option value="admin">👑 Administrador</option>
                </select>
              </div>

              @if (errorMsg) {
                <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                  {{ errorMsg }}
                </div>
              }

              <button type="submit" [disabled]="loading"
                class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 active:scale-95 text-white font-semibold py-3 rounded-xl transition">
                {{ loading ? 'Creando cuenta...' : 'Crear cuenta' }}
              </button>

            </form>

            <div class="flex items-center gap-3 my-6">
              <div class="flex-1 h-px bg-gray-200"></div>
              <span class="text-xs text-gray-400">¿Ya tienes cuenta?</span>
              <div class="flex-1 h-px bg-gray-200"></div>
            </div>

            <a routerLink="/login"
              class="block w-full text-center border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-semibold py-3 rounded-xl transition text-sm">
              Iniciar sesión
            </a>

            <p class="text-center text-sm text-gray-400 mt-5">
              <a routerLink="/catalog" class="hover:text-blue-600 transition">← Volver al catálogo</a>
            </p>
          }

        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  errorMsg = '';
  success = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      role: ['client'],
    });
  }

  get passwordMismatch(): boolean {
    const { password, confirmPassword } = this.registerForm.value;
    return !!(confirmPassword && password !== confirmPassword);
  }

  isInvalid(field: string): boolean {
    const control = this.registerForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.registerForm.invalid || this.passwordMismatch) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    const { email, password, role } = this.registerForm.value;

    this.http.post(`${environment.apiUrl}/api/auth/register`, { email, password, role }).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;

        // redirigir después de 1.5 segundos
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Error al crear la cuenta';
        this.loading = false;
      },
    });
  }
}