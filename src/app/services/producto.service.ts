import { Injectable } from '@angular/core';
import { Producto } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly STORAGE_KEY = 'productos';

  listarProductos(): Producto[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  obtenerPorId(id: number): Producto | undefined {
    return this.listarProductos().find(p => p.idProducto === id);
  }

  crear(producto: Omit<Producto, 'idProducto'>): Producto {
    const productos = this.listarProductos();
    const nuevoId = productos.length > 0 ? Math.max(...productos.map(p => p.idProducto)) + 1 : 1;
    const nuevo: Producto = { ...producto, idProducto: nuevoId };
    productos.push(nuevo);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(productos));
    return nuevo;
  }

  actualizar(producto: Producto): void {
    const productos = this.listarProductos().map(p =>
      p.idProducto === producto.idProducto ? producto : p
    );
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(productos));
  }

  eliminar(id: number): void {
    const productos = this.listarProductos().filter(p => p.idProducto !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(productos));
  }

  actualizarStock(idProducto: number, cantidad: number): void {
    const productos = this.listarProductos().map(p => {
      if (p.idProducto === idProducto) {
        return { ...p, stock: p.stock + cantidad };
      }
      return p;
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(productos));
  }

  buscarPorNombre(nombre: string): Producto[] {
    return this.listarProductos().filter(p =>
      p.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  obtenerCategorias(): string[] {
    const productos = this.listarProductos();
    return [...new Set(productos.map(p => p.categoria))];
  }

  obtenerProductosStockBajo(umbral: number = 5): Producto[] {
    return this.listarProductos().filter(p => p.stock <= umbral);
  }
}
