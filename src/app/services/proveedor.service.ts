import { Injectable } from '@angular/core';
import { Proveedor } from '../models/proveedor.model';

@Injectable({ providedIn: 'root' })
export class ProveedorService {
  private readonly STORAGE_KEY = 'proveedores';

  listar(): Proveedor[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  obtenerPorId(id: number): Proveedor | undefined {
    return this.listar().find(p => p.idProveedor === id);
  }

  crear(proveedor: Omit<Proveedor, 'idProveedor'>): Proveedor {
    const lista = this.listar();
    const nuevoId = lista.length > 0 ? Math.max(...lista.map(p => p.idProveedor)) + 1 : 1;
    const nuevo: Proveedor = { ...proveedor, idProveedor: nuevoId };
    lista.push(nuevo);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
    return nuevo;
  }

  actualizar(proveedor: Proveedor): void {
    const lista = this.listar().map(p =>
      p.idProveedor === proveedor.idProveedor ? proveedor : p
    );
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
  }

  eliminar(id: number): void {
    const lista = this.listar().filter(p => p.idProveedor !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
  }
}
