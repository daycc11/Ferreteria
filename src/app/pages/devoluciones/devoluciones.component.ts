import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DevolucionService } from '../../services/devolucion.service';
import { VentaService } from '../../services/venta.service';
import { ClienteService } from '../../services/cliente.service';
import { Devolucion } from '../../models/devolucion.model';
import { Venta } from '../../models/venta.model';

@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <span class="header-tag">MODULE: RTN-449 // SYSTEM_ACTIVE</span>
          <h1 class="page-title">Returns Processing</h1>
          <p class="page-desc">FERRETERÍA MOLINA RETURN MANAGEMENT SEC-05</p>
        </div>
        <div class="header-right">
          <div class="status-pill"><span class="dot"></span>WORKSTATION-C4</div>
          <button class="btn-cta" (click)="abrirModal()"><span class="material-symbols-outlined">sync_alt</span>NUEVA DEVOLUCIÓN</button>
        </div>
      </div>

      <div class="grid-layout">
        <!-- Main: Table -->
        <div class="main-col">
          <div class="table-panel">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID DEVOLUCIÓN</th>
                    <th>VENTA ORIGINAL</th>
                    <th>CLIENTE</th>
                    <th>FECHA</th>
                    <th>MOTIVO</th>
                    <th>MONTO</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of devoluciones(); track d.idDevolucion; let i = $index) {
                    <tr [class.alt]="i % 2 !== 0">
                      <td><span class="id-tag">RTN-{{ d.idDevolucion }}</span></td>
                      <td><span class="venta-tag">TXN-{{ d.idVenta }}</span></td>
                      <td>{{ getClienteDeVenta(d.idVenta) }}</td>
                      <td class="mono">{{ d.fecha }}</td>
                      <td class="motivo">{{ d.motivo }}</td>
                      <td class="refund-cell">-S/ {{ getMontoVenta(d.idVenta).toFixed(2) }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6" class="empty-td">Sin devoluciones registradas</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Info cards -->
          <div class="info-cards">
            <div class="info-card">
              <span class="material-symbols-outlined info-bg">history</span>
              <div class="info-label">Total Devoluciones</div>
              <div class="info-value">{{ devoluciones().length }}</div>
            </div>
            <div class="info-card">
              <span class="material-symbols-outlined info-bg">verified_user</span>
              <div class="info-label">Ventas Disponibles</div>
              <div class="info-value green">{{ ventasDisponibles().length }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-accent"></div>
          <div class="modal-head">
            <h2>REGISTRAR DEVOLUCIÓN</h2>
            <span class="await-tag">AWAITING_INPUT</span>
          </div>
          <form (ngSubmit)="guardar()" class="modal-body">
            <div class="fg">
              <label>SELECCIONAR TRANSACCIÓN</label>
              <select [(ngModel)]="ventaSeleccionada" name="venta" required>
                <option [ngValue]="0" disabled>Seleccione una venta...</option>
                @for (v of ventasDisponibles(); track v.idVenta) {
                  <option [ngValue]="v.idVenta">TXN-{{ v.idVenta }} — {{ v.fecha }} — S/ {{ v.total.toFixed(2) }} — {{ getClienteDeVenta(v.idVenta) }}</option>
                }
              </select>
            </div>
            <div class="fg">
              <label>REASON FOR RETURN</label>
              <select [(ngModel)]="tipoMotivo" name="tipoMotivo">
                <option value="Defectuoso / No funcional">Defectuoso / No funcional</option>
                <option value="Producto incorrecto">Producto incorrecto</option>
                <option value="Cliente cambió de opinión">Cliente cambió de opinión</option>
                <option value="Garantía">Garantía</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div class="fg">
              <label>TECHNICAL NOTES</label>
              <textarea [(ngModel)]="motivo" name="motivo" required rows="3" placeholder="Specify technical failure or damage details..."></textarea>
            </div>

            @if (ventaSeleccionada) {
              <div class="refund-summary">
                <div class="refund-row"><span>Subtotal Refund:</span><span class="mono">S/ {{ getMontoVenta(ventaSeleccionada).toFixed(2) }}</span></div>
                <div class="refund-row main"><span>TOTAL REFUND</span><span class="refund-big">S/ {{ getMontoVenta(ventaSeleccionada).toFixed(2) }}</span></div>
              </div>
            }

            <div class="modal-actions">
              <button type="button" class="btn-ghost" (click)="cerrarModal()">CANCELAR</button>
              <button type="submit" class="btn-return" [disabled]="ventaSeleccionada === 0 || !motivo.trim()">
                <span class="material-symbols-outlined">sync_alt</span>
                PROCESS RETURN
                <div class="btn-shine"></div>
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (exitoso()) {
      <div class="toast-success">
        <span class="material-symbols-outlined">check_circle</span>
        DEVOLUCIÓN PROCESADA — STOCK RESTABLECIDO
      </div>
    }
  `,
  styles: [`
    .page { animation: fadeIn 0.3s ease; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    .page-header { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:2rem; flex-wrap:wrap; gap:1rem; }
    .header-tag { font-family:'Space Grotesk'; font-size:0.6rem; letter-spacing:0.15em; text-transform:uppercase; color:rgba(226,226,230,0.35); display:block; margin-bottom:0.35rem; }
    .page-title { font-family:'Space Grotesk'; font-size:2rem; font-weight:900; color:#e2e2e6; margin:0; text-transform:uppercase; letter-spacing:-0.02em; }
    .page-desc { font-size:0.65rem; color:rgba(226,226,230,0.35); letter-spacing:0.15em; text-transform:uppercase; margin-top:0.2rem; }
    .header-right { display:flex; align-items:center; gap:0.75rem; }
    .status-pill { display:flex; align-items:center; gap:0.4rem; padding:0.35rem 0.75rem; background:#282a2d; border:1px solid rgba(90,65,54,0.2); font-family:'Space Grotesk'; font-size:0.55rem; color:rgba(226,226,230,0.5); letter-spacing:0.1em; text-transform:uppercase; }
    .dot { width:6px; height:6px; border-radius:50%; background:#00ff88; }
    .btn-cta { display:flex; align-items:center; gap:0.5rem; padding:0.75rem 1.5rem; background:#ff6b00; border:none; color:#572000; cursor:pointer; font-family:'Space Grotesk'; font-size:0.7rem; font-weight:800; letter-spacing:0.15em; text-transform:uppercase; }
    .btn-cta:hover { filter:brightness(1.1); }
    .btn-cta .material-symbols-outlined { font-size:1rem; }
    .btn-ghost { padding:0.75rem 1.5rem; background:transparent; border:1px solid rgba(90,65,54,0.2); color:rgba(226,226,230,0.5); font-family:'Space Grotesk'; font-size:0.7rem; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; cursor:pointer; }

    .grid-layout { }
    .main-col { }

    .table-panel { background:#0c0e11; border:1px solid rgba(90,65,54,0.1); overflow:hidden; margin-bottom:1.25rem; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; }
    thead tr { background:#1a1c1f; }
    thead th { padding:0.85rem 1.25rem; text-align:left; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:500; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.35); border-bottom:1px solid rgba(90,65,54,0.08); }
    tbody tr { transition:background 0.15s; cursor:pointer; border-bottom:1px solid rgba(90,65,54,0.04); }
    tbody tr:hover { background:#1e2023; }
    tbody tr.alt { background:#111316; }
    tbody td { padding:0.85rem 1.25rem; font-size:0.8rem; color:rgba(226,226,230,0.7); }
    .id-tag { font-family:monospace; font-size:0.7rem; color:#ffb693; background:rgba(255,182,147,0.08); border:1px solid rgba(255,182,147,0.15); padding:0.15rem 0.4rem; }
    .venta-tag { font-family:monospace; font-size:0.7rem; color:#9ccaff; background:rgba(156,202,255,0.08); border:1px solid rgba(156,202,255,0.15); padding:0.15rem 0.4rem; }
    .mono { font-family:monospace; font-size:0.75rem; }
    .motivo { max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .refund-cell { font-family:'Space Grotesk'; font-weight:700; color:#ffb4ab; }
    .empty-td { text-align:center; color:rgba(226,226,230,0.3); padding:2.5rem !important; }

    .info-cards { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    .info-card { background:#1a1c1f; border-left:2px solid rgba(255,182,147,0.2); padding:1.25rem; position:relative; overflow:hidden; }
    .info-bg { position:absolute; right:-0.25rem; bottom:-0.25rem; font-size:4rem; color:rgba(226,226,230,0.03); transform:rotate(12deg); }
    .info-label { font-family:'Space Grotesk'; font-size:0.55rem; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.35); margin-bottom:0.25rem; position:relative; z-index:1; }
    .info-value { font-family:'Space Grotesk'; font-size:2rem; font-weight:800; color:#e2e2e6; position:relative; z-index:1; }
    .info-value.green { color:#00ff88; }

    .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.65); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:100; padding:1rem; }
    .modal-box { background:#282a2d; border:1px solid rgba(90,65,54,0.15); width:100%; max-width:520px; box-shadow:0 25px 60px rgba(0,0,0,0.5); animation:slideUp 0.25s ease; }
    @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
    .modal-accent { height:3px; background:linear-gradient(90deg,#ff6b00,transparent); }
    .modal-head { display:flex; justify-content:space-between; align-items:center; padding:1.25rem 1.5rem; border-bottom:1px solid rgba(90,65,54,0.1); }
    .modal-head h2 { font-family:'Space Grotesk'; font-size:1rem; font-weight:900; color:#e2e2e6; margin:0; letter-spacing:0.05em; }
    .await-tag { font-family:'Space Grotesk'; font-size:0.5rem; font-weight:700; background:rgba(255,182,147,0.08); color:#ffb693; border:1px solid rgba(255,182,147,0.15); padding:0.2rem 0.5rem; letter-spacing:0.1em; }
    .modal-body { padding:1.5rem; }
    .fg { margin-bottom:1rem; }
    .fg label { display:block; font-family:'Space Grotesk'; font-size:0.55rem; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.4); margin-bottom:0.4rem; }
    .fg select, .fg textarea { width:100%; background:#0c0e11; border:none; border-bottom:2px solid rgba(90,65,54,0.3); padding:0.75rem; color:#e2e2e6; font-family:'Space Grotesk'; font-size:0.8rem; outline:none; box-sizing:border-box; resize:vertical; }
    .fg select:focus, .fg textarea:focus { border-bottom-color:#ff6b00; }
    .fg select option { background:#1e2023; }
    .fg textarea::placeholder { color:rgba(226,226,230,0.15); }

    .refund-summary { background:#1e2023; border:1px solid rgba(90,65,54,0.08); padding:1rem; margin-bottom:1rem; }
    .refund-row { display:flex; justify-content:space-between; font-size:0.65rem; font-family:'Space Grotesk'; letter-spacing:0.2em; text-transform:uppercase; color:rgba(226,226,230,0.4); padding:0.25rem 0; }
    .refund-row.main { border-top:1px solid rgba(90,65,54,0.15); padding-top:0.75rem; margin-top:0.5rem; }
    .refund-big { font-size:1.35rem; font-weight:900; color:#ffb693; }

    .modal-actions { display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.5rem; padding-top:1rem; border-top:1px solid rgba(90,65,54,0.1); }
    .btn-return { display:flex; align-items:center; gap:0.5rem; padding:0.85rem 1.5rem; background:#ff6b00; border:none; color:#572000; cursor:pointer; font-family:'Space Grotesk'; font-size:0.7rem; font-weight:900; letter-spacing:0.15em; text-transform:uppercase; position:relative; overflow:hidden; transition:all 0.2s; }
    .btn-return:hover:not(:disabled) { filter:brightness(1.1); }
    .btn-return:disabled { opacity:0.4; cursor:not-allowed; }
    .btn-return .material-symbols-outlined { font-size:1rem; }
    .btn-shine { position:absolute; inset:0; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent); transform:translateX(-100%); transition:transform 0.7s; }
    .btn-return:hover .btn-shine { transform:translateX(100%); }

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
export class DevolucionesComponent implements OnInit {
  devoluciones = signal<Devolucion[]>([]);
  ventasDisponibles = signal<Venta[]>([]);
  modalAbierto = signal(false);
  exitoso = signal(false);
  ventaSeleccionada = 0;
  motivo = '';
  tipoMotivo = 'Defectuoso / No funcional';
  private ventasMap = new Map<number, Venta>();
  private clientesMap = new Map<number, string>();

  constructor(private devolucionService: DevolucionService, private ventaService: VentaService, private clienteService: ClienteService) {}
  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    this.devoluciones.set(this.devolucionService.listarDevoluciones().reverse());
    const ventas = this.ventaService.listarVentas();
    ventas.forEach(v => this.ventasMap.set(v.idVenta, v));
    const clientes = this.clienteService.listarClientes();
    clientes.forEach(c => this.clientesMap.set(c.idCliente, c.nombre));
    this.ventasDisponibles.set(ventas.filter(v => !this.devolucionService.ventaTieneDevolucion(v.idVenta)));
  }
  getClienteDeVenta(idVenta: number): string { const v = this.ventasMap.get(idVenta); return v ? (this.clientesMap.get(v.idCliente) || 'N/A') : 'N/A'; }
  getMontoVenta(idVenta: number): number { return this.ventasMap.get(idVenta)?.total || 0; }
  abrirModal(): void { this.ventaSeleccionada = 0; this.motivo = ''; this.tipoMotivo = 'Defectuoso / No funcional'; this.modalAbierto.set(true); }
  cerrarModal(): void { this.modalAbierto.set(false); }
  guardar(): void {
    const motivoFull = `[${this.tipoMotivo}] ${this.motivo}`;
    this.devolucionService.registrarDevolucion(this.ventaSeleccionada, motivoFull);
    this.cerrarModal(); this.exitoso.set(true); setTimeout(() => this.exitoso.set(false), 3000); this.cargar();
  }
}
