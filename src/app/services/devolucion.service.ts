import { Injectable } from '@angular/core';
import { Devolucion } from '../models/devolucion.model';
import { VentaService } from './venta.service';
import { ProductoService } from './producto.service';

@Injectable({ providedIn: 'root' })
export class DevolucionService {
  private readonly STORAGE_KEY = 'devoluciones';

  constructor(
    private ventaService: VentaService,
    private productoService: ProductoService
  ) {}

  listarDevoluciones(): Devolucion[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  registrarDevolucion(idVenta: number, motivo: string): Devolucion {
    const devoluciones = this.listarDevoluciones();
    const idDevolucion = devoluciones.length > 0
      ? Math.max(...devoluciones.map(d => d.idDevolucion)) + 1
      : 1;

    const nueva: Devolucion = {
      idDevolucion,
      idVenta,
      fecha: new Date().toISOString().split('T')[0],
      motivo
    };

    devoluciones.push(nueva);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(devoluciones));

    // Restablecer stock
    const detalles = this.ventaService.obtenerDetallesPorVenta(idVenta);
    for (const detalle of detalles) {
      this.productoService.actualizarStock(detalle.idProducto, detalle.cantidad);
    }

    return nueva;
  }

  ventaTieneDevolucion(idVenta: number): boolean {
    return this.listarDevoluciones().some(d => d.idVenta === idVenta);
  }
}
