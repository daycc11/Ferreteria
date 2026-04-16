import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { ProductoService } from '../../services/producto.service';
import { ProveedorService } from '../../services/proveedor.service';
import { Producto } from '../../models/producto.model';
import { Proveedor } from '../../models/proveedor.model';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, UpperCasePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <span class="header-tag">REGISTRY // DATABASE</span>
          <h1 class="page-title">Catálogo de Productos</h1>
          <p class="page-desc">FERRETERÍA MOLINA INVENTORY SEC-01</p>
        </div>
        <button class="btn-cta" (click)="abrirModal()">
          <span class="material-symbols-outlined">add</span>
          REGISTRAR PRODUCTO
        </button>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        <div class="filter-left">
          <span class="filter-label">Data Grid View</span>
          <div class="filter-tabs">
            <button class="filter-tab" [class.active]="!filtroCategoria" (click)="filtroCategoria='';filtrar()">TODOS</button>
            @for (cat of categorias(); track cat) {
              <button class="filter-tab" [class.active]="filtroCategoria===cat" (click)="filtroCategoria=cat;filtrar()">{{ cat | uppercase }}</button>
            }
          </div>
        </div>
        <div class="search-wrap">
          <span class="material-symbols-outlined">search</span>
          <input type="text" placeholder="BUSCAR PRODUCTO..." [(ngModel)]="busqueda" (input)="filtrar()" />
        </div>
      </div>

      <!-- Table -->
      <div class="table-panel">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PRODUCTO / SKU</th>
                <th>CATEGORÍA</th>
                <th>PRECIO</th>
                <th>STOCK</th>
                <th>PROVEEDOR</th>
                <th class="th-right">OPERACIONES</th>
              </tr>
            </thead>
            <tbody>
              @for (p of productosFiltrados(); track p.idProducto) {
                <tr class="row-hover">
                  <td>
                    <div class="prod-name">{{ p.nombre }}</div>
                    <div class="prod-sku">SKU: PRD-{{ p.idProducto }}</div>
                  </td>
                  <td><span class="cat-tag">{{ p.categoria }}</span></td>
                  <td class="mono">S/ {{ p.precio.toFixed(2) }}</td>
                  <td>
                    <span class="stock-tag" [class.ok]="p.stock > 5" [class.low]="p.stock <= 5 && p.stock > 0" [class.out]="p.stock === 0">
                      <span class="stock-dot"></span>
                      {{ p.stock }} UDS
                    </span>
                  </td>
                  <td class="text-dim">{{ getProveedorNombre(p.idProveedor) }}</td>
                  <td class="td-right">
                    <div class="row-actions">
                      <button class="act-btn" (click)="editar(p)"><span class="material-symbols-outlined">edit</span></button>
                      <button class="act-btn del" (click)="eliminar(p.idProducto)"><span class="material-symbols-outlined">delete_outline</span></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="empty-td">No se encontraron productos</td></tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <span class="table-count">Mostrando {{ productosFiltrados().length }} de {{ productos().length }} registros</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-accent"></div>
          <div class="modal-head">
            <h2>{{ editando() ? 'Editar' : 'Nuevo' }} Producto</h2>
            <button class="modal-close" (click)="cerrarModal()">×</button>
          </div>
          <form (ngSubmit)="guardar()" class="modal-body">
            <div class="fg">
              <label>NOMBRE DEL PRODUCTO</label>
              <input type="text" [(ngModel)]="form.nombre" name="nombre" required />
            </div>
            <div class="fg-row">
              <div class="fg">
                <label>CATEGORÍA</label>
                <input type="text" [(ngModel)]="form.categoria" name="categoria" required />
              </div>
              <div class="fg">
                <label>PRECIO (S/)</label>
                <input type="number" [(ngModel)]="form.precio" name="precio" required step="0.01" min="0" />
              </div>
            </div>
            <div class="fg-row">
              <div class="fg">
                <label>STOCK</label>
                <input type="number" [(ngModel)]="form.stock" name="stock" required min="0" />
              </div>
              <div class="fg">
                <label>PROVEEDOR</label>
                <select [(ngModel)]="form.idProveedor" name="idProveedor" required>
                  <option [ngValue]="0" disabled>Seleccione...</option>
                  @for (prov of proveedores(); track prov.idProveedor) {
                    <option [ngValue]="prov.idProveedor">{{ prov.razonSocial }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-ghost" (click)="cerrarModal()">CANCELAR</button>
              <button type="submit" class="btn-cta">
                <span class="material-symbols-outlined">{{ editando() ? 'sync' : 'add' }}</span>
                {{ editando() ? 'ACTUALIZAR' : 'REGISTRAR' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .page { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; }
    .header-tag { font-family: 'Space Grotesk', sans-serif; font-size: 0.6rem; letter-spacing: 0.3em; text-transform: uppercase; color: #ffb693; display: block; margin-bottom: 0.35rem; }
    .page-title { font-family: 'Space Grotesk', sans-serif; font-size: 2rem; font-weight: 800; color: #e2e2e6; margin: 0; text-transform: uppercase; }
    .page-desc { font-size: 0.65rem; color: rgba(226, 226, 230, 0.35); letter-spacing: 0.15em; text-transform: uppercase; margin-top: 0.2rem; }
    .btn-cta {
      display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem;
      background: #ff6b00; border: none; color: #572000; cursor: pointer;
      font-family: 'Space Grotesk', sans-serif; font-size: 0.7rem; font-weight: 800;
      letter-spacing: 0.15em; text-transform: uppercase;
      transition: all 0.2s;
    }
    .btn-cta:hover { filter: brightness(1.1); }
    .btn-cta:active { transform: scale(0.97); }
    .btn-cta .material-symbols-outlined { font-size: 1rem; }
    .btn-ghost {
      padding: 0.75rem 1.5rem; background: transparent;
      border: 1px solid rgba(90, 65, 54, 0.2); color: rgba(226, 226, 230, 0.5);
      font-family: 'Space Grotesk', sans-serif; font-size: 0.7rem; font-weight: 700;
      letter-spacing: 0.15em; text-transform: uppercase; cursor: pointer;
    }
    .btn-ghost:hover { background: rgba(226, 226, 230, 0.03); }

    /* Filters */
    .filter-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.85rem 1rem; margin-bottom: 1rem;
      background: #1e2023; border: 1px solid rgba(90, 65, 54, 0.1);
    }
    .filter-left { display: flex; align-items: center; gap: 1.5rem; }
    .filter-label { font-size: 0.55rem; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(226, 226, 230, 0.35); }
    .filter-tabs { display: flex; gap: 0.35rem; }
    .filter-tab {
      padding: 0.35rem 0.65rem; background: transparent; border: none;
      font-family: 'Space Grotesk', sans-serif; font-size: 0.55rem; font-weight: 700;
      letter-spacing: 0.1em; color: rgba(226, 226, 230, 0.3);
      cursor: pointer; transition: all 0.15s;
    }
    .filter-tab:hover { color: rgba(226, 226, 230, 0.6); }
    .filter-tab.active {
      background: #333538; color: #ffb693;
      border: 1px solid rgba(255, 182, 147, 0.2);
    }
    .search-wrap {
      display: flex; align-items: center; gap: 0.5rem;
    }
    .search-wrap .material-symbols-outlined { font-size: 1rem; color: rgba(226, 226, 230, 0.3); }
    .search-wrap input {
      background: transparent; border: none; outline: none;
      font-family: 'Space Grotesk', sans-serif; font-size: 0.65rem;
      letter-spacing: 0.15em; text-transform: uppercase;
      color: #e2e2e6; width: 180px;
    }
    .search-wrap input::placeholder { color: rgba(226, 226, 230, 0.2); }

    /* Table */
    .table-panel { background: #0c0e11; border: 1px solid rgba(90, 65, 54, 0.1); overflow: hidden; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #1a1c1f; }
    thead th {
      padding: 0.85rem 1.25rem; text-align: left;
      font-family: 'Space Grotesk', sans-serif; font-size: 0.55rem;
      font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase;
      color: rgba(226, 226, 230, 0.35); border-bottom: 1px solid rgba(90, 65, 54, 0.08);
    }
    .th-right { text-align: right; }
    tbody tr { transition: background 0.15s; cursor: pointer; border-bottom: 1px solid rgba(90, 65, 54, 0.04); }
    tbody tr:hover { background: #1e2023; }
    tbody tr:nth-child(even) { background: #111316; }
    tbody tr:nth-child(even):hover { background: #1e2023; }
    tbody td { padding: 0.85rem 1.25rem; font-size: 0.8rem; color: rgba(226, 226, 230, 0.7); }
    .prod-name { font-weight: 600; color: #e2e2e6; }
    .prod-sku { font-size: 0.55rem; color: rgba(226, 226, 230, 0.3); font-family: monospace; margin-top: 2px; }
    .cat-tag {
      font-size: 0.55rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.1em; color: #ffb693;
      background: rgba(255, 182, 147, 0.08);
      border: 1px solid rgba(255, 182, 147, 0.15);
      padding: 0.2rem 0.5rem;
    }
    .mono { font-family: monospace; font-size: 0.8rem; }
    .stock-tag {
      display: inline-flex; align-items: center; gap: 0.35rem;
      font-size: 0.55rem; font-weight: 700; letter-spacing: 0.15em;
      text-transform: uppercase; padding: 0.2rem 0.5rem;
    }
    .stock-dot { width: 5px; height: 5px; border-radius: 50%; }
    .stock-tag.ok { color: #ffb693; background: rgba(255, 182, 147, 0.08); border: 1px solid rgba(255, 182, 147, 0.15); }
    .stock-tag.ok .stock-dot { background: #ffb693; }
    .stock-tag.low { color: #ffb4ab; background: rgba(255, 180, 171, 0.08); border: 1px solid rgba(255, 180, 171, 0.15); }
    .stock-tag.low .stock-dot { background: #ffb4ab; }
    .stock-tag.out { color: rgba(226, 226, 230, 0.35); background: #333538; border: 1px solid rgba(90, 65, 54, 0.1); }
    .stock-tag.out .stock-dot { background: rgba(226, 226, 230, 0.3); }
    .text-dim { color: rgba(226, 226, 230, 0.45); font-size: 0.8rem; }
    .td-right { text-align: right; }
    .row-actions { display: flex; justify-content: flex-end; gap: 0.35rem; opacity: 0.15; transition: opacity 0.2s; }
    tr:hover .row-actions { opacity: 1; }
    .act-btn {
      padding: 0.4rem; background: transparent; border: none;
      color: rgba(226, 226, 230, 0.6); cursor: pointer; transition: color 0.2s;
    }
    .act-btn:hover { color: #ffb693; }
    .act-btn.del:hover { color: #ffb4ab; }
    .act-btn .material-symbols-outlined { font-size: 1.1rem; }
    .table-footer {
      padding: 0.85rem 1.25rem; background: #1e2023;
      border-top: 1px solid rgba(90, 65, 54, 0.08);
    }
    .table-count { font-size: 0.55rem; color: rgba(226, 226, 230, 0.3); letter-spacing: 0.15em; text-transform: uppercase; }
    .empty-td { text-align: center; color: rgba(226, 226, 230, 0.3); padding: 2.5rem !important; }

    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.65);
      backdrop-filter: blur(4px); display: flex;
      align-items: center; justify-content: center;
      z-index: 100; padding: 1rem; animation: fadeIn 0.15s ease;
    }
    .modal-box {
      background: #1e2023; border: 1px solid rgba(90, 65, 54, 0.15);
      width: 100%; max-width: 520px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.5);
      animation: slideUp 0.25s ease;
    }
    @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
    .modal-accent { height: 3px; background: linear-gradient(90deg, #ff6b00, transparent); }
    .modal-head {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1.25rem 1.5rem; border-bottom: 1px solid rgba(90, 65, 54, 0.1);
    }
    .modal-head h2 {
      font-family: 'Space Grotesk', sans-serif; font-size: 1rem; font-weight: 800;
      color: #e2e2e6; margin: 0; text-transform: uppercase; letter-spacing: 0.05em;
    }
    .modal-close {
      width: 28px; height: 28px; background: rgba(226, 226, 230, 0.05);
      border: none; color: rgba(226, 226, 230, 0.5); font-size: 1.1rem;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .modal-body { padding: 1.5rem; }
    .fg-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .fg { margin-bottom: 1rem; }
    .fg label {
      display: block; font-family: 'Space Grotesk', sans-serif;
      font-size: 0.55rem; font-weight: 700; letter-spacing: 0.2em;
      text-transform: uppercase; color: rgba(226, 226, 230, 0.4);
      margin-bottom: 0.4rem;
    }
    .fg input, .fg select {
      width: 100%; background: #0c0e11;
      border: none; border-bottom: 2px solid rgba(90, 65, 54, 0.3);
      padding: 0.75rem; color: #e2e2e6;
      font-family: 'Space Grotesk', sans-serif; font-size: 0.8rem;
      outline: none; transition: border-color 0.2s; box-sizing: border-box;
    }
    .fg input:focus, .fg select:focus { border-bottom-color: #ff6b00; }
    .fg select option { background: #1e2023; }
    .modal-actions {
      display: flex; justify-content: flex-end; gap: 0.75rem;
      margin-top: 0.5rem; padding-top: 1rem;
      border-top: 1px solid rgba(90, 65, 54, 0.1);
    }

    /* Uppercase pipe workaround */
    .filter-tab { text-transform: uppercase; }
  `]
})
export class ProductosComponent implements OnInit {
  productos = signal<Producto[]>([]);
  productosFiltrados = signal<Producto[]>([]);
  proveedores = signal<Proveedor[]>([]);
  categorias = signal<string[]>([]);
  modalAbierto = signal(false);
  editando = signal(false);
  busqueda = '';
  filtroCategoria = '';
  form: any = { nombre: '', categoria: '', precio: 0, stock: 0, idProveedor: 0 };
  private editId = 0;
  private proveedoresMap = new Map<number, string>();

  constructor(private productoService: ProductoService, private proveedorService: ProveedorService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    const productos = this.productoService.listarProductos();
    const proveedores = this.proveedorService.listar();
    proveedores.forEach(p => this.proveedoresMap.set(p.idProveedor, p.razonSocial));
    this.productos.set(productos);
    this.proveedores.set(proveedores);
    this.categorias.set(this.productoService.obtenerCategorias());
    this.filtrar();
  }

  filtrar(): void {
    let result = this.productos();
    if (this.busqueda) { const q = this.busqueda.toLowerCase(); result = result.filter(p => p.nombre.toLowerCase().includes(q)); }
    if (this.filtroCategoria) { result = result.filter(p => p.categoria === this.filtroCategoria); }
    this.productosFiltrados.set(result);
  }

  getProveedorNombre(id: number): string { return this.proveedoresMap.get(id) || 'N/A'; }
  abrirModal(): void { this.editando.set(false); this.form = { nombre: '', categoria: '', precio: 0, stock: 0, idProveedor: 0 }; this.modalAbierto.set(true); }
  editar(p: Producto): void { this.editando.set(true); this.editId = p.idProducto; this.form = { nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: p.stock, idProveedor: p.idProveedor }; this.modalAbierto.set(true); }
  cerrarModal(): void { this.modalAbierto.set(false); }
  guardar(): void { if (this.editando()) { this.productoService.actualizar({ ...this.form, idProducto: this.editId }); } else { this.productoService.crear(this.form); } this.cerrarModal(); this.cargar(); }
  eliminar(id: number): void { if (confirm('¿Eliminar este producto?')) { this.productoService.eliminar(id); this.cargar(); } }
}
