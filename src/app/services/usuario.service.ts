import { Injectable } from '@angular/core';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly STORAGE_KEY = 'usuarios';

  listar(): Usuario[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  obtenerPorId(id: number): Usuario | undefined {
    return this.listar().find(u => u.idUsuario === id);
  }

  crear(usuario: Omit<Usuario, 'idUsuario'>): Usuario {
    const lista = this.listar();
    const nuevoId = lista.length > 0 ? Math.max(...lista.map(u => u.idUsuario)) + 1 : 1;
    const nuevo: Usuario = { ...usuario, idUsuario: nuevoId };
    lista.push(nuevo);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
    return nuevo;
  }

  actualizar(usuario: Usuario): void {
    const lista = this.listar().map(u =>
      u.idUsuario === usuario.idUsuario ? usuario : u
    );
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
  }

  eliminar(id: number): void {
    const lista = this.listar().filter(u => u.idUsuario !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
  }

  login(correo: string, contrasena: string): Usuario | undefined {
    return this.listar().find(u => u.correo === correo && u.contrasena === contrasena);
  }
}
