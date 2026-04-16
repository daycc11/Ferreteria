import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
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
  imports: [FormsModule, UpperCasePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left-block">
          <div class="header-accent"></div>
          <div>
            <h1 class="page-title">Registration Terminal // SALES_01</h1>
            <p class="page-desc">{{ vista() === 'pos' ? 'CATALOG BROWSER // ACTIVE STOCK ONLY' : 'HISTORIAL DE TRANSACCIONES' }}</p>
          </div>
        </div>
        <div class="header-tabs">
          <button class="tab" [class.active]="vista() === 'pos'" (click)="vista.set('pos')">
            <span class="material-symbols-outlined">point_of_sale</span> NUEVA VENTA
          </button>
          <button class="tab" [class.active]="vista() === 'historial'" (click)="vista.set('historial')">
            <span class="material-symbols-outlined">receipt_long</span> HISTORIAL
          </button>
        </div>
      </div>

      @if (vista() === 'pos') {
        <div class="pos-layout">
          <!-- Left: Products -->
          <section class="pos-products">
            <!-- Category Filters -->
            <div class="cat-filters">
              <button class="cat-btn" [class.active]="!filtroCat" (click)="filtroCat='';buscarProductos()">ALL</button>
              @for (cat of categorias(); track cat) {
                <button class="cat-btn" [class.active]="filtroCat===cat" (click)="filtroCat=cat;buscarProductos()">{{ cat }}</button>
              }
            </div>

            <!-- Search -->
            <div class="prod-search">
              <span class="material-symbols-outlined">search</span>
              <input type="text" placeholder="BUSCAR PRODUCTO POR SKU O NOMBRE..." [(ngModel)]="busquedaProducto" (input)="buscarProductos()" />
            </div>

            <!-- Product Cards -->
            <div class="prod-grid">
              @for (p of productosDisponibles(); track p.idProducto) {
                <div class="prod-card" [class.disabled]="p.stock <= 0" (click)="p.stock > 0 && agregarAlCarrito(p)">
                  <div class="prod-stock-tag" [class.low]="p.stock <= 5" [class.out]="p.stock <= 0">
                    STOCK: {{ p.stock > 0 ? (p.stock < 10 ? '0' + p.stock : p.stock) : '00' }} UNITS
                  </div>
                  <div class="prod-card-body">
                    <div class="prod-card-top">
                      <h3 class="prod-card-name">{{ p.nombre }}</h3>
                      <span class="prod-card-price">S/ {{ p.precio.toFixed(2) }}</span>
                    </div>
                    <p class="prod-card-sku">SKU: PRD-{{ p.idProducto }} // {{ p.categoria | uppercase }}</p>
                    <button class="prod-add-btn" [disabled]="p.stock <= 0">
                      <span class="material-symbols-outlined">add_shopping_cart</span> ADD TO ORDER
                    </button>
                  </div>
                  <div class="prod-corner"></div>
                </div>
              } @empty {
                <p class="empty-prods">No se encontraron productos</p>
              }
            </div>

            <!-- Customer Info -->
            <div class="customer-bar">
              <div class="customer-search">
                <label>CUSTOMER SEARCH / REGISTRY</label>
                <div class="customer-input-wrap">
                  <span class="material-symbols-outlined">person_search</span>
                  <select [(ngModel)]="clienteSeleccionado" class="customer-select">
                    <option [ngValue]="0" disabled>SELECCIONE CLIENTE...</option>
                    @for (c of clientes(); track c.idCliente) {
                      <option [ngValue]="c.idCliente">{{ c.nombre }} — {{ c.dni }}</option>
                    }
                  </select>
                </div>
              </div>
            </div>
          </section>

          <!-- Right: Cart -->
          <section class="pos-cart">
            <div class="cart-header">
              <h2 class="cart-title">
                <span class="material-symbols-outlined">shopping_basket</span>
                CART_SUMMARY
              </h2>
              <span class="cart-id">{{ carrito().length }} items</span>
            </div>

            <div class="cart-items">
              @for (item of carrito(); track item.idProducto) {
                <div class="cart-item">
                  <div class="cart-item-info">
                    <span class="cart-item-name">{{ item.nombre }}</span>
                    <span class="cart-item-price">S/ {{ item.precio.toFixed(2) }}</span>
                  </div>
                  <div class="cart-item-right">
                    <div class="qty-controls">
                      <button class="qty-btn" (click)="cambiarCantidad(item, -1)">
                        <span class="material-symbols-outlined">remove</span>
                      </button>
                      <span class="qty-val">{{ item.cantidad }}</span>
                      <button class="qty-btn" (click)="cambiarCantidad(item, 1)">
                        <span class="material-symbols-outlined">add</span>
                      </button>
                    </div>
                    <span class="cart-item-subtotal">S/ {{ item.subtotal.toFixed(2) }}</span>
                    <button class="del-btn" (click)="quitarDelCarrito(item.idProducto)">
                      <span class="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </div>
              } @empty {
                <p class="empty-cart">El carrito está vacío</p>
              }
            </div>

            <div class="cart-totals">
              <div class="total-row"><span>Subtotal</span><span class="mono">S/ {{ totalCarrito().toFixed(2) }}</span></div>
              <div class="total-row"><span>IGV (18%)</span><span class="mono">S/ {{ (totalCarrito() * 0.18).toFixed(2) }}</span></div>
              <div class="total-row main">
                <span>TOTAL AMOUNT</span>
                <span class="total-big">S/ {{ (totalCarrito() * 1.18).toFixed(2) }}</span>
              </div>
            </div>

            <div class="cart-actions">
              <button class="btn-process" [disabled]="carrito().length === 0 || clienteSeleccionado === 0" (click)="confirmarVenta()">
                <span class="material-symbols-outlined">receipt_long</span>
                PROCESS SALE
                <div class="btn-shine"></div>
              </button>
            </div>

            <div class="cart-branding">
              <div class="brand-line"></div>
              <span>FORGE & METRIC SYSTEM V.4.1</span>
              <div class="brand-line"></div>
            </div>
          </section>
        </div>
      }

      @if (vista() === 'historial') {
        <div class="table-panel">
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>FECHA</th><th>CLIENTE</th><th>VENDEDOR</th><th>TOTAL</th><th>DETALLES</th></tr></thead>
              <tbody>
                @for (v of ventas(); track v.idVenta) {
                  <tr>
                    <td><span class="id-tag">TXN-{{ v.idVenta }}</span></td>
                    <td class="mono">{{ v.fecha }}</td>
                    <td>{{ getClienteNombre(v.idCliente) }}</td>
                    <td class="text-dim">{{ getUsuarioNombre(v.idUsuario) }}</td>
                    <td class="total-cell">S/ {{ v.total.toFixed(2) }}</td>
                    <td><button class="detail-btn" (click)="verDetalle(v.idVenta)"><span class="material-symbols-outlined">visibility</span></button></td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="empty-td">Sin ventas registradas</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        @if (detalleVentaId()) {
          <div class="detail-panel">
            <div class="detail-head"><h3>DETALLE TXN-{{ detalleVentaId() }}</h3><button class="modal-close" (click)="detalleVentaId.set(0)">×</button></div>
            <table>
              <thead><tr><th>PRODUCTO</th><th>CANTIDAD</th><th>SUBTOTAL</th></tr></thead>
              <tbody>
                @for (d of detallesVenta(); track d.idDetalle) {
                  <tr><td>{{ getProductoNombre(d.idProducto) }}</td><td class="mono">{{ d.cantidad }}</td><td class="total-cell">S/ {{ d.subtotal.toFixed(2) }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>

    @if (ventaExitosa()) {
      <div class="toast-success">
        <span class="material-symbols-outlined">check_circle</span>
        TRANSACCIÓN PROCESADA EXITOSAMENTE
      </div>
    }
  `,
  styles: [`
    .page { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    .page-header { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:1.5rem; flex-wrap:wrap; gap:1rem; }
    .header-left-block { display:flex; gap:1rem; align-items:stretch; }
    .header-accent { width:3px; background:#ff6b00; }
    .page-title { font-family:'Space Grotesk'; font-size:1.5rem; font-weight:800; color:#e2e2e6; margin:0; text-transform:uppercase; letter-spacing:-0.02em; }
    .page-desc { font-size:0.6rem; color:rgba(226,226,230,0.35); letter-spacing:0.15em; text-transform:uppercase; margin-top:0.2rem; }
    .header-tabs { display:flex; gap:0.35rem; }
    .tab { display:flex; align-items:center; gap:0.4rem; padding:0.6rem 1rem; background:transparent; border:1px solid rgba(90,65,54,0.15); color:rgba(226,226,230,0.4); font-family:'Space Grotesk'; font-size:0.6rem; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; }
    .tab:hover { color:rgba(226,226,230,0.7); }
    .tab.active { background:#ff6b00; color:#572000; border-color:transparent; }
    .tab .material-symbols-outlined { font-size:1rem; }

    /* POS Layout */
    .pos-layout { display:grid; grid-template-columns:1fr 380px; gap:0; align-items:start; }
    @media(max-width:960px) { .pos-layout { grid-template-columns:1fr; } }

    /* Products */
    .pos-products { }
    .cat-filters { display:flex; gap:0.35rem; margin-bottom:1rem; flex-wrap:wrap; }
    .cat-btn { padding:0.4rem 0.75rem; background:#1a1c1f; border:1px solid rgba(90,65,54,0.1); font-family:'Space Grotesk'; font-size:0.55rem; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:rgba(226,226,230,0.35); cursor:pointer; transition:all 0.15s; }
    .cat-btn:hover { color:rgba(226,226,230,0.6); background:#282a2d; }
    .cat-btn.active { background:#282a2d; color:#ffb693; border-color:rgba(255,182,147,0.2); }
    .prod-search { display:flex; align-items:center; gap:0.5rem; background:#1e2023; border:1px solid rgba(90,65,54,0.1); padding:0.6rem 1rem; margin-bottom:1rem; }
    .prod-search .material-symbols-outlined { color:rgba(226,226,230,0.3); font-size:1.1rem; }
    .prod-search input { flex:1; background:transparent; border:none; outline:none; font-family:'Space Grotesk'; font-size:0.65rem; letter-spacing:0.15em; text-transform:uppercase; color:#e2e2e6; }
    .prod-search input::placeholder { color:rgba(226,226,230,0.2); }

    .prod-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:1rem; margin-bottom:1rem; }
    .prod-card { background:#1a1c1f; border:1px solid rgba(90,65,54,0.1); position:relative; cursor:pointer; transition:all 0.2s; display:flex; flex-direction:column; }
    .prod-card:hover { border-color:rgba(255,182,147,0.2); }
    .prod-card.disabled { opacity:0.4; pointer-events:none; }
    .prod-stock-tag { position:absolute; top:0; right:0; padding:0.25rem 0.5rem; background:rgba(12,14,17,0.85); backdrop-filter:blur(4px); font-size:0.5rem; font-weight:700; color:#ffb693; letter-spacing:0.05em; text-transform:uppercase; border:1px solid rgba(255,182,147,0.15); z-index:2; }
    .prod-stock-tag.low { color:#ffb4ab; border-color:rgba(255,180,171,0.2); }
    .prod-stock-tag.out { color:rgba(226,226,230,0.3); }
    .prod-card-body { padding:1rem; flex:1; display:flex; flex-direction:column; }
    .prod-card-top { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.35rem; }
    .prod-card-name { font-family:'Space Grotesk'; font-size:0.8rem; font-weight:700; text-transform:uppercase; color:#e2e2e6; letter-spacing:-0.01em; margin:0; }
    .prod-card-price { font-family:'Space Grotesk'; font-size:0.75rem; font-weight:700; color:#ffb693; white-space:nowrap; }
    .prod-card-sku { font-size:0.5rem; color:rgba(226,226,230,0.3); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:0.75rem; }
    .prod-add-btn { margin-top:auto; width:100%; padding:0.5rem; background:transparent; border:1px solid rgba(255,107,0,0.3); color:#ff6b00; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:900; letter-spacing:0.15em; text-transform:uppercase; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:0.4rem; transition:all 0.2s; }
    .prod-add-btn:hover { background:rgba(255,107,0,0.08); }
    .prod-add-btn .material-symbols-outlined { font-size:0.9rem; }
    .prod-corner { position:absolute; top:0; left:0; width:8px; height:8px; border-top:2px solid rgba(255,182,147,0.3); border-left:2px solid rgba(255,182,147,0.3); }
    .empty-prods { grid-column:1/-1; text-align:center; color:rgba(226,226,230,0.3); padding:2rem; font-size:0.8rem; }

    .customer-bar { padding:1.25rem; background:#1a1c1f; border-top:4px solid #ff6b00; }
    .customer-search label { display:block; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#ffb693; margin-bottom:0.5rem; }
    .customer-input-wrap { display:flex; align-items:center; gap:0.5rem; background:#0c0e11; border-bottom:2px solid rgba(90,65,54,0.3); }
    .customer-input-wrap .material-symbols-outlined { padding-left:0.75rem; color:rgba(255,182,147,0.4); }
    .customer-select { flex:1; background:transparent; border:none; padding:0.75rem 0.5rem; color:#e2e2e6; font-family:'Space Grotesk'; font-size:0.75rem; letter-spacing:0.1em; outline:none; }
    .customer-select option { background:#1e2023; }

    /* Cart */
    .pos-cart { background:#0c0e11; border-left:1px solid rgba(90,65,54,0.15); display:flex; flex-direction:column; min-height:600px; position:sticky; top:0; }
    .cart-header { display:flex; justify-content:space-between; align-items:center; padding:1.25rem 1.5rem; }
    .cart-title { font-family:'Space Grotesk'; font-size:1rem; font-weight:800; color:#e2e2e6; display:flex; align-items:center; gap:0.5rem; letter-spacing:0.1em; text-transform:uppercase; margin:0; }
    .cart-title .material-symbols-outlined { color:#ffb693; }
    .cart-id { font-family:'Space Grotesk'; font-size:0.55rem; color:rgba(226,226,230,0.3); }

    .cart-items { flex:1; padding:0.75rem 1.5rem; overflow-y:auto; }
    .cart-item { display:flex; align-items:center; gap:0.75rem; padding:0.6rem 0; border-bottom:1px solid rgba(90,65,54,0.06); }
    .cart-item-info { flex:1; min-width:0; }
    .cart-item-name { display:block; font-size:0.7rem; font-weight:700; color:#e2e2e6; text-transform:uppercase; letter-spacing:-0.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .cart-item-price { font-size:0.55rem; color:rgba(226,226,230,0.3); font-family:'Space Grotesk'; }
    .cart-item-right { display:flex; align-items:center; gap:0.5rem; }
    .qty-controls { display:flex; align-items:center; gap:0.25rem; }
    .qty-btn { width:22px; height:22px; background:#282a2d; border:none; color:#e2e2e6; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:background 0.15s; }
    .qty-btn:hover { background:rgba(255,182,147,0.15); color:#ffb693; }
    .qty-btn .material-symbols-outlined { font-size:0.75rem; }
    .qty-val { font-family:'Space Grotesk'; font-size:0.75rem; font-weight:700; min-width:18px; text-align:center; }
    .cart-item-subtotal { font-family:'Space Grotesk'; font-size:0.7rem; font-weight:700; min-width:60px; text-align:right; }
    .del-btn { background:transparent; border:none; color:rgba(255,180,171,0.4); cursor:pointer; padding:0.2rem; }
    .del-btn:hover { color:#ffb4ab; }
    .del-btn .material-symbols-outlined { font-size:0.9rem; }
    .empty-cart { text-align:center; color:rgba(226,226,230,0.2); font-size:0.8rem; padding:2rem 0; }

    .cart-totals { padding:1.25rem 1.5rem; border-top:1px solid rgba(90,65,54,0.1); }
    .total-row { display:flex; justify-content:space-between; font-size:0.6rem; font-family:'Space Grotesk'; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.4); padding:0.25rem 0; }
    .total-row.main { border-top:1px solid rgba(255,182,147,0.15); padding-top:0.75rem; margin-top:0.5rem; color:#ffb693; font-size:0.7rem; font-weight:700; }
    .total-big { font-size:1.1rem; font-weight:900; color:#ffb693; }
    .mono { font-family:'Space Grotesk'; }

    .cart-actions { padding:0 1.5rem 1rem; }
    .btn-process { width:100%; padding:1rem; background:#ff6b00; border:none; color:#572000; font-family:'Space Grotesk'; font-size:0.8rem; font-weight:900; letter-spacing:0.2em; text-transform:uppercase; display:flex; align-items:center; justify-content:center; gap:0.65rem; cursor:pointer; position:relative; overflow:hidden; transition:all 0.2s; }
    .btn-process:hover:not(:disabled) { filter:brightness(1.1); }
    .btn-process:active:not(:disabled) { transform:scale(0.97); }
    .btn-process:disabled { opacity:0.4; cursor:not-allowed; }
    .btn-process .material-symbols-outlined { font-size:1.1rem; }
    .btn-shine { position:absolute; inset:0; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent); transform:translateX(-100%); transition:transform 0.7s; }
    .btn-process:hover .btn-shine { transform:translateX(100%); }

    .cart-branding { display:flex; align-items:center; gap:0.75rem; padding:1.5rem; opacity:0.2; }
    .brand-line { flex:1; height:1px; background:rgba(90,65,54,0.3); }
    .cart-branding span { font-family:monospace; font-size:0.45rem; letter-spacing:0.15em; text-transform:uppercase; white-space:nowrap; }

    /* Historial */
    .table-panel { background:#0c0e11; border:1px solid rgba(90,65,54,0.1); overflow:hidden; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; }
    thead tr { background:#1a1c1f; }
    thead th { padding:0.85rem 1.25rem; text-align:left; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:500; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.35); border-bottom:1px solid rgba(90,65,54,0.08); }
    tbody tr { transition:background 0.15s; border-bottom:1px solid rgba(90,65,54,0.04); }
    tbody tr:hover { background:#1e2023; }
    tbody td { padding:0.85rem 1.25rem; font-size:0.8rem; color:rgba(226,226,230,0.7); }
    .id-tag { font-family:monospace; font-size:0.7rem; color:#ffb693; background:rgba(255,182,147,0.08); border:1px solid rgba(255,182,147,0.15); padding:0.15rem 0.4rem; }
    .text-dim { color:rgba(226,226,230,0.45); }
    .total-cell { font-family:'Space Grotesk'; font-weight:700; color:#00ff88; }
    .detail-btn { background:transparent; border:1px solid rgba(90,65,54,0.2); padding:0.35rem 0.5rem; color:rgba(226,226,230,0.5); cursor:pointer; }
    .detail-btn:hover { color:#ffb693; border-color:rgba(255,182,147,0.3); }
    .detail-btn .material-symbols-outlined { font-size:1rem; }
    .empty-td { text-align:center; color:rgba(226,226,230,0.3); padding:2.5rem !important; }

    .detail-panel { margin-top:1rem; background:#1a1c1f; border:1px solid rgba(90,65,54,0.1); overflow:hidden; }
    .detail-head { display:flex; justify-content:space-between; align-items:center; padding:1rem 1.25rem; border-bottom:1px solid rgba(90,65,54,0.1); }
    .detail-head h3 { font-family:'Space Grotesk'; font-size:0.85rem; font-weight:700; color:#e2e2e6; margin:0; }
    .modal-close { width:28px; height:28px; background:rgba(226,226,230,0.05); border:none; color:rgba(226,226,230,0.5); font-size:1.1rem; cursor:pointer; display:flex; align-items:center; justify-content:center; }

    .toast-success {
      position:fixed; bottom:2rem; right:2rem; z-index:200;
      display:flex; align-items:center; gap:0.65rem;
      background:rgba(0,255,136,0.08); border:1px solid rgba(0,255,136,0.2);
      backdrop-filter:blur(10px); color:#00ff88; padding:1rem 1.5rem;
      font-family:'Space Grotesk'; font-weight:700; font-size:0.7rem;
      letter-spacing:0.1em; text-transform:uppercase;
      animation:toastIn 0.3s ease, toastOut 0.3s ease 2.5s forwards;
    }
    @keyframes toastIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
    @keyframes toastOut { from { opacity:1; } to { opacity:0; transform:translateY(16px); } }
  `]
})
export class VentasComponent implements OnInit {
  vista = signal<'pos' | 'historial'>('pos');
  productosDisponibles = signal<Producto[]>([]);
  clientes = signal<Cliente[]>([]);
  carrito = signal<ItemCarrito[]>([]);
  totalCarrito = signal(0);
  ventas = signal<Venta[]>([]);
  categorias = signal<string[]>([]);
  detalleVentaId = signal(0);
  detallesVenta = signal<any[]>([]);
  ventaExitosa = signal(false);
  busquedaProducto = '';
  clienteSeleccionado = 0;
  filtroCat = '';
  private todosProductos: Producto[] = [];
  private clientesMap = new Map<number, string>();
  private usuariosMap = new Map<number, string>();
  private productosMap = new Map<number, string>();

  constructor(private ventaService: VentaService, private productoService: ProductoService, private clienteService: ClienteService, private authService: AuthService) {}

  ngOnInit(): void { this.cargarDatos(); }

  cargarDatos(): void {
    this.todosProductos = this.productoService.listarProductos();
    this.productosDisponibles.set(this.todosProductos);
    this.categorias.set(this.productoService.obtenerCategorias());
    const clientes = this.clienteService.listarClientes();
    this.clientes.set(clientes);
    clientes.forEach(c => this.clientesMap.set(c.idCliente, c.nombre));
    this.todosProductos.forEach(p => this.productosMap.set(p.idProducto, p.nombre));
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    usuarios.forEach((u: any) => this.usuariosMap.set(u.idUsuario, u.nombre));
    this.ventas.set(this.ventaService.listarVentas().reverse());
  }

  buscarProductos(): void {
    let result = this.todosProductos;
    if (this.busquedaProducto) { const q = this.busquedaProducto.toLowerCase(); result = result.filter(p => p.nombre.toLowerCase().includes(q)); }
    if (this.filtroCat) { result = result.filter(p => p.categoria === this.filtroCat); }
    this.productosDisponibles.set(result);
  }

  agregarAlCarrito(p: Producto): void {
    const items = [...this.carrito()];
    const existing = items.find(i => i.idProducto === p.idProducto);
    if (existing) { if (existing.cantidad < p.stock) { existing.cantidad++; existing.subtotal = existing.cantidad * existing.precio; } }
    else { items.push({ idProducto: p.idProducto, nombre: p.nombre, precio: p.precio, cantidad: 1, subtotal: p.precio }); }
    this.carrito.set(items); this.recalcularTotal();
  }

  cambiarCantidad(item: ItemCarrito, delta: number): void {
    const items = [...this.carrito()]; const found = items.find(i => i.idProducto === item.idProducto);
    if (found) { const prod = this.todosProductos.find(p => p.idProducto === item.idProducto); const newQty = found.cantidad + delta;
      if (newQty >= 1 && newQty <= (prod?.stock || 999)) { found.cantidad = newQty; found.subtotal = found.cantidad * found.precio; } }
    this.carrito.set(items); this.recalcularTotal();
  }

  quitarDelCarrito(id: number): void { this.carrito.set(this.carrito().filter(i => i.idProducto !== id)); this.recalcularTotal(); }
  private recalcularTotal(): void { this.totalCarrito.set(this.carrito().reduce((s, i) => s + i.subtotal, 0)); }

  confirmarVenta(): void {
    const userId = this.authService.user()?.idUsuario || 1;
    this.ventaService.registrarVenta(this.clienteSeleccionado, userId, this.carrito());
    this.carrito.set([]); this.totalCarrito.set(0); this.clienteSeleccionado = 0;
    this.ventaExitosa.set(true); setTimeout(() => this.ventaExitosa.set(false), 3000);
    this.cargarDatos();
  }

  verDetalle(id: number): void { this.detalleVentaId.set(id); this.detallesVenta.set(this.ventaService.obtenerDetallesPorVenta(id)); }
  getClienteNombre(id: number): string { return this.clientesMap.get(id) || 'N/A'; }
  getUsuarioNombre(id: number): string { return this.usuariosMap.get(id) || 'N/A'; }
  getProductoNombre(id: number): string { return this.productosMap.get(id) || 'N/A'; }
}
