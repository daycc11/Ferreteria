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
          <h1>Devoluciones</h1>
          <p>Registra y consulta las devoluciones de productos</p>
        </div>
        <button class="btn-primary" (click)="abrirModal()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          Nueva Devolución
        </button>
      </div>

      <div class="card">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Venta</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Motivo</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              @for (d of devoluciones(); track d.idDevolucion) {
                <tr>
                  <td><span class="id-badge">#{{ d.idDevolucion }}</span></td>
                  <td><span class="venta-badge">Venta #{{ d.idVenta }}</span></td>
                  <td>{{ getClienteDeVenta(d.idVenta) }}</td>
                  <td>{{ d.fecha }}</td>
                  <td class="motivo-cell">{{ d.motivo }}</td>
                  <td class="text-red fw-600">S/ {{ getMontoVenta(d.idVenta).toFixed(2) }}</td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="empty-state">No hay devoluciones registradas</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Registrar Devolución</h2>
            <button class="btn-close" (click)="cerrarModal()">×</button>
          </div>
          <form (ngSubmit)="guardar()" class="modal-form">
            <div class="form-group">
              <label>Seleccionar Venta</label>
              <select [(ngModel)]="ventaSeleccionada" name="venta" required>
                <option [ngValue]="0" disabled>Seleccione una venta</option>
                @for (v of ventasDisponibles(); track v.idVenta) {
                  <option [ngValue]="v.idVenta">
                    Venta #{{ v.idVenta }} - {{ v.fecha }} - S/ {{ v.total.toFixed(2) }} - {{ getClienteDeVenta(v.idVenta) }}
                  </option>
                }
              </select>
            </div>
            <div class="form-group">
              <label>Motivo de la devolución</label>
              <textarea [(ngModel)]="motivo" name="motivo" required rows="3" placeholder="Describa el motivo de la devolución..."></textarea>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-secondary" (click)="cerrarModal()">Cancelar</button>
              <button type="submit" class="btn-danger" [disabled]="ventaSeleccionada === 0 || !motivo.trim()">Registrar Devolución</button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (exitoso()) {
      <div class="success-toast">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        Devolución registrada. Stock restablecido.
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
    .btn-secondary { padding: 0.7rem 1.25rem; border: 1px solid rgba(248, 250, 252, 0.1); border-radius: 12px; background: transparent; color: #94a3b8; font-weight: 600; font-size: 0.85rem; cursor: pointer; font-family: inherit; }
    .btn-danger {
      padding: 0.7rem 1.25rem; border: none; border-radius: 12px;
      background: linear-gradient(135deg, #ef4444, #dc2626); color: #fff;
      font-weight: 700; font-size: 0.85rem; cursor: pointer; font-family: inherit;
      transition: all 0.2s;
    }
    .btn-danger:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(239, 68, 68, 0.3); }
    .btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }
    .card { background: rgba(30, 41, 59, 0.6); border: 1px solid rgba(248, 250, 252, 0.06); border-radius: 16px; overflow: hidden; }
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead th { text-align: left; padding: 1rem; color: #64748b; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid rgba(248, 250, 252, 0.06); }
    tbody tr:hover { background: rgba(248, 250, 252, 0.02); }
    tbody td { padding: 0.85rem 1rem; color: #cbd5e1; font-size: 0.85rem; border-bottom: 1px solid rgba(248, 250, 252, 0.03); }
    .id-badge { background: rgba(99, 102, 241, 0.15); color: #818cf8; padding: 0.15rem 0.5rem; border-radius: 6px; font-weight: 600; font-size: 0.8rem; }
    .venta-badge { background: rgba(245, 158, 11, 0.1); color: #fbbf24; padding: 0.15rem 0.5rem; border-radius: 6px; font-weight: 600; font-size: 0.8rem; }
    .text-red { color: #ef4444; }
    .fw-600 { font-weight: 600; }
    .motivo-cell { max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .empty-state { text-align: center; color: #64748b; padding: 2rem !important; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 1rem; }
    .modal-content { background: #1e293b; border: 1px solid rgba(248, 250, 252, 0.08); border-radius: 20px; width: 100%; max-width: 520px; box-shadow: 0 25px 60px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid rgba(248, 250, 252, 0.06); }
    .modal-header h2 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; margin: 0; }
    .btn-close { width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(248, 250, 252, 0.05); color: #94a3b8; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .modal-form { padding: 1.5rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.4rem; }
    .form-group select, .form-group textarea {
      width: 100%; background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 10px; padding: 0.7rem 0.85rem; color: #f8fafc; font-size: 0.85rem;
      font-family: inherit; outline: none; box-sizing: border-box; resize: vertical;
    }
    .form-group select option { background: #1e293b; }
    .form-group select:focus, .form-group textarea:focus { border-color: #f59e0b; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid rgba(248, 250, 252, 0.06); }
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
export class DevolucionesComponent implements OnInit {
  devoluciones = signal<Devolucion[]>([]);
  ventasDisponibles = signal<Venta[]>([]);
  modalAbierto = signal(false);
  exitoso = signal(false);

  ventaSeleccionada = 0;
  motivo = '';

  private ventasMap = new Map<number, Venta>();
  private clientesMap = new Map<number, string>();

  constructor(
    private devolucionService: DevolucionService,
    private ventaService: VentaService,
    private clienteService: ClienteService
  ) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.devoluciones.set(this.devolucionService.listarDevoluciones().reverse());

    const ventas = this.ventaService.listarVentas();
    ventas.forEach(v => this.ventasMap.set(v.idVenta, v));

    const clientes = this.clienteService.listarClientes();
    clientes.forEach(c => this.clientesMap.set(c.idCliente, c.nombre));

    // Solo ventas que no tienen devolución
    this.ventasDisponibles.set(
      ventas.filter(v => !this.devolucionService.ventaTieneDevolucion(v.idVenta))
    );
  }

  getClienteDeVenta(idVenta: number): string {
    const venta = this.ventasMap.get(idVenta);
    if (!venta) return 'N/A';
    return this.clientesMap.get(venta.idCliente) || 'N/A';
  }

  getMontoVenta(idVenta: number): number {
    return this.ventasMap.get(idVenta)?.total || 0;
  }

  abrirModal(): void {
    this.ventaSeleccionada = 0;
    this.motivo = '';
    this.modalAbierto.set(true);
  }

  cerrarModal(): void { this.modalAbierto.set(false); }

  guardar(): void {
    this.devolucionService.registrarDevolucion(this.ventaSeleccionada, this.motivo);
    this.cerrarModal();

    this.exitoso.set(true);
    setTimeout(() => this.exitoso.set(false), 3000);

    this.cargar();
  }
}
