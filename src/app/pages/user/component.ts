import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../../core/services/toast';
import { ToastComponent } from '../../shared/component/toast';
import { AuthService } from '../../core/services/auth';
import { environment } from '../../../environments/environment';

interface User {
  id: number;
  email: string;
  role: 'admin' | 'client';
  createdAt: string;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ToastComponent],
  template: `
    <app-toast />
    <div class="min-h-screen bg-gray-50">

      <!-- Navbar -->
      <nav class="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div class="flex items-center gap-3">
          <span class="text-2xl">👥</span>
          <h1 class="text-xl font-bold text-gray-800">Gestión de Usuarios</h1>
        </div>
        <div class="flex items-center gap-4">
          <a routerLink="/admin" class="text-sm text-blue-600 hover:text-blue-800 font-medium transition">← Productos</a>
          <a routerLink="/catalog" class="text-sm text-gray-500 hover:text-gray-700 font-medium transition">Ver catálogo</a>
          <button (click)="logout()" class="text-sm bg-red-50 text-red-500 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition">
            Cerrar sesión
          </button>
        </div>
      </nav>

      <div class="max-w-5xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Formulario crear usuario -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 class="text-lg font-bold text-gray-800 mb-5">➕ Nuevo usuario</h2>

            <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="space-y-4">

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" formControlName="email"
                  placeholder="usuario@ejemplo.com"
                  class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-sm"
                  [class.border-red-400]="isInvalid('email')" />
                @if (isInvalid('email')) {
                  <p class="text-red-500 text-xs mt-1">Email válido requerido</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <input type="password" formControlName="password"
                  placeholder="Mínimo 6 caracteres"
                  class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-sm"
                  [class.border-red-400]="isInvalid('password')" />
                @if (isInvalid('password')) {
                  <p class="text-red-500 text-xs mt-1">Mínimo 6 caracteres</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select formControlName="role"
                  class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-sm bg-white">
                  <option value="client">Cliente</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              @if (errorMsg) {
                <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">{{ errorMsg }}</div>
              }

              <button type="submit" [disabled]="loading"
                class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 active:scale-95 text-white font-semibold py-2.5 rounded-xl transition text-sm">
                {{ loading ? 'Creando...' : 'Crear usuario' }}
              </button>

            </form>
          </div>
        </div>

        <!-- Lista de usuarios -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

            <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h2 class="text-lg font-bold text-gray-800">Usuarios registrados</h2>
              <span class="text-sm text-gray-400">{{ users.length }} usuarios</span>
            </div>

            <div class="divide-y divide-gray-50">
              @for (user of users; track user.id) {
                <div class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      [class]="user.role === 'admin' ? 'bg-purple-500' : 'bg-blue-400'">
                      {{ user.email[0].toUpperCase() }}
                    </div>
                    <div>
                      <p class="font-medium text-gray-800 text-sm">{{ user.email }}</p>
                      <p class="text-xs text-gray-400">Creado: {{ user.createdAt | date:'dd/MM/yyyy' }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-xs px-3 py-1 rounded-full font-semibold"
                      [class]="user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-600'">
                      {{ user.role === 'admin' ? '👑 Admin' : '👤 Cliente' }}
                    </span>
                    <button (click)="deleteUser(user.id)"
                      class="text-xs px-3 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg font-medium transition">
                      🗑️
                    </button>
                  </div>
                </div>
              }

              @if (users.length === 0 && !loadingUsers) {
                <div class="text-center py-16 text-gray-400">
                  <p class="text-4xl mb-3">👥</p>
                  <p>No hay usuarios registrados</p>
                </div>
              }

              @if (loadingUsers) {
                <div class="text-center py-16 text-gray-400">
                  <p class="text-sm">Cargando usuarios...</p>
                </div>
              }
            </div>

          </div>
        </div>

      </div>
    </div>
  `,
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  userForm: FormGroup;
  loading = false;
  loadingUsers = false;
  errorMsg = '';

  private readonly API = `${environment.apiUrl}/api/auth`;

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private toast: ToastService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.userForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['client'],
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loadingUsers = true;
    this.http.get<User[]>(`${environment.apiUrl}/api/users`).subscribe({
      next: (users) => {
        this.users = [...users];
        this.loadingUsers = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingUsers = false;
        this.cdr.detectChanges();
      },
    });
  }

  isInvalid(field: string): boolean {
    const control = this.userForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    this.http.post(`${this.API}/register`, this.userForm.value).subscribe({
      next: () => {
        this.toast.success('✅ Usuario creado correctamente');
        this.userForm.reset({ role: 'client' });
        this.loadUsers();
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Error al crear usuario';
        this.loading = false;
      },
    });
  }

  deleteUser(id: number): void {
    if (!confirm('¿Seguro que quieres eliminar este usuario?')) return;
    this.http.delete(`${environment.apiUrl}/api/users/${id}`).subscribe({
      next: () => {
        this.toast.success('🗑️ Usuario eliminado');
        this.loadUsers();
      },
      error: () => this.toast.error('Error al eliminar usuario'),
    });
  }

  logout(): void {
    this.authService.logout();
  }
}