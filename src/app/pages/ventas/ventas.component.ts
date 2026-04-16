import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VentaService, ItemCarrito } from '../../services/venta.service';
import { ProductoService } from '../../services/producto.service';
import { ClienteService } from '../../services/cliente.service';
import { AuthService } from '../../services/auth.service';
import { Producto } from '../../models/producto.model';
import { Cliente } from '../../models/cliente.model';
import { Venta } from '../../models/venta.model';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Punto de Venta</h1>
          <p>Registra ventas y consulta el historial</p>
        </div>
        <div class="header-tabs">
          <button class="tab" [class.active]="vista() === 'pos'" (click)="vista.set('pos')">Nueva Venta</button>
          <button class="tab" [class.active]="vista() === 'historial'" (click)="vista.set('historial')">Historial</button>
        </div>
      </div>

      @if (vista() === 'pos') {
        <div class="pos-layout">
          <!-- Panel izquierdo: Búsqueda de productos -->
          <div class="pos-products">
            <div class="card">
              <div class="card-header">
                <h3>Productos</h3>
              </div>
              <div class="search-box-inner">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="text" placeholder="Buscar producto..." [(ngModel)]="busquedaProducto" (input)="buscarProductos()" />
              </div>
              <div class="product-list">
                @for (p of productosDisponibles(); track p.idProducto) {
                  <div class="product-item" (click)="agregarAlCarrito(p)" [class.disabled]="p.stock <= 0">
                    <div class="product-info">
                      <span class="product-name">{{ p.nombre }}</span>
                      <span class="product-cat">{{ p.categoria }}</span>
                    </div>
                    <div class="product-right">
                      <span class="product-price">S/ {{ p.precio.toFixed(2) }}</span>
                      <span class="product-stock" [class.low]="p.stock <= 5">Stock: {{ p.stock }}</span>
                    </div>
                  </div>
                } @empty {
                  <p class="empty-msg">No se encontraron productos</p>
                }
              </div>
            </div>
          </div>

          <!-- Panel derecho: Carrito -->
          <div class="pos-cart">
            <div class="card">
              <div class="card-header">
                <h3>Carrito de Compra</h3>
                <span class="item-count">{{ carrito().length }} items</span>
              </div>

              <div class="cart-client">
                <label>Cliente</label>
                <select [(ngModel)]="clienteSeleccionado">
                  <option [ngValue]="0" disabled>Seleccione cliente</option>
                  @for (c of clientes(); track c.idCliente) {
                    <option [ngValue]="c.idCliente">{{ c.nombre }} - {{ c.dni }}</option>
                  }
                </select>
              </div>

              <div class="cart-items">
                @for (item of carrito(); track item.idProducto) {
                  <div class="cart-item">
                    <div class="cart-item-info">
                      <span class="cart-item-name">{{ item.nombre }}</span>
                      <span class="cart-item-price">S/ {{ item.precio.toFixed(2) }} c/u</span>
                    </div>
                    <div class="cart-item-controls">
                      <button class="qty-btn" (click)="cambiarCantidad(item, -1)">−</button>
                      <span class="qty-display">{{ item.cantidad }}</span>
                      <button class="qty-btn" (click)="cambiarCantidad(item, 1)">+</button>
                    </div>
                    <span class="cart-item-subtotal">S/ {{ item.subtotal.toFixed(2) }}</span>
                    <button class="btn-remove" (click)="quitarDelCarrito(item.idProducto)">×</button>
                  </div>
                } @empty {
                  <p class="empty-cart">El carrito está vacío</p>
                }
              </div>

              <div class="cart-total">
                <span>Total</span>
                <span class="total-value">S/ {{ totalCarrito().toFixed(2) }}</span>
              </div>

              <button class="btn-confirm" [disabled]="carrito().length === 0 || clienteSeleccionado === 0" (click)="confirmarVenta()">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Confirmar Venta
              </button>
            </div>
          </div>
        </div>
      }

      @if (vista() === 'historial') {
        <div class="card">
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Vendedor</th>
                  <th>Total</th>
                  <th>Detalles</th>
                </tr>
              </thead>
              <tbody>
                @for (v of ventas(); track v.idVenta) {
                  <tr>
                    <td><span class="id-badge">#{{ v.idVenta }}</span></td>
                    <td>{{ v.fecha }}</td>
                    <td>{{ getClienteNombre(v.idCliente) }}</td>
                    <td>{{ getUsuarioNombre(v.idUsuario) }}</td>
                    <td class="text-green fw-600">S/ {{ v.total.toFixed(2) }}</td>
                    <td>
                      <button class="btn-detail" (click)="verDetalle(v.idVenta)">Ver detalle</button>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="empty-state">No hay ventas registradas</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        @if (detalleVentaId()) {
          <div class="card" style="margin-top: 1.25rem;">
            <div class="card-header">
              <h3>Detalle de Venta #{{ detalleVentaId() }}</h3>
              <button class="btn-close-sm" (click)="detalleVentaId.set(0)">×</button>
            </div>
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of detallesVenta(); track d.idDetalle) {
                    <tr>
                      <td>{{ getProductoNombre(d.idProducto) }}</td>
                      <td>{{ d.cantidad }}</td>
                      <td class="text-green">S/ {{ d.subtotal.toFixed(2) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </div>

    @if (ventaExitosa()) {
      <div class="success-toast">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        ¡Venta registrada exitosamente!
      </div>
    }
  `,
  styles: [`
    .page { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { font-size: 1.75rem; font-weight: 800; color: #f8fafc; margin: 0; }
    .page-header p { color: #64748b; margin-top: 0.25rem; font-size: 0.9rem; }
    .header-tabs { display: flex; gap: 0.5rem; }
    .tab {
      padding: 0.6rem 1.25rem; border: 1px solid rgba(248, 250, 252, 0.1);
      border-radius: 10px; background: transparent; color: #94a3b8;
      font-weight: 600; font-size: 0.85rem; cursor: pointer; font-family: inherit;
      transition: all 0.2s;
    }
    .tab.active { background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; border-color: transparent; }
    .pos-layout { display: grid; grid-template-columns: 1fr 400px; gap: 1.25rem; align-items: start; }
    @media (max-width: 900px) { .pos-layout { grid-template-columns: 1fr; } }
    .card { background: rgba(30, 41, 59, 0.6); border: 1px solid rgba(248, 250, 252, 0.06); border-radius: 16px; overflow: hidden; }
    .card-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid rgba(248, 250, 252, 0.04); }
    .card-header h3 { font-size: 1rem; font-weight: 700; color: #e2e8f0; margin: 0; }
    .item-count { font-size: 0.75rem; color: #64748b; background: rgba(248, 250, 252, 0.05); padding: 0.2rem 0.6rem; border-radius: 8px; }
    .search-box-inner { display: flex; align-items: center; gap: 0.65rem; padding: 0.75rem 1.25rem; border-bottom: 1px solid rgba(248, 250, 252, 0.04); }
    .search-box-inner svg { color: #64748b; }
    .search-box-inner input { flex: 1; background: none; border: none; color: #f8fafc; font-size: 0.85rem; outline: none; font-family: inherit; }
    .search-box-inner input::placeholder { color: #475569; }
    .product-list { max-height: 500px; overflow-y: auto; padding: 0.5rem; }
    .product-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.85rem 1rem; border-radius: 10px; cursor: pointer;
      transition: background 0.15s ease; margin-bottom: 2px;
    }
    .product-item:hover { background: rgba(248, 250, 252, 0.04); }
    .product-item.disabled { opacity: 0.4; pointer-events: none; }
    .product-name { color: #e2e8f0; font-size: 0.85rem; font-weight: 500; display: block; }
    .product-cat { color: #64748b; font-size: 0.7rem; }
    .product-right { text-align: right; }
    .product-price { color: #22c55e; font-weight: 700; font-size: 0.85rem; display: block; }
    .product-stock { font-size: 0.7rem; color: #64748b; }
    .product-stock.low { color: #ef4444; }
    .empty-msg { text-align: center; color: #64748b; padding: 2rem; font-size: 0.85rem; }
    .cart-client { padding: 1rem 1.25rem; border-bottom: 1px solid rgba(248, 250, 252, 0.04); }
    .cart-client label { display: block; font-size: 0.75rem; font-weight: 600; color: #64748b; margin-bottom: 0.4rem; }
    .cart-client select {
      width: 100%; background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 10px; padding: 0.65rem 0.85rem; color: #f8fafc; font-size: 0.85rem;
      font-family: inherit; outline: none; box-sizing: border-box;
    }
    .cart-client select option { background: #1e293b; }
    .cart-items { padding: 0.75rem 1.25rem; max-height: 300px; overflow-y: auto; }
    .cart-item {
      display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem 0;
      border-bottom: 1px solid rgba(248, 250, 252, 0.03);
    }
    .cart-item-info { flex: 1; min-width: 0; }
    .cart-item-name { color: #e2e8f0; font-size: 0.8rem; font-weight: 500; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cart-item-price { color: #64748b; font-size: 0.7rem; }
    .cart-item-controls { display: flex; align-items: center; gap: 0.4rem; }
    .qty-btn {
      width: 26px; height: 26px; border-radius: 6px; border: 1px solid rgba(248, 250, 252, 0.1);
      background: transparent; color: #f8fafc; font-size: 0.9rem; cursor: pointer;
      display: flex; align-items: center; justify-content: center; transition: background 0.15s;
    }
    .qty-btn:hover { background: rgba(248, 250, 252, 0.1); }
    .qty-display { color: #f8fafc; font-weight: 700; font-size: 0.85rem; min-width: 20px; text-align: center; }
    .cart-item-subtotal { color: #22c55e; font-weight: 700; font-size: 0.8rem; min-width: 65px; text-align: right; }
    .btn-remove {
      width: 24px; height: 24px; border: none; border-radius: 6px;
      background: rgba(239, 68, 68, 0.1); color: #ef4444; font-size: 1rem;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .empty-cart { text-align: center; color: #475569; font-size: 0.85rem; padding: 2rem 0; }
    .cart-total {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1rem 1.25rem; border-top: 1px solid rgba(248, 250, 252, 0.06);
      font-size: 1rem; font-weight: 700; color: #e2e8f0;
    }
    .total-value { font-size: 1.35rem; color: #22c55e; }
    .btn-confirm {
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      width: calc(100% - 2.5rem); margin: 0 1.25rem 1.25rem; padding: 0.85rem;
      border: none; border-radius: 12px;
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: #fff; font-size: 0.9rem; font-weight: 700; cursor: pointer;
      transition: all 0.2s ease; font-family: inherit;
    }
    .btn-confirm:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3); }
    .btn-confirm:disabled { opacity: 0.5; cursor: not-allowed; }
    /* Historial */
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead th { text-align: left; padding: 1rem; color: #64748b; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid rgba(248, 250, 252, 0.06); }
    tbody tr:hover { background: rgba(248, 250, 252, 0.02); }
    tbody td { padding: 0.85rem 1rem; color: #cbd5e1; font-size: 0.85rem; border-bottom: 1px solid rgba(248, 250, 252, 0.03); }
    .text-green { color: #22c55e; }
    .fw-600 { font-weight: 600; }
    .id-badge { background: rgba(99, 102, 241, 0.15); color: #818cf8; padding: 0.15rem 0.5rem; border-radius: 6px; font-weight: 600; font-size: 0.8rem; }
    .btn-detail {
      padding: 0.35rem 0.75rem; border: 1px solid rgba(99, 102, 241, 0.3); border-radius: 8px;
      background: rgba(99, 102, 241, 0.1); color: #818cf8; font-size: 0.75rem; font-weight: 600;
      cursor: pointer; font-family: inherit; transition: all 0.2s;
    }
    .btn-detail:hover { background: rgba(99, 102, 241, 0.2); }
    .btn-close-sm { width: 28px; height: 28px; border: none; border-radius: 6px; background: rgba(248, 250, 252, 0.05); color: #94a3b8; font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .empty-state { text-align: center; color: #64748b; padding: 2rem !important; }
    .success-toast {
      position: fixed; bottom: 2rem; right: 2rem; z-index: 200;
      display: flex; align-items: center; gap: 0.65rem;
      background: rgba(34, 197, 94, 0.15); border: 1px solid rgba(34, 197, 94, 0.3);
      backdrop-filter: blur(10px); color: #22c55e; padding: 1rem 1.5rem;
      border-radius: 14px; font-weight: 600; font-size: 0.9rem;
      animation: toastIn 0.3s ease, toastOut 0.3s ease 2.5s forwards;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }
    @keyframes toastIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes toastOut { from { opacity: 1; } to { opacity: 0; transform: translateY(20px); } }
  `]
})
export class VentasComponent implements OnInit {
  vista = signal<'pos' | 'historial'>('pos');
  productosDisponibles = signal<Producto[]>([]);
  clientes = signal<Cliente[]>([]);
  carrito = signal<ItemCarrito[]>([]);
  totalCarrito = signal(0);
  ventas = signal<Venta[]>([]);
  detalleVentaId = signal(0);
  detallesVenta = signal<any[]>([]);
  ventaExitosa = signal(false);

  busquedaProducto = '';
  clienteSeleccionado = 0;

  private todosProductos: Producto[] = [];
  private clientesMap = new Map<number, string>();
  private usuariosMap = new Map<number, string>();
  private productosMap = new Map<number, string>();

  constructor(
    private ventaService: VentaService,
    private productoService: ProductoService,
    private clienteService: ClienteService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.todosProductos = this.productoService.listarProductos();
    this.productosDisponibles.set(this.todosProductos);

    const clientes = this.clienteService.listarClientes();
    this.clientes.set(clientes);
    clientes.forEach(c => this.clientesMap.set(c.idCliente, c.nombre));

    this.todosProductos.forEach(p => this.productosMap.set(p.idProducto, p.nombre));

    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    usuarios.forEach((u: any) => this.usuariosMap.set(u.idUsuario, u.nombre));

    this.ventas.set(this.ventaService.listarVentas().reverse());
  }

  buscarProductos(): void {
    const q = this.busquedaProducto.toLowerCase();
    this.productosDisponibles.set(
      this.todosProductos.filter(p => p.nombre.toLowerCase().includes(q))
    );
  }

  agregarAlCarrito(p: Producto): void {
    const items = [...this.carrito()];
    const existing = items.find(i => i.idProducto === p.idProducto);
    if (existing) {
      if (existing.cantidad < p.stock) {
        existing.cantidad++;
        existing.subtotal = existing.cantidad * existing.precio;
      }
    } else {
      items.push({
        idProducto: p.idProducto,
        nombre: p.nombre,
        precio: p.precio,
        cantidad: 1,
        subtotal: p.precio
      });
    }
    this.carrito.set(items);
    this.recalcularTotal();
  }

  cambiarCantidad(item: ItemCarrito, delta: number): void {
    const items = [...this.carrito()];
    const found = items.find(i => i.idProducto === item.idProducto);
    if (found) {
      const prod = this.todosProductos.find(p => p.idProducto === item.idProducto);
      const newQty = found.cantidad + delta;
      if (newQty >= 1 && newQty <= (prod?.stock || 999)) {
        found.cantidad = newQty;
        found.subtotal = found.cantidad * found.precio;
      }
    }
    this.carrito.set(items);
    this.recalcularTotal();
  }

  quitarDelCarrito(idProducto: number): void {
    this.carrito.set(this.carrito().filter(i => i.idProducto !== idProducto));
    this.recalcularTotal();
  }

  private recalcularTotal(): void {
    this.totalCarrito.set(this.carrito().reduce((sum, i) => sum + i.subtotal, 0));
  }

  confirmarVenta(): void {
    const userId = this.authService.user()?.idUsuario || 1;
    this.ventaService.registrarVenta(this.clienteSeleccionado, userId, this.carrito());

    this.carrito.set([]);
    this.totalCarrito.set(0);
    this.clienteSeleccionado = 0;

    this.ventaExitosa.set(true);
    setTimeout(() => this.ventaExitosa.set(false), 3000);

    this.cargarDatos();
  }

  verDetalle(idVenta: number): void {
    this.detalleVentaId.set(idVenta);
    this.detallesVenta.set(this.ventaService.obtenerDetallesPorVenta(idVenta));
  }

  getClienteNombre(id: number): string { return this.clientesMap.get(id) || 'N/A'; }
  getUsuarioNombre(id: number): string { return this.usuariosMap.get(id) || 'N/A'; }
  getProductoNombre(id: number): string { return this.productosMap.get(id) || 'N/A'; }
}
