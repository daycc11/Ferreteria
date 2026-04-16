import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SeedService {

  inicializar(): void {
    if (localStorage.getItem('seed_initialized')) return;

    // Proveedores
    const proveedores = [
      { idProveedor: 1, razonSocial: 'Distribuidora Aceros del Sur S.A.C.', ruc: '20512345678', telefono: '01-4567890' },
      { idProveedor: 2, razonSocial: 'Pinturas Nacional S.A.', ruc: '20198765432', telefono: '01-3456789' },
      { idProveedor: 3, razonSocial: 'Herramientas Pro E.I.R.L.', ruc: '20345678901', telefono: '01-2345678' },
      { idProveedor: 4, razonSocial: 'Electricidad Total S.A.C.', ruc: '20456789012', telefono: '01-5678901' },
      { idProveedor: 5, razonSocial: 'Cementos y Materiales Lima S.A.', ruc: '20567890123', telefono: '01-6789012' },
    ];

    // Productos
    const productos = [
      { idProducto: 1, nombre: 'Martillo de Carpintero 16oz', precio: 35.90, stock: 50, categoria: 'Herramientas', idProveedor: 3 },
      { idProducto: 2, nombre: 'Destornillador Phillips #2', precio: 12.50, stock: 80, categoria: 'Herramientas', idProveedor: 3 },
      { idProducto: 3, nombre: 'Taladro Percutor 13mm 750W', precio: 189.90, stock: 15, categoria: 'Herramientas Eléctricas', idProveedor: 3 },
      { idProducto: 4, nombre: 'Pintura Látex Blanca 4L', precio: 62.00, stock: 30, categoria: 'Pinturas', idProveedor: 2 },
      { idProducto: 5, nombre: 'Pintura Esmalte Azul 1L', precio: 28.50, stock: 25, categoria: 'Pinturas', idProveedor: 2 },
      { idProducto: 6, nombre: 'Cable THW 14 AWG (rollo 100m)', precio: 145.00, stock: 20, categoria: 'Electricidad', idProveedor: 4 },
      { idProducto: 7, nombre: 'Tomacorriente Doble con Tierra', precio: 8.90, stock: 100, categoria: 'Electricidad', idProveedor: 4 },
      { idProducto: 8, nombre: 'Interruptor Simple', precio: 6.50, stock: 120, categoria: 'Electricidad', idProveedor: 4 },
      { idProducto: 9, nombre: 'Cemento Portland Tipo I (42.5kg)', precio: 28.50, stock: 200, categoria: 'Materiales', idProveedor: 5 },
      { idProducto: 10, nombre: 'Varilla de Acero 1/2" x 9m', precio: 32.00, stock: 150, categoria: 'Materiales', idProveedor: 1 },
      { idProducto: 11, nombre: 'Llave Inglesa Ajustable 10"', precio: 42.00, stock: 35, categoria: 'Herramientas', idProveedor: 3 },
      { idProducto: 12, nombre: 'Sierra Circular 7-1/4" 1400W', precio: 259.90, stock: 8, categoria: 'Herramientas Eléctricas', idProveedor: 3 },
      { idProducto: 13, nombre: 'Cinta Métrica 5m', precio: 15.90, stock: 60, categoria: 'Herramientas', idProveedor: 3 },
      { idProducto: 14, nombre: 'Tubo PVC 4" x 3m', precio: 22.00, stock: 45, categoria: 'Materiales', idProveedor: 5 },
      { idProducto: 15, nombre: 'Disco de Corte Metal 7"', precio: 7.50, stock: 3, categoria: 'Herramientas', idProveedor: 3 },
    ];

    // Clientes
    const clientes = [
      { idCliente: 1, nombre: 'Juan Carlos Pérez López', dni: '45678901', direccion: 'Av. Los Olivos 123, Lima', telefono: '987654321' },
      { idCliente: 2, nombre: 'María Elena Torres Ríos', dni: '32165498', direccion: 'Jr. Las Flores 456, SMP', telefono: '912345678' },
      { idCliente: 3, nombre: 'Roberto Sánchez Vargas', dni: '78901234', direccion: 'Calle El Sol 789, Comas', telefono: '956789012' },
      { idCliente: 4, nombre: 'Ana Lucía Mendoza Cruz', dni: '65432109', direccion: 'Av. Perú 321, Los Olivos', telefono: '934567890' },
      { idCliente: 5, nombre: 'Luis Alberto Ramírez Díaz', dni: '12345678', direccion: 'Jr. Junín 654, Independencia', telefono: '978901234' },
    ];

    // Usuarios
    const usuarios = [
      { idUsuario: 1, nombre: 'Administrador Molina', correo: 'admin@ferreteria.com', contrasena: 'admin', rol: 'admin' },
      { idUsuario: 2, nombre: 'Carlos Empleado', correo: 'empleado@ferreteria.com', contrasena: 'emp123', rol: 'empleado' },
    ];

    // Ventas de ejemplo
    const ventas = [
      { idVenta: 1, fecha: '2026-04-15', total: 127.30, idCliente: 1, idUsuario: 2 },
      { idVenta: 2, fecha: '2026-04-15', total: 189.90, idCliente: 3, idUsuario: 2 },
      { idVenta: 3, fecha: '2026-04-16', total: 85.00, idCliente: 2, idUsuario: 1 },
    ];

    const detalles = [
      { idDetalle: 1, idVenta: 1, idProducto: 1, cantidad: 2, subtotal: 71.80 },
      { idDetalle: 2, idVenta: 1, idProducto: 2, cantidad: 1, subtotal: 12.50 },
      { idDetalle: 3, idVenta: 1, idProducto: 13, cantidad: 1, subtotal: 15.90 },
      { idDetalle: 4, idVenta: 1, idProducto: 15, cantidad: 2, subtotal: 27.10 },
      { idDetalle: 5, idVenta: 2, idProducto: 3, cantidad: 1, subtotal: 189.90 },
      { idDetalle: 6, idVenta: 3, idProducto: 9, cantidad: 2, subtotal: 57.00 },
      { idDetalle: 7, idVenta: 3, idProducto: 14, cantidad: 1, subtotal: 28.00 },
    ];

    localStorage.setItem('proveedores', JSON.stringify(proveedores));
    localStorage.setItem('productos', JSON.stringify(productos));
    localStorage.setItem('clientes', JSON.stringify(clientes));
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    localStorage.setItem('ventas', JSON.stringify(ventas));
    localStorage.setItem('detalles_venta', JSON.stringify(detalles));
    localStorage.setItem('devoluciones', JSON.stringify([]));
    localStorage.setItem('seed_initialized', 'true');
  }
}
