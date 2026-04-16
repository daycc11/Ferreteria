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
          <span class="header-tag">SUPPLY CHAIN // DATABASE</span>
          <h1 class="page-title">Proveedores</h1>
          <p class="page-desc">FERRETERÍA MOLINA SUPPLY NETWORK SEC-03</p>
        </div>
        <button class="btn-cta" (click)="abrirModal()">
          <span class="material-symbols-outlined">add</span> REGISTRAR PROVEEDOR
        </button>
      </div>

      <div class="table-panel">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>EMPRESA / ID</th>
                <th>RUC</th>
                <th>LÍNEA DE CONTACTO</th>
                <th class="th-right">OPERACIONES</th>
              </tr>
            </thead>
            <tbody>
              @for (p of proveedores(); track p.idProveedor; let i = $index) {
                <tr [class.alt]="i % 2 !== 0">
                  <td>
                    <div class="prov-cell">
                      <div class="prov-icon"><span class="material-symbols-outlined">local_shipping</span></div>
                      <div><div class="prov-name">{{ p.razonSocial }}</div><div class="prov-id">PID: {{ p.idProveedor }}00-S</div></div>
                    </div>
                  </td>
                  <td class="mono">{{ p.ruc }}</td>
                  <td class="text-dim">{{ p.telefono }}</td>
                  <td class="td-right">
                    <div class="row-actions">
                      <button class="act-btn" (click)="editar(p)"><span class="material-symbols-outlined">edit</span></button>
                      <button class="act-btn del" (click)="eliminar(p.idProveedor)"><span class="material-symbols-outlined">delete_outline</span></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty-td">No hay proveedores</td></tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer"><span class="table-count">{{ proveedores().length }} proveedores registrados</span></div>
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-accent"></div>
          <div class="modal-head"><h2>{{ editandoFlag() ? 'EDITAR' : 'NUEVO' }} PROVEEDOR</h2><button class="modal-close" (click)="cerrarModal()">×</button></div>
          <form (ngSubmit)="guardar()" class="modal-body">
            <div class="fg"><label>RAZÓN SOCIAL</label><input type="text" [(ngModel)]="form.razonSocial" name="razonSocial" required /></div>
            <div class="fg-row">
              <div class="fg"><label>RUC</label><input type="text" [(ngModel)]="form.ruc" name="ruc" required maxlength="11" /></div>
              <div class="fg"><label>TELÉFONO</label><input type="text" [(ngModel)]="form.telefono" name="telefono" required /></div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-ghost" (click)="cerrarModal()">CANCELAR</button>
              <button type="submit" class="btn-cta"><span class="material-symbols-outlined">{{ editandoFlag() ? 'sync' : 'add' }}</span>{{ editandoFlag() ? 'ACTUALIZAR' : 'REGISTRAR' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .page { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    .page-header { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:2rem; }
    .header-tag { font-family:'Space Grotesk'; font-size:0.6rem; letter-spacing:0.3em; text-transform:uppercase; color:#ffb693; display:block; margin-bottom:0.35rem; }
    .page-title { font-family:'Space Grotesk'; font-size:2rem; font-weight:800; color:#e2e2e6; margin:0; text-transform:uppercase; }
    .page-desc { font-size:0.65rem; color:rgba(226,226,230,0.35); letter-spacing:0.15em; text-transform:uppercase; margin-top:0.2rem; }
    .btn-cta { display:flex; align-items:center; gap:0.5rem; padding:0.75rem 1.5rem; background:#ff6b00; border:none; color:#572000; cursor:pointer; font-family:'Space Grotesk'; font-size:0.7rem; font-weight:800; letter-spacing:0.15em; text-transform:uppercase; }
    .btn-cta:hover { filter:brightness(1.1); }
    .btn-cta .material-symbols-outlined { font-size:1rem; }
    .btn-ghost { padding:0.75rem 1.5rem; background:transparent; border:1px solid rgba(90,65,54,0.2); color:rgba(226,226,230,0.5); font-family:'Space Grotesk'; font-size:0.7rem; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; cursor:pointer; }
    .table-panel { background:#0c0e11; border:1px solid rgba(90,65,54,0.1); overflow:hidden; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; }
    thead tr { background:#1a1c1f; }
    thead th { padding:0.85rem 1.25rem; text-align:left; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:500; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.35); border-bottom:1px solid rgba(90,65,54,0.08); }
    .th-right { text-align:right; }
    tbody tr { transition:background 0.15s; cursor:pointer; border-bottom:1px solid rgba(90,65,54,0.04); }
    tbody tr:hover { background:#1e2023; }
    tbody tr.alt { background:#111316; }
    tbody td { padding:0.85rem 1.25rem; font-size:0.8rem; color:rgba(226,226,230,0.7); }
    .prov-cell { display:flex; align-items:center; gap:0.75rem; }
    .prov-icon { width:40px; height:40px; background:rgba(5,158,255,0.1); border:1px solid rgba(5,158,255,0.2); display:flex; align-items:center; justify-content:center; }
    .prov-icon .material-symbols-outlined { font-size:1.1rem; color:#059eff; }
    .prov-name { font-weight:600; color:#e2e2e6; }
    .prov-id { font-size:0.55rem; color:rgba(226,226,230,0.3); letter-spacing:0.15em; }
    .mono { font-family:monospace; font-size:0.75rem; }
    .text-dim { color:rgba(226,226,230,0.45); }
    .td-right { text-align:right; }
    .row-actions { display:flex; justify-content:flex-end; gap:0.35rem; opacity:0.15; transition:opacity 0.2s; }
    tr:hover .row-actions { opacity:1; }
    .act-btn { padding:0.4rem; background:transparent; border:none; color:rgba(226,226,230,0.6); cursor:pointer; }
    .act-btn:hover { color:#ffb693; }
    .act-btn.del:hover { color:#ffb4ab; }
    .act-btn .material-symbols-outlined { font-size:1.1rem; }
    .table-footer { padding:0.85rem 1.25rem; background:#1e2023; border-top:1px solid rgba(90,65,54,0.08); }
    .table-count { font-size:0.55rem; color:rgba(226,226,230,0.3); letter-spacing:0.15em; text-transform:uppercase; }
    .empty-td { text-align:center; color:rgba(226,226,230,0.3); padding:2.5rem !important; }
    .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.65); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:100; padding:1rem; }
    .modal-box { background:#1e2023; border:1px solid rgba(90,65,54,0.15); width:100%; max-width:480px; box-shadow:0 25px 60px rgba(0,0,0,0.5); animation:slideUp 0.25s ease; }
    @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
    .modal-accent { height:3px; background:linear-gradient(90deg,#ff6b00,transparent); }
    .modal-head { display:flex; justify-content:space-between; align-items:center; padding:1.25rem 1.5rem; border-bottom:1px solid rgba(90,65,54,0.1); }
    .modal-head h2 { font-family:'Space Grotesk'; font-size:1rem; font-weight:800; color:#e2e2e6; margin:0; }
    .modal-close { width:28px; height:28px; background:rgba(226,226,230,0.05); border:none; color:rgba(226,226,230,0.5); font-size:1.1rem; cursor:pointer; display:flex; align-items:center; justify-content:center; }
    .modal-body { padding:1.5rem; }
    .fg-row { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    .fg { margin-bottom:1rem; }
    .fg label { display:block; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.4); margin-bottom:0.4rem; }
    .fg input { width:100%; background:#0c0e11; border:none; border-bottom:2px solid rgba(90,65,54,0.3); padding:0.75rem; color:#e2e2e6; font-family:'Space Grotesk'; font-size:0.8rem; outline:none; box-sizing:border-box; }
    .fg input:focus { border-bottom-color:#ff6b00; }
    .modal-actions { display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.5rem; padding-top:1rem; border-top:1px solid rgba(90,65,54,0.1); }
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
  abrirModal(): void { this.editandoFlag.set(false); this.form = { razonSocial: '', ruc: '', telefono: '' }; this.modalAbierto.set(true); }
  editar(p: Proveedor): void { this.editandoFlag.set(true); this.editId = p.idProveedor; this.form = { razonSocial: p.razonSocial, ruc: p.ruc, telefono: p.telefono }; this.modalAbierto.set(true); }
  cerrarModal(): void { this.modalAbierto.set(false); }
  guardar(): void { if (this.editandoFlag()) { this.proveedorService.actualizar({ ...this.form, idProveedor: this.editId }); } else { this.proveedorService.crear(this.form); } this.cerrarModal(); this.cargar(); }
  eliminar(id: number): void { if (confirm('¿Eliminar proveedor?')) { this.proveedorService.eliminar(id); this.cargar(); } }
}
