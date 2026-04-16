import { Injectable } from '@angular/core';
import { Venta } from '../models/venta.model';
import { DetalleVenta } from '../models/detalle-venta.model';
import { ProductoService } from './producto.service';

export interface ItemCarrito {
  idProducto: number;
  nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

@Injectable({ providedIn: 'root' })
export class VentaService {
  private readonly VENTAS_KEY = 'ventas';
  private readonly DETALLES_KEY = 'detalles_venta';

  constructor(private productoService: ProductoService) {}

  listarVentas(): Venta[] {
    return JSON.parse(localStorage.getItem(this.VENTAS_KEY) || '[]');
  }

  listarDetalles(): DetalleVenta[] {
    return JSON.parse(localStorage.getItem(this.DETALLES_KEY) || '[]');
  }

  obtenerVentaPorId(id: number): Venta | undefined {
    return this.listarVentas().find(v => v.idVenta === id);
  }

  obtenerDetallesPorVenta(idVenta: number): DetalleVenta[] {
    return this.listarDetalles().filter(d => d.idVenta === idVenta);
  }

  registrarVenta(idCliente: number, idUsuario: number, items: ItemCarrito[]): Venta {
    const ventas = this.listarVentas();
    const detalles = this.listarDetalles();

    const idVenta = ventas.length > 0 ? Math.max(...ventas.map(v => v.idVenta)) + 1 : 1;
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    const nuevaVenta: Venta = {
      idVenta,
      fecha: new Date().toISOString().split('T')[0],
      total,
      idCliente,
      idUsuario
    };

    ventas.push(nuevaVenta);

    let idDetalle = detalles.length > 0 ? Math.max(...detalles.map(d => d.idDetalle)) + 1 : 1;

    for (const item of items) {
      detalles.push({
        idDetalle: idDetalle++,
        idVenta,
        idProducto: item.idProducto,
        cantidad: item.cantidad,
        subtotal: item.subtotal
      });
      // Actualizar stock (restar)
      this.productoService.actualizarStock(item.idProducto, -item.cantidad);
    }

    localStorage.setItem(this.VENTAS_KEY, JSON.stringify(ventas));
    localStorage.setItem(this.DETALLES_KEY, JSON.stringify(detalles));

    return nuevaVenta;
  }

  obtenerVentasHoy(): Venta[] {
    const hoy = new Date().toISOString().split('T')[0];
    return this.listarVentas().filter(v => v.fecha === hoy);
  }

  obtenerTotalVentasHoy(): number {
    return this.obtenerVentasHoy().reduce((sum, v) => sum + v.total, 0);
  }
}
