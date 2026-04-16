import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../services/usuario.service';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Usuarios</h1>
          <p>Gestiona las cuentas de acceso al sistema</p>
        </div>
        <button class="btn-primary" (click)="abrirModal()">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nuevo Usuario
        </button>
      </div>

      <div class="cards-grid">
        @for (u of usuarios(); track u.idUsuario) {
          <div class="user-card">
            <div class="user-card-top">
              <div class="user-avatar" [class.admin]="u.rol === 'admin'">
                {{ u.nombre.charAt(0) }}
              </div>
              <div class="user-card-actions">
                <button class="btn-icon btn-edit" (click)="editar(u)">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="btn-icon btn-delete" (click)="eliminar(u.idUsuario)">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
            <h3>{{ u.nombre }}</h3>
            <p class="user-email">{{ u.correo }}</p>
            <span class="role-badge" [class.admin]="u.rol === 'admin'" [class.empleado]="u.rol === 'empleado'">
              {{ u.rol === 'admin' ? 'Administrador' : 'Empleado' }}
            </span>
          </div>
        } @empty {
          <div class="empty-state-card"><p>No hay usuarios registrados</p></div>
        }
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editandoFlag() ? 'Editar' : 'Nuevo' }} Usuario</h2>
            <button class="btn-close" (click)="cerrarModal()">×</button>
          </div>
          <form (ngSubmit)="guardar()" class="modal-form">
            <div class="form-group">
              <label>Nombre</label>
              <input type="text" [(ngModel)]="form.nombre" name="nombre" required />
            </div>
            <div class="form-group">
              <label>Correo</label>
              <input type="email" [(ngModel)]="form.correo" name="correo" required />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Contraseña</label>
                <input type="password" [(ngModel)]="form.contrasena" name="contrasena" required />
              </div>
              <div class="form-group">
                <label>Rol</label>
                <select [(ngModel)]="form.rol" name="rol" required>
                  <option value="admin">Administrador</option>
                  <option value="empleado">Empleado</option>
                </select>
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
    .btn-secondary { padding: 0.7rem 1.25rem; border: 1px solid rgba(248, 250, 252, 0.1); border-radius: 12px; background: transparent; color: #94a3b8; font-weight: 600; font-size: 0.85rem; cursor: pointer; font-family: inherit; }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem; }
    .user-card {
      background: rgba(30, 41, 59, 0.6); border: 1px solid rgba(248, 250, 252, 0.06);
      border-radius: 16px; padding: 1.5rem; transition: transform 0.2s ease;
    }
    .user-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.3); }
    .user-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .user-avatar {
      width: 48px; height: 48px; border-radius: 14px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 800; font-size: 1.1rem;
    }
    .user-avatar.admin { background: linear-gradient(135deg, #f59e0b, #d97706); }
    .user-card-actions { display: flex; gap: 0.4rem; }
    .btn-icon { width: 30px; height: 30px; border-radius: 8px; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
    .btn-edit:hover { background: rgba(59, 130, 246, 0.2); }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
    .btn-delete:hover { background: rgba(239, 68, 68, 0.2); }
    .user-card h3 { font-size: 1rem; font-weight: 700; color: #f8fafc; margin: 0 0 0.25rem; }
    .user-email { font-size: 0.8rem; color: #64748b; margin: 0 0 0.75rem; }
    .role-badge {
      font-size: 0.7rem; font-weight: 700; padding: 0.25rem 0.65rem;
      border-radius: 20px; text-transform: uppercase; letter-spacing: 0.05em;
    }
    .role-badge.admin { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .role-badge.empleado { background: rgba(99, 102, 241, 0.15); color: #818cf8; }
    .empty-state-card { grid-column: 1 / -1; text-align: center; color: #64748b; padding: 3rem; background: rgba(30, 41, 59, 0.6); border-radius: 16px; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 1rem; }
    .modal-content { background: #1e293b; border: 1px solid rgba(248, 250, 252, 0.08); border-radius: 20px; width: 100%; max-width: 480px; box-shadow: 0 25px 60px rgba(0,0,0,0.5); animation: slideUp 0.3s ease; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid rgba(248, 250, 252, 0.06); }
    .modal-header h2 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; margin: 0; }
    .btn-close { width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(248, 250, 252, 0.05); color: #94a3b8; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .modal-form { padding: 1.5rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.4rem; }
    .form-group input, .form-group select { width: 100%; background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(248, 250, 252, 0.08); border-radius: 10px; padding: 0.7rem 0.85rem; color: #f8fafc; font-size: 0.85rem; font-family: inherit; outline: none; box-sizing: border-box; }
    .form-group input:focus, .form-group select:focus { border-color: #f59e0b; }
    .form-group select option { background: #1e293b; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid rgba(248, 250, 252, 0.06); }
  `]
})
export class UsuariosComponent implements OnInit {
  usuarios = signal<Usuario[]>([]);
  modalAbierto = signal(false);
  editandoFlag = signal(false);
  form: any = { nombre: '', correo: '', contrasena: '', rol: 'empleado' };
  private editId = 0;

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void { this.usuarios.set(this.usuarioService.listar()); }

  abrirModal(): void {
    this.editandoFlag.set(false);
    this.form = { nombre: '', correo: '', contrasena: '', rol: 'empleado' };
    this.modalAbierto.set(true);
  }

  editar(u: Usuario): void {
    this.editandoFlag.set(true);
    this.editId = u.idUsuario;
    this.form = { nombre: u.nombre, correo: u.correo, contrasena: u.contrasena, rol: u.rol };
    this.modalAbierto.set(true);
  }

  cerrarModal(): void { this.modalAbierto.set(false); }

  guardar(): void {
    if (this.editandoFlag()) {
      this.usuarioService.actualizar({ ...this.form, idUsuario: this.editId });
    } else {
      this.usuarioService.crear(this.form);
    }
    this.cerrarModal();
    this.cargar();
  }

  eliminar(id: number): void {
    if (confirm('¿Está seguro de eliminar este usuario?')) {
      this.usuarioService.eliminar(id);
      this.cargar();
    }
  }
}
