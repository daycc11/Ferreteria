import { Component, OnInit, signal } from '@angular/core';
import { ProductoService } from '../../services/producto.service';
import { ClienteService } from '../../services/cliente.service';
import { VentaService } from '../../services/venta.service';
import { DevolucionService } from '../../services/devolucion.service';
import { AuthService } from '../../services/auth.service';
import { Producto } from '../../models/producto.model';
import { Venta } from '../../models/venta.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="dashboard">
      <div class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Bienvenido, {{ authService.user()?.nombre }}. Aquí tienes un resumen del sistema.</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card stat-orange">
          <div class="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ totalProductos() }}</span>
            <span class="stat-label">Productos</span>
          </div>
        </div>

        <div class="stat-card stat-green">
          <div class="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ ventasHoy() }}</span>
            <span class="stat-label">Ventas Hoy</span>
          </div>
        </div>

        <div class="stat-card stat-blue">
          <div class="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ totalClientes() }}</span>
            <span class="stat-label">Clientes</span>
          </div>
        </div>

        <div class="stat-card stat-red">
          <div class="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ stockBajo() }}</span>
            <span class="stat-label">Stock Bajo</span>
          </div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-header">
            <h3>Ingresos de Hoy</h3>
            <span class="badge badge-green">Activo</span>
          </div>
          <div class="card-body">
            <div class="big-number">S/ {{ totalIngresosHoy().toFixed(2) }}</div>
            <p class="text-muted">Total acumulado del día</p>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>Productos con Stock Bajo</h3>
            <span class="badge badge-red">Alerta</span>
          </div>
          <div class="card-body">
            @if (productosStockBajo().length === 0) {
              <p class="text-muted">No hay productos con stock bajo. ✅</p>
            } @else {
              <div class="stock-list">
                @for (p of productosStockBajo(); track p.idProducto) {
                  <div class="stock-item">
                    <span class="stock-name">{{ p.nombre }}</span>
                    <span class="stock-qty" [class.critical]="p.stock <= 3">{{ p.stock }} uds</span>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <div class="card card-full">
          <div class="card-header">
            <h3>Últimas Ventas</h3>
          </div>
          <div class="card-body">
            @if (ultimasVentas().length === 0) {
              <p class="text-muted">No hay ventas registradas aún.</p>
            } @else {
              <div class="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Fecha</th>
                      <th>Cliente</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (v of ultimasVentas(); track v.idVenta) {
                      <tr>
                        <td><span class="id-badge">#{{ v.idVenta }}</span></td>
                        <td>{{ v.fecha }}</td>
                        <td>{{ getClienteNombre(v.idCliente) }}</td>
                        <td class="text-green">S/ {{ v.total.toFixed(2) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .page-header { margin-bottom: 2rem; }
    .page-header h1 { font-size: 1.75rem; font-weight: 800; color: #f8fafc; margin: 0; }
    .page-header p { color: #64748b; margin-top: 0.25rem; font-size: 0.9rem; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: rgba(30, 41, 59, 0.6);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(248, 250, 252, 0.06);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
    }
    .stat-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .stat-orange .stat-icon { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .stat-green .stat-icon { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
    .stat-blue .stat-icon { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
    .stat-red .stat-icon { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
    .stat-content { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.75rem; font-weight: 800; color: #f8fafc; }
    .stat-label { font-size: 0.8rem; color: #64748b; font-weight: 500; }
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 1.25rem;
    }
    .card {
      background: rgba(30, 41, 59, 0.6);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(248, 250, 252, 0.06);
      border-radius: 16px;
      overflow: hidden;
    }
    .card-full { grid-column: 1 / -1; }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid rgba(248, 250, 252, 0.04);
    }
    .card-header h3 { font-size: 1rem; font-weight: 700; color: #e2e8f0; margin: 0; }
    .badge {
      font-size: 0.65rem;
      font-weight: 700;
      padding: 0.25rem 0.65rem;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .badge-green { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
    .badge-red { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
    .card-body { padding: 1.5rem; }
    .big-number { font-size: 2.25rem; font-weight: 800; color: #22c55e; }
    .text-muted { color: #64748b; font-size: 0.85rem; margin-top: 0.25rem; }
    .text-green { color: #22c55e; font-weight: 600; }
    .stock-list { display: flex; flex-direction: column; gap: 0.65rem; }
    .stock-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.65rem 0.85rem;
      background: rgba(15, 23, 42, 0.4);
      border-radius: 10px;
    }
    .stock-name { color: #e2e8f0; font-size: 0.85rem; }
    .stock-qty {
      font-weight: 700;
      font-size: 0.8rem;
      padding: 0.2rem 0.6rem;
      border-radius: 8px;
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
    }
    .stock-qty.critical { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead th {
      text-align: left;
      padding: 0.75rem 1rem;
      color: #64748b;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid rgba(248, 250, 252, 0.06);
    }
    tbody tr {
      transition: background 0.15s ease;
    }
    tbody tr:hover { background: rgba(248, 250, 252, 0.02); }
    tbody td {
      padding: 0.85rem 1rem;
      color: #cbd5e1;
      font-size: 0.85rem;
      border-bottom: 1px solid rgba(248, 250, 252, 0.03);
    }
    .id-badge {
      background: rgba(99, 102, 241, 0.15);
      color: #818cf8;
      padding: 0.15rem 0.5rem;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.8rem;
    }
  `]
})
export class DashboardComponent implements OnInit {
  totalProductos = signal(0);
  ventasHoy = signal(0);
  totalClientes = signal(0);
  stockBajo = signal(0);
  totalIngresosHoy = signal(0);
  productosStockBajo = signal<Producto[]>([]);
  ultimasVentas = signal<Venta[]>([]);

  private clientesMap = new Map<number, string>();

  constructor(
    public authService: AuthService,
    private productoService: ProductoService,
    private clienteService: ClienteService,
    private ventaService: VentaService,
    private devolucionService: DevolucionService
  ) {}

  ngOnInit(): void {
    const productos = this.productoService.listarProductos();
    const clientes = this.clienteService.listarClientes();
    const ventas = this.ventaService.listarVentas();

    clientes.forEach(c => this.clientesMap.set(c.idCliente, c.nombre));

    this.totalProductos.set(productos.length);
    this.totalClientes.set(clientes.length);

    const stockBajoList = this.productoService.obtenerProductosStockBajo(5);
    this.stockBajo.set(stockBajoList.length);
    this.productosStockBajo.set(stockBajoList);

    const ventasHoy = this.ventaService.obtenerVentasHoy();
    this.ventasHoy.set(ventasHoy.length);
    this.totalIngresosHoy.set(this.ventaService.obtenerTotalVentasHoy());

    this.ultimasVentas.set(ventas.slice(-5).reverse());
  }

  getClienteNombre(idCliente: number): string {
    return this.clientesMap.get(idCliente) || 'N/A';
  }
}
