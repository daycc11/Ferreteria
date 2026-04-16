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
          <span class="header-tag">ACCESS CONTROL // ADMIN</span>
          <h1 class="page-title">Gestión de Usuarios</h1>
          <p class="page-desc">AUTHORIZATION MODULE SEC-ADMIN</p>
        </div>
        <button class="btn-cta" (click)="abrirModal()"><span class="material-symbols-outlined">person_add</span>NUEVO OPERADOR</button>
      </div>

      <div class="users-grid">
        @for (u of usuarios(); track u.idUsuario) {
          <div class="user-card">
            <div class="user-top">
              <div class="user-avatar" [class.admin]="u.rol==='admin'">{{ u.nombre.charAt(0) }}</div>
              <div class="user-actions">
                <button class="act-btn" (click)="editar(u)"><span class="material-symbols-outlined">edit</span></button>
                <button class="act-btn del" (click)="eliminar(u.idUsuario)"><span class="material-symbols-outlined">delete_outline</span></button>
              </div>
            </div>
            <h3 class="user-name">{{ u.nombre }}</h3>
            <p class="user-email">{{ u.correo }}</p>
            <div class="user-role" [class.admin]="u.rol==='admin'">
              <span class="role-dot"></span>
              {{ u.rol === 'admin' ? 'ADMINISTRATOR' : 'OPERATOR' }}
            </div>
          </div>
        } @empty {
          <p class="empty-msg">No hay usuarios registrados</p>
        }
      </div>
    </div>

    @if (modalAbierto()) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-accent"></div>
          <div class="modal-head"><h2>{{ editandoFlag() ? 'EDITAR' : 'NUEVO' }} OPERADOR</h2><button class="modal-close" (click)="cerrarModal()">×</button></div>
          <form (ngSubmit)="guardar()" class="modal-body">
            <div class="fg"><label>NOMBRE</label><input type="text" [(ngModel)]="form.nombre" name="nombre" required /></div>
            <div class="fg"><label>CORREO</label><input type="email" [(ngModel)]="form.correo" name="correo" required /></div>
            <div class="fg-row">
              <div class="fg"><label>CONTRASEÑA</label><input type="password" [(ngModel)]="form.contrasena" name="contrasena" required /></div>
              <div class="fg"><label>ROL</label>
                <select [(ngModel)]="form.rol" name="rol" required>
                  <option value="admin">Administrator</option>
                  <option value="empleado">Operator</option>
                </select>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-ghost" (click)="cerrarModal()">CANCELAR</button>
              <button type="submit" class="btn-cta"><span class="material-symbols-outlined">{{ editandoFlag() ? 'sync' : 'person_add' }}</span>{{ editandoFlag() ? 'ACTUALIZAR' : 'CREAR' }}</button>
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

    .users-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:1.25rem; }
    .user-card { background:#1a1c1f; border:1px solid rgba(90,65,54,0.1); padding:1.5rem; transition:transform 0.2s; }
    .user-card:hover { transform:translateY(-4px); box-shadow:0 12px 30px rgba(0,0,0,0.3); }
    .user-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; }
    .user-avatar { width:48px; height:48px; background:#282a2d; border:1px solid rgba(90,65,54,0.2); display:flex; align-items:center; justify-content:center; font-family:'Space Grotesk'; font-size:1.1rem; font-weight:800; color:rgba(226,226,230,0.5); }
    .user-avatar.admin { background:rgba(255,107,0,0.12); color:#ff6b00; border-color:rgba(255,107,0,0.2); }
    .user-actions { display:flex; gap:0.35rem; }
    .act-btn { padding:0.35rem; background:transparent; border:none; color:rgba(226,226,230,0.4); cursor:pointer; }
    .act-btn:hover { color:#ffb693; }
    .act-btn.del:hover { color:#ffb4ab; }
    .act-btn .material-symbols-outlined { font-size:1rem; }
    .user-name { font-family:'Space Grotesk'; font-size:0.95rem; font-weight:700; color:#e2e2e6; margin:0 0 0.2rem; }
    .user-email { font-size:0.7rem; color:rgba(226,226,230,0.35); margin:0 0 0.75rem; }
    .user-role { display:inline-flex; align-items:center; gap:0.4rem; font-family:'Space Grotesk'; font-size:0.5rem; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; padding:0.25rem 0.6rem; background:#282a2d; color:rgba(226,226,230,0.5); border:1px solid rgba(90,65,54,0.15); }
    .user-role.admin { background:rgba(255,107,0,0.08); color:#ff6b00; border-color:rgba(255,107,0,0.15); }
    .role-dot { width:5px; height:5px; border-radius:50%; background:currentColor; }
    .empty-msg { grid-column:1/-1; text-align:center; color:rgba(226,226,230,0.3); padding:3rem; }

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
    .fg input, .fg select { width:100%; background:#0c0e11; border:none; border-bottom:2px solid rgba(90,65,54,0.3); padding:0.75rem; color:#e2e2e6; font-family:'Space Grotesk'; font-size:0.8rem; outline:none; box-sizing:border-box; }
    .fg input:focus, .fg select:focus { border-bottom-color:#ff6b00; }
    .fg select option { background:#1e2023; }
    .modal-actions { display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.5rem; padding-top:1rem; border-top:1px solid rgba(90,65,54,0.1); }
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
  abrirModal(): void { this.editandoFlag.set(false); this.form = { nombre: '', correo: '', contrasena: '', rol: 'empleado' }; this.modalAbierto.set(true); }
  editar(u: Usuario): void { this.editandoFlag.set(true); this.editId = u.idUsuario; this.form = { nombre: u.nombre, correo: u.correo, contrasena: u.contrasena, rol: u.rol }; this.modalAbierto.set(true); }
  cerrarModal(): void { this.modalAbierto.set(false); }
  guardar(): void { if (this.editandoFlag()) { this.usuarioService.actualizar({ ...this.form, idUsuario: this.editId }); } else { this.usuarioService.crear(this.form); } this.cerrarModal(); this.cargar(); }
  eliminar(id: number): void { if (confirm('¿Eliminar usuario?')) { this.usuarioService.eliminar(id); this.cargar(); } }
}
