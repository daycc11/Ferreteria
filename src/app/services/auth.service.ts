import { Injectable, signal, computed } from '@angular/core';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser = signal<Usuario | null>(null);

  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly user = computed(() => this.currentUser());
  readonly isAdmin = computed(() => this.currentUser()?.rol === 'admin');

  constructor() {
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      this.currentUser.set(JSON.parse(stored));
    }
  }

  login(correo: string, contrasena: string): boolean {
    const usuarios: Usuario[] = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const found = usuarios.find(u => u.correo === correo && u.contrasena === contrasena);
    if (found) {
      this.currentUser.set(found);
      localStorage.setItem('currentUser', JSON.stringify(found));
      return true;
    }
    return false;
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem('currentUser');
  }
}
