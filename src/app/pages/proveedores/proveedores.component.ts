import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProveedorService } from '../../services/proveedor.service';
import { Proveedor } from '../../models/proveedor.model';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Proveedores</h1>
          <p>Administra los proveedores de la ferretería</p>
        </div>
        <button class="btn-primary" (click)="abrirModal()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nuevo Proveedor
        </button>
      </div>

      <div class="cards-grid">
        @for (p of proveedores(); track p.idProveedor) {
          <div class="prov-card">
            <div class="prov-card-header">
              <div class="prov-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
              </div>
              <div class="prov-actions">
                <button class="btn-icon btn-edit" (click)="editar(p)" title="Editar">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="btn-icon btn-delete" (click)="eliminar(p.idProveedor)" title="Eliminar">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
            <h3 class="prov-name">{{ p.razonSocial }}</h3>
            <div class="prov-info">
              <div class="prov-info-item">
                <span class="label">RUC</span>
                <span class="value">{{ p.ruc }}</span>
              </div>
              <div class="prov-info-item">
                <span class="label">Teléfono</span>
                <span class="value">{{ p.telefono }}</span>
              </div>
            </div>
          </div>
        } @empty {
          <div class="empty-state-card">
            <p>No hay proveedores registrados</p>
          </div>
        }
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editandoFlag() ? 'Editar' : 'Nuevo' }} Proveedor</h2>
            <button class="btn-close" (click)="cerrarModal()">×</button>
          </div>
          <form (ngSubmit)="guardar()" class="modal-form">
            <div class="form-group">
              <label>Razón Social</label>
              <input type="text" [(ngModel)]="form.razonSocial" name="razonSocial" required placeholder="Nombre de la empresa" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>RUC</label>
                <input type="text" [(ngModel)]="form.ruc" name="ruc" required placeholder="20XXXXXXXXX" maxlength="11" />
              </div>
              <div class="form-group">
                <label>Teléfono</label>
                <input type="text" [(ngModel)]="form.telefono" name="telefono" required placeholder="01-XXXXXXX" />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-secondary" (click)="cerrarModal()">Cancelar</button>
              <button type="submit" class="btn-primary">{{ editandoFlag() ? 'Actualizar' : 'Crear' }}</button>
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
    .btn-primary { display: flex; align-items: center; gap: 0.5rem; padding: 0.7rem 1.25rem; border: none; border-radius: 12px; background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; font-weight: 700; font-size: 0.85rem; cursor: pointer; transition: all 0.2s ease; font-family: inherit; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(245, 158, 11, 0.3); }
    .btn-secondary { padding: 0.7rem 1.25rem; border: 1px solid rgba(248, 250, 252, 0.1); border-radius: 12px; background: transparent; color: #94a3b8; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.2s ease; font-family: inherit; }
    .btn-secondary:hover { background: rgba(248, 250, 252, 0.05); }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem; }
    .prov-card {
      background: rgba(30, 41, 59, 0.6); backdrop-filter: blur(10px);
      border: 1px solid rgba(248, 250, 252, 0.06); border-radius: 16px;
      padding: 1.5rem; transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .prov-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.3); }
    .prov-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .prov-avatar {
      width: 44px; height: 44px; border-radius: 12px;
      background: rgba(59, 130, 246, 0.15); color: #3b82f6;
      display: flex; align-items: center; justify-content: center;
    }
    .prov-actions { display: flex; gap: 0.4rem; }
    .btn-icon { width: 30px; height: 30px; border-radius: 8px; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s ease; }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
    .btn-edit:hover { background: rgba(59, 130, 246, 0.2); }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
    .btn-delete:hover { background: rgba(239, 68, 68, 0.2); }
    .prov-name { font-size: 1rem; font-weight: 700; color: #f8fafc; margin: 0 0 1rem; }
    .prov-info { display: flex; flex-direction: column; gap: 0.5rem; }
    .prov-info-item { display: flex; justify-content: space-between; }
    .prov-info-item .label { font-size: 0.8rem; color: #64748b; }
    .prov-info-item .value { font-size: 0.8rem; color: #cbd5e1; font-weight: 500; }
    .empty-state-card { grid-column: 1 / -1; text-align: center; color: #64748b; padding: 3rem; background: rgba(30, 41, 59, 0.6); border-radius: 16px; border: 1px solid rgba(248, 250, 252, 0.06); }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; animation: fadeIn 0.2s ease; padding: 1rem; }
    .modal-content { background: #1e293b; border: 1px solid rgba(248, 250, 252, 0.08); border-radius: 20px; width: 100%; max-width: 480px; box-shadow: 0 25px 60px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid rgba(248, 250, 252, 0.06); }
    .modal-header h2 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; margin: 0; }
    .btn-close { width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(248, 250, 252, 0.05); color: #94a3b8; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .btn-close:hover { background: rgba(248, 250, 252, 0.1); }
    .modal-form { padding: 1.5rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.4rem; }
    .form-group input { width: 100%; background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(248, 250, 252, 0.08); border-radius: 10px; padding: 0.7rem 0.85rem; color: #f8fafc; font-size: 0.85rem; font-family: inherit; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
    .form-group input:focus { border-color: #f59e0b; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid rgba(248, 250, 252, 0.06); }
  `]
})
export class ProveedoresComponent implements OnInit {
  proveedores = signal<Proveedor[]>([]);
  modalAbierto = signal(false);
  editandoFlag = signal(false);
  form: any = { razonSocial: '', ruc: '', telefono: '' };
  private editId = 0;

  constructor(private proveedorService: ProveedorService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void { this.proveedores.set(this.proveedorService.listar()); }

  abrirModal(): void {
    this.editandoFlag.set(false);
    this.form = { razonSocial: '', ruc: '', telefono: '' };
    this.modalAbierto.set(true);
  }

  editar(p: Proveedor): void {
    this.editandoFlag.set(true);
    this.editId = p.idProveedor;
    this.form = { razonSocial: p.razonSocial, ruc: p.ruc, telefono: p.telefono };
    this.modalAbierto.set(true);
  }

  cerrarModal(): void { this.modalAbierto.set(false); }

  guardar(): void {
    if (this.editandoFlag()) {
      this.proveedorService.actualizar({ ...this.form, idProveedor: this.editId });
    } else {
      this.proveedorService.crear(this.form);
    }
    this.cerrarModal();
    this.cargar();
  }

  eliminar(id: number): void {
    if (confirm('¿Está seguro de eliminar este proveedor?')) {
      this.proveedorService.eliminar(id);
      this.cargar();
    }
  }
}
