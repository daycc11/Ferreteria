import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <span class="header-tag">REGISTRY // DATABASE</span>
          <h1 class="page-title">Client Directory</h1>
          <p class="page-desc">FERRETERÍA MOLINA CENTRALIZED DATABASE SEC-02</p>
        </div>
        <button class="btn-cta" (click)="abrirModal()">
          <span class="material-symbols-outlined">person_add</span>
          REGISTER CLIENT
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-row">
        <div class="stat-card accent-primary">
          <div class="stat-label">TOTAL REGISTRY</div>
          <div class="stat-value">{{ clientes().length }}</div>
          <span class="material-symbols-outlined stat-bg">groups</span>
        </div>
        <div class="stat-card accent-tertiary">
          <div class="stat-label">ACTIVE ACCOUNTS</div>
          <div class="stat-value">{{ clientes().length }}</div>
          <span class="material-symbols-outlined stat-bg">verified</span>
        </div>
      </div>

      <!-- Filter bar -->
      <div class="filter-bar">
        <div class="filter-left">
          <span class="filter-label">DATA GRID VIEW</span>
          <button class="filter-tab active">ALL_ENTITIES</button>
        </div>
        <div class="search-wrap">
          <span class="material-symbols-outlined">filter_list</span>
          <input type="text" placeholder="SEARCH NAME OR DNI..." [(ngModel)]="busqueda" (input)="filtrar()" />
        </div>
      </div>

      <!-- Table -->
      <div class="table-panel">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>CLIENT PROFILE</th>
                <th>REGISTRY ID (DNI)</th>
                <th>LOCATION ADDRESS</th>
                <th>COMM. LINE</th>
                <th class="th-right">OPERATIONS</th>
              </tr>
            </thead>
            <tbody>
              @for (c of clientesFiltrados(); track c.idCliente; let i = $index) {
                <tr [class.alt]="i % 2 !== 0">
                  <td>
                    <div class="client-cell">
                      <div class="client-avatar" [class.active]="i < 3">{{ c.nombre.charAt(0) }}{{ c.nombre.split(' ')[1]?.charAt(0) || '' }}</div>
                      <div>
                        <div class="client-name">{{ c.nombre }}</div>
                        <div class="client-cid">CID: {{ c.idCliente }}0-X</div>
                      </div>
                    </div>
                  </td>
                  <td class="mono">{{ c.dni }}</td>
                  <td class="text-dim">{{ c.direccion }}</td>
                  <td class="text-dim">{{ c.telefono }}</td>
                  <td class="td-right">
                    <div class="row-actions">
                      <button class="act-btn" (click)="editar(c)"><span class="material-symbols-outlined">edit</span></button>
                      <button class="act-btn del" (click)="eliminar(c.idCliente)"><span class="material-symbols-outlined">delete_outline</span></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="empty-td">No se encontraron clientes</td></tr>
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <span class="table-count">Showing {{ clientesFiltrados().length }} of {{ clientes().length }} registry entries</span>
        </div>
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-accent"></div>
          <div class="modal-head"><h2>{{ editandoFlag() ? 'EDITAR' : 'REGISTRAR' }} CLIENTE</h2><button class="modal-close" (click)="cerrarModal()">×</button></div>
          <form (ngSubmit)="guardar()" class="modal-body">
            <div class="fg"><label>NOMBRE COMPLETO</label><input type="text" [(ngModel)]="form.nombre" name="nombre" required /></div>
            <div class="fg-row">
              <div class="fg"><label>DNI</label><input type="text" [(ngModel)]="form.dni" name="dni" required maxlength="8" /></div>
              <div class="fg"><label>TELÉFONO</label><input type="text" [(ngModel)]="form.telefono" name="telefono" required /></div>
            </div>
            <div class="fg"><label>DIRECCIÓN</label><input type="text" [(ngModel)]="form.direccion" name="direccion" required /></div>
            <div class="modal-actions">
              <button type="button" class="btn-ghost" (click)="cerrarModal()">CANCELAR</button>
              <button type="submit" class="btn-cta"><span class="material-symbols-outlined">{{ editandoFlag() ? 'sync' : 'person_add' }}</span>{{ editandoFlag() ? 'ACTUALIZAR' : 'REGISTRAR' }}</button>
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
    .header-tag { font-family: 'Space Grotesk'; font-size: 0.6rem; letter-spacing: 0.3em; text-transform: uppercase; color: #ffb693; display: block; margin-bottom: 0.35rem; }
    .page-title { font-family: 'Space Grotesk'; font-size: 2rem; font-weight: 800; color: #e2e2e6; margin: 0; text-transform: uppercase; }
    .page-desc { font-size: 0.65rem; color: rgba(226,226,230,0.35); letter-spacing: 0.15em; text-transform: uppercase; margin-top: 0.2rem; }
    .btn-cta { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem; background: #ff6b00; border: none; color: #572000; cursor: pointer; font-family: 'Space Grotesk'; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; transition: all 0.2s; }
    .btn-cta:hover { filter: brightness(1.1); }
    .btn-cta .material-symbols-outlined { font-size: 1rem; }
    .btn-ghost { padding: 0.75rem 1.5rem; background: transparent; border: 1px solid rgba(90,65,54,0.2); color: rgba(226,226,230,0.5); font-family: 'Space Grotesk'; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; cursor: pointer; }

    .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem; }
    .stat-card { background: #282a2d; padding: 1.25rem 1.5rem; position: relative; overflow: hidden; }
    .stat-card.accent-primary { border-left: 2px solid #ff6b00; }
    .stat-card.accent-tertiary { border-left: 2px solid #059eff; }
    .stat-label { font-family: 'Space Grotesk'; font-size: 0.55rem; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(226,226,230,0.35); margin-bottom: 0.25rem; }
    .stat-value { font-family: 'Space Grotesk'; font-size: 2.5rem; font-weight: 800; color: #e2e2e6; }
    .stat-bg { position: absolute; right: -0.5rem; bottom: -0.5rem; font-size: 5rem; color: rgba(226,226,230,0.03); transform: rotate(12deg); }

    .filter-bar { display: flex; justify-content: space-between; align-items: center; padding: 0.85rem 1rem; margin-bottom: 1rem; background: #1e2023; border: 1px solid rgba(90,65,54,0.1); }
    .filter-left { display: flex; align-items: center; gap: 1.5rem; }
    .filter-label { font-size: 0.55rem; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(226,226,230,0.35); }
    .filter-tab { padding: 0.35rem 0.65rem; background: #333538; border: 1px solid rgba(255,182,147,0.2); font-family: 'Space Grotesk'; font-size: 0.55rem; font-weight: 700; color: #ffb693; cursor: pointer; }
    .search-wrap { display: flex; align-items: center; gap: 0.5rem; }
    .search-wrap .material-symbols-outlined { font-size: 1rem; color: rgba(226,226,230,0.3); }
    .search-wrap input { background: transparent; border: none; outline: none; font-family: 'Space Grotesk'; font-size: 0.65rem; letter-spacing: 0.15em; text-transform: uppercase; color: #e2e2e6; width: 200px; }
    .search-wrap input::placeholder { color: rgba(226,226,230,0.2); }

    .table-panel { background: #0c0e11; border: 1px solid rgba(90,65,54,0.1); overflow: hidden; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #1a1c1f; }
    thead th { padding: 0.85rem 1.25rem; text-align: left; font-family: 'Space Grotesk'; font-size: 0.55rem; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(226,226,230,0.35); border-bottom: 1px solid rgba(90,65,54,0.08); }
    .th-right { text-align: right; }
    tbody tr { transition: background 0.15s; cursor: pointer; border-bottom: 1px solid rgba(90,65,54,0.04); }
    tbody tr:hover { background: #1e2023; }
    tbody tr.alt { background: #111316; }
    tbody td { padding: 0.85rem 1.25rem; font-size: 0.8rem; color: rgba(226,226,230,0.7); }

    .client-cell { display: flex; align-items: center; gap: 0.75rem; }
    .client-avatar { width: 40px; height: 40px; background: #282a2d; border: 1px solid rgba(90,65,54,0.2); display: flex; align-items: center; justify-content: center; font-family: 'Space Grotesk'; font-size: 0.7rem; font-weight: 700; color: rgba(226,226,230,0.45); }
    .client-avatar.active { color: #ffb693; position: relative; }
    .client-avatar.active::after { content: ''; position: absolute; top: -3px; right: -3px; width: 6px; height: 6px; background: #ffb693; border-radius: 50%; }
    .client-name { font-weight: 600; color: #e2e2e6; }
    .client-cid { font-size: 0.55rem; color: rgba(226,226,230,0.3); letter-spacing: 0.15em; }
    .mono { font-family: monospace; font-size: 0.75rem; }
    .text-dim { color: rgba(226,226,230,0.45); }
    .td-right { text-align: right; }
    .row-actions { display: flex; justify-content: flex-end; gap: 0.35rem; opacity: 0.15; transition: opacity 0.2s; }
    tr:hover .row-actions { opacity: 1; }
    .act-btn { padding: 0.4rem; background: transparent; border: none; color: rgba(226,226,230,0.6); cursor: pointer; }
    .act-btn:hover { color: #ffb693; }
    .act-btn.del:hover { color: #ffb4ab; }
    .act-btn .material-symbols-outlined { font-size: 1.1rem; }
    .table-footer { padding: 0.85rem 1.25rem; background: #1e2023; border-top: 1px solid rgba(90,65,54,0.08); }
    .table-count { font-size: 0.55rem; color: rgba(226,226,230,0.3); letter-spacing: 0.15em; text-transform: uppercase; }
    .empty-td { text-align: center; color: rgba(226,226,230,0.3); padding: 2.5rem !important; }

    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 1rem; }
    .modal-box { background: #1e2023; border: 1px solid rgba(90,65,54,0.15); width: 100%; max-width: 500px; box-shadow: 0 25px 60px rgba(0,0,0,0.5); animation: slideUp 0.25s ease; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
    .modal-accent { height: 3px; background: linear-gradient(90deg, #ff6b00, transparent); }
    .modal-head { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid rgba(90,65,54,0.1); }
    .modal-head h2 { font-family: 'Space Grotesk'; font-size: 1rem; font-weight: 800; color: #e2e2e6; margin: 0; }
    .modal-close { width: 28px; height: 28px; background: rgba(226,226,230,0.05); border: none; color: rgba(226,226,230,0.5); font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .modal-body { padding: 1.5rem; }
    .fg-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .fg { margin-bottom: 1rem; }
    .fg label { display: block; font-family: 'Space Grotesk'; font-size: 0.55rem; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(226,226,230,0.4); margin-bottom: 0.4rem; }
    .fg input { width: 100%; background: #0c0e11; border: none; border-bottom: 2px solid rgba(90,65,54,0.3); padding: 0.75rem; color: #e2e2e6; font-family: 'Space Grotesk'; font-size: 0.8rem; outline: none; box-sizing: border-box; }
    .fg input:focus { border-bottom-color: #ff6b00; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid rgba(90,65,54,0.1); }
  `]
})
export class ClientesComponent implements OnInit {
  clientes = signal<Cliente[]>([]);
  clientesFiltrados = signal<Cliente[]>([]);
  modalAbierto = signal(false);
  editandoFlag = signal(false);
  busqueda = '';
  form: any = { nombre: '', dni: '', direccion: '', telefono: '' };
  private editId = 0;

  constructor(private clienteService: ClienteService) {}
  ngOnInit(): void { this.cargar(); }
  cargar(): void { this.clientes.set(this.clienteService.listarClientes()); this.filtrar(); }
  filtrar(): void { const q = this.busqueda.toLowerCase(); this.clientesFiltrados.set(this.clientes().filter(c => c.nombre.toLowerCase().includes(q) || c.dni.includes(q))); }
  abrirModal(): void { this.editandoFlag.set(false); this.form = { nombre: '', dni: '', direccion: '', telefono: '' }; this.modalAbierto.set(true); }
  editar(c: Cliente): void { this.editandoFlag.set(true); this.editId = c.idCliente; this.form = { nombre: c.nombre, dni: c.dni, direccion: c.direccion, telefono: c.telefono }; this.modalAbierto.set(true); }
  cerrarModal(): void { this.modalAbierto.set(false); }
  guardar(): void { if (this.editandoFlag()) { this.clienteService.actualizar({ ...this.form, idCliente: this.editId }); } else { this.clienteService.registrarCliente(this.form); } this.cerrarModal(); this.cargar(); }
  eliminar(id: number): void { if (confirm('¿Eliminar este cliente?')) { this.clienteService.eliminar(id); this.cargar(); } }
}
