import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-medium min-w-[260px] animate-slide-in"
          [class]="toastClass(toast.type)"
        >
          <span>{{ toastIcon(toast.type) }}</span>
          <span class="flex-1">{{ toast.message }}</span>
          <button (click)="toastService.remove(toast.id)" class="opacity-70 hover:opacity-100 text-lg leading-none">&times;</button>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slide-in {
      from { opacity: 0; transform: translateX(100%); }
      to   { opacity: 1; transform: translateX(0); }
    }
    .animate-slide-in { animation: slide-in 0.25s ease-out; }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);

  toastClass(type: string): string {
    return {
      success: 'bg-green-500',
      error:   'bg-red-500',
      info:    'bg-blue-500',
    }[type] ?? 'bg-gray-700';
  }

  toastIcon(type: string): string {
    return { success: '✅', error: '❌', info: 'ℹ️' }[type] ?? '🔔';
  }
}