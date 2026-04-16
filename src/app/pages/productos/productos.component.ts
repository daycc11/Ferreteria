import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { ProveedorService } from '../../services/proveedor.service';
import { Producto } from '../../models/producto.model';
import { Proveedor } from '../../models/proveedor.model';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Productos</h1>
          <p>Gestiona el catálogo de productos de la ferretería</p>
        </div>
        <button class="btn-primary" (click)="abrirModal()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nuevo Producto
        </button>
      </div>

      <!-- Filtros -->
      <div class="filters-bar">
        <div class="search-box">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Buscar producto..." [(ngModel)]="busqueda" (input)="filtrar()" />
        </div>
        <select class="select-filter" [(ngModel)]="filtroCategoria" (change)="filtrar()">
          <option value="">Todas las categorías</option>
          @for (cat of categorias(); track cat) {
            <option [value]="cat">{{ cat }}</option>
          }
        </select>
      </div>

      <!-- Tabla -->
      <div class="card">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Proveedor</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (p of productosFiltrados(); track p.idProducto) {
                <tr>
                  <td><span class="id-badge">#{{ p.idProducto }}</span></td>
                  <td class="text-white fw-500">{{ p.nombre }}</td>
                  <td><span class="cat-badge">{{ p.categoria }}</span></td>
                  <td>S/ {{ p.precio.toFixed(2) }}</td>
                  <td>
                    <span class="stock-badge" [class.low]="p.stock <= 5" [class.ok]="p.stock > 5">
                      {{ p.stock }}
                    </span>
                  </td>
                  <td>{{ getProveedorNombre(p.idProveedor) }}</td>
                  <td>
                    <div class="action-btns">
                      <button class="btn-icon btn-edit" (click)="editar(p)" title="Editar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button class="btn-icon btn-delete" (click)="eliminar(p.idProducto)" title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="empty-state">No se encontraron productos</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editando() ? 'Editar' : 'Nuevo' }} Producto</h2>
            <button class="btn-close" (click)="cerrarModal()">×</button>
          </div>
          <form (ngSubmit)="guardar()" class="modal-form">
            <div class="form-row">
              <div class="form-group">
                <label>Nombre</label>
                <input type="text" [(ngModel)]="form.nombre" name="nombre" required placeholder="Nombre del producto" />
              </div>
              <div class="form-group">
                <label>Categoría</label>
                <input type="text" [(ngModel)]="form.categoria" name="categoria" required placeholder="Ej: Herramientas" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Precio (S/)</label>
                <input type="number" [(ngModel)]="form.precio" name="precio" required step="0.01" min="0" />
              </div>
              <div class="form-group">
                <label>Stock</label>
                <input type="number" [(ngModel)]="form.stock" name="stock" required min="0" />
              </div>
            </div>
            <div class="form-group">
              <label>Proveedor</label>
              <select [(ngModel)]="form.idProveedor" name="idProveedor" required>
                <option [ngValue]="0" disabled>Seleccione un proveedor</option>
                @for (prov of proveedores(); track prov.idProveedor) {
                  <option [ngValue]="prov.idProveedor">{{ prov.razonSocial }}</option>
                }
              </select>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-secondary" (click)="cerrarModal()">Cancelar</button>
              <button type="submit" class="btn-primary">{{ editando() ? 'Actualizar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .page { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { font-size: 1.75rem; font-weight: 800; color: #f8fafc; margin: 0; }
    .page-header p { color: #64748b; margin-top: 0.25rem; font-size: 0.9rem; }
    .btn-primary {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.7rem 1.25rem; border: none; border-radius: 12px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #fff; font-weight: 700; font-size: 0.85rem; cursor: pointer;
      transition: all 0.2s ease; font-family: inherit;
    }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(245, 158, 11, 0.3); }
    .btn-secondary {
      padding: 0.7rem 1.25rem; border: 1px solid rgba(248, 250, 252, 0.1); border-radius: 12px;
      background: transparent; color: #94a3b8; font-weight: 600; font-size: 0.85rem;
      cursor: pointer; transition: all 0.2s ease; font-family: inherit;
    }
    .btn-secondary:hover { background: rgba(248, 250, 252, 0.05); color: #e2e8f0; }
    .filters-bar { display: flex; gap: 1rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .search-box {
      display: flex; align-items: center; gap: 0.65rem; flex: 1; min-width: 250px;
      background: rgba(30, 41, 59, 0.6); border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 12px; padding: 0 1rem;
    }
    .search-box svg { color: #64748b; flex-shrink: 0; }
    .search-box input {
      flex: 1; background: none; border: none; padding: 0.75rem 0;
      color: #f8fafc; font-size: 0.9rem; outline: none; font-family: inherit;
    }
    .search-box input::placeholder { color: #475569; }
    .select-filter {
      background: rgba(30, 41, 59, 0.6); border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 12px; padding: 0.75rem 1rem; color: #f8fafc; font-size: 0.85rem;
      font-family: inherit; outline: none; cursor: pointer; min-width: 180px;
    }
    .select-filter option { background: #1e293b; color: #f8fafc; }
    .card {
      background: rgba(30, 41, 59, 0.6); backdrop-filter: blur(10px);
      border: 1px solid rgba(248, 250, 252, 0.06); border-radius: 16px; overflow: hidden;
    }
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead th {
      text-align: left; padding: 1rem; color: #64748b; font-size: 0.75rem;
      font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;
      border-bottom: 1px solid rgba(248, 250, 252, 0.06);
    }
    tbody tr { transition: background 0.15s ease; }
    tbody tr:hover { background: rgba(248, 250, 252, 0.02); }
    tbody td {
      padding: 0.85rem 1rem; color: #cbd5e1; font-size: 0.85rem;
      border-bottom: 1px solid rgba(248, 250, 252, 0.03);
    }
    .text-white { color: #f8fafc; }
    .fw-500 { font-weight: 500; }
    .id-badge {
      background: rgba(99, 102, 241, 0.15); color: #818cf8;
      padding: 0.15rem 0.5rem; border-radius: 6px; font-weight: 600; font-size: 0.8rem;
    }
    .cat-badge {
      background: rgba(245, 158, 11, 0.1); color: #fbbf24;
      padding: 0.2rem 0.6rem; border-radius: 8px; font-size: 0.75rem; font-weight: 600;
    }
    .stock-badge {
      padding: 0.2rem 0.6rem; border-radius: 8px; font-size: 0.8rem; font-weight: 700;
    }
    .stock-badge.ok { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
    .stock-badge.low { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
    .action-btns { display: flex; gap: 0.5rem; }
    .btn-icon {
      width: 34px; height: 34px; border-radius: 8px; border: none;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.2s ease;
    }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
    .btn-edit:hover { background: rgba(59, 130, 246, 0.2); }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
    .btn-delete:hover { background: rgba(239, 68, 68, 0.2); }
    .empty-state { text-align: center; color: #64748b; padding: 2rem !important; }
    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; z-index: 100;
      animation: fadeIn 0.2s ease; padding: 1rem;
    }
    .modal-content {
      background: #1e293b; border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 20px; width: 100%; max-width: 520px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.5);
      animation: slideUp 0.3s ease;
    }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1.5rem; border-bottom: 1px solid rgba(248, 250, 252, 0.06);
    }
    .modal-header h2 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; margin: 0; }
    .btn-close {
      width: 32px; height: 32px; border-radius: 8px; border: none;
      background: rgba(248, 250, 252, 0.05); color: #94a3b8;
      font-size: 1.25rem; cursor: pointer; display: flex;
      align-items: center; justify-content: center; transition: all 0.2s;
    }
    .btn-close:hover { background: rgba(248, 250, 252, 0.1); color: #f8fafc; }
    .modal-form { padding: 1.5rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.4rem; }
    .form-group input, .form-group select {
      width: 100%; background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(248, 250, 252, 0.08); border-radius: 10px;
      padding: 0.7rem 0.85rem; color: #f8fafc; font-size: 0.85rem;
      font-family: inherit; outline: none; transition: border-color 0.2s;
      box-sizing: border-box;
    }
    .form-group input:focus, .form-group select:focus { border-color: #f59e0b; }
    .form-group select option { background: #1e293b; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid rgba(248, 250, 252, 0.06); }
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

  constructor(
    private productoService: ProductoService,
    private proveedorService: ProveedorService
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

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
    if (this.busqueda) {
      const q = this.busqueda.toLowerCase();
      result = result.filter(p => p.nombre.toLowerCase().includes(q));
    }
    if (this.filtroCategoria) {
      result = result.filter(p => p.categoria === this.filtroCategoria);
    }
    this.productosFiltrados.set(result);
  }

  getProveedorNombre(id: number): string {
    return this.proveedoresMap.get(id) || 'N/A';
  }

  abrirModal(): void {
    this.editando.set(false);
    this.form = { nombre: '', categoria: '', precio: 0, stock: 0, idProveedor: 0 };
    this.modalAbierto.set(true);
  }

  editar(p: Producto): void {
    this.editando.set(true);
    this.editId = p.idProducto;
    this.form = { nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: p.stock, idProveedor: p.idProveedor };
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  guardar(): void {
    if (this.editando()) {
      this.productoService.actualizar({ ...this.form, idProducto: this.editId });
    } else {
      this.productoService.crear(this.form);
    }
    this.cerrarModal();
    this.cargar();
  }

  eliminar(id: number): void {
    if (confirm('¿Está seguro de eliminar este producto?')) {
      this.productoService.eliminar(id);
      this.cargar();
    }
  }
}
