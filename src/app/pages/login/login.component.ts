import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SeedService } from '../../services/seed.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="login-page">
      <!-- Grid Texture Overlay -->
      <div class="grid-deco"></div>

      <!-- Technical decorations -->
      <div class="deco-tl"></div>
      <div class="deco-br"></div>
      <div class="deco-label-top">FERRETERÍA MOLINA // SISTEMA DE GESTIÓN V4.1</div>
      <div class="deco-label-bottom">COORD: -12.0464° S, -77.0428° W // SYSTEM_NODE: FM-LIMA-01</div>

      <div class="login-card">
        <!-- Card border accent -->
        <div class="card-accent-top"></div>

        <div class="card-header">
          <div class="logo-container">
            <span class="material-symbols-outlined logo-icon">precision_manufacturing</span>
          </div>
          <h1 class="card-title">SEC-01 // AUTH</h1>
          <p class="card-subtitle">OPERATOR AUTHENTICATION TERMINAL</p>
        </div>

        <form (ngSubmit)="iniciarSesion()" class="card-form">
          <div class="form-group">
            <label class="form-label">OPERATOR EMAIL</label>
            <div class="input-wrap">
              <span class="material-symbols-outlined input-icon">mail</span>
              <input type="email" [(ngModel)]="correo" name="correo"
                     placeholder="operator&#64;ferreteria.com" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">ACCESS KEY</label>
            <div class="input-wrap">
              <span class="material-symbols-outlined input-icon">lock</span>
              <input [type]="showPass() ? 'text' : 'password'"
                     [(ngModel)]="contrasena" name="contrasena"
                     placeholder="••••••••" required />
              <button type="button" class="toggle-pass" (click)="showPass.set(!showPass())">
                <span class="material-symbols-outlined">{{ showPass() ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
          </div>

          @if (error()) {
            <div class="error-msg">
              <span class="material-symbols-outlined">error</span>
              {{ error() }}
            </div>
          }

          <button type="submit" class="btn-submit">
            <span class="material-symbols-outlined">login</span>
            INICIAR SESIÓN
            <div class="btn-shine"></div>
          </button>
        </form>

        <div class="card-footer">
          <p class="cred-label">Credenciales de prueba:</p>
          <div class="cred-row">
            <span class="cred-tag">ADMIN</span>
            <span class="cred-value">admin&#64;ferreteria.com / admin</span>
          </div>
          <div class="cred-row">
            <span class="cred-tag emp">EMPLEADO</span>
            <span class="cred-value">empleado&#64;ferreteria.com / emp123</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh; display: flex;
      align-items: center; justify-content: center;
      background: #111316; position: relative;
      overflow: hidden; padding: 1rem;
    }
    .grid-deco {
      position: absolute; inset: 0;
      background-image:
        linear-gradient(rgba(90, 65, 54, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(90, 65, 54, 0.08) 1px, transparent 1px);
      background-size: 32px 32px;
    }
    .deco-tl {
      position: fixed; top: 2rem; left: 2rem;
      width: 24px; height: 24px;
      border-top: 2px solid rgba(255, 107, 0, 0.4);
      border-left: 2px solid rgba(255, 107, 0, 0.4);
    }
    .deco-br {
      position: fixed; bottom: 2rem; right: 2rem;
      width: 24px; height: 24px;
      border-bottom: 2px solid rgba(255, 107, 0, 0.4);
      border-right: 2px solid rgba(255, 107, 0, 0.4);
    }
    .deco-label-top {
      position: fixed; top: 1.5rem; left: 50%;
      transform: translateX(-50%);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.55rem; letter-spacing: 0.3em;
      text-transform: uppercase;
      color: rgba(226, 226, 230, 0.15);
    }
    .deco-label-bottom {
      position: fixed; bottom: 1rem; right: 1.5rem;
      font-family: monospace;
      font-size: 0.55rem; letter-spacing: 0.05em;
      color: rgba(226, 226, 230, 0.12);
    }
    .login-card {
      width: 100%; max-width: 420px;
      background: rgba(30, 32, 35, 0.9);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(90, 65, 54, 0.15);
      position: relative; z-index: 10;
      animation: cardIn 0.4s ease;
    }
    @keyframes cardIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .card-accent-top {
      height: 3px;
      background: linear-gradient(90deg, #ff6b00, transparent);
    }
    .card-header {
      padding: 2.5rem 2rem 1rem; text-align: center;
    }
    .logo-container {
      width: 56px; height: 56px; margin: 0 auto 1rem;
      background: #ff6b00; border-radius: 2px;
      display: flex; align-items: center; justify-content: center;
    }
    .logo-icon {
      font-size: 1.75rem; color: #572000;
      font-variation-settings: 'FILL' 1;
    }
    .card-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.5rem; font-weight: 900;
      color: #ff6b00; margin: 0;
      letter-spacing: -0.02em;
    }
    .card-subtitle {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.55rem; text-transform: uppercase;
      letter-spacing: 0.2em;
      color: rgba(226, 226, 230, 0.3);
      margin-top: 0.35rem;
    }
    .card-form { padding: 1rem 2rem 1.5rem; }
    .form-group { margin-bottom: 1.25rem; }
    .form-label {
      display: block;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.6rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.2em;
      color: #ffb693; margin-bottom: 0.5rem;
    }
    .input-wrap {
      display: flex; align-items: center;
      background: #0c0e11;
      border-bottom: 2px solid rgba(90, 65, 54, 0.3);
      transition: border-color 0.2s;
    }
    .input-wrap:focus-within { border-color: #ff6b00; }
    .input-icon {
      padding: 0 0.75rem;
      font-size: 1.1rem;
      color: rgba(255, 182, 147, 0.4);
    }
    .input-wrap input {
      flex: 1; background: transparent; border: none;
      padding: 0.85rem 0.5rem;
      color: #e2e2e6; font-family: 'Space Grotesk', sans-serif;
      font-size: 0.8rem; letter-spacing: 0.1em;
      outline: none;
    }
    .input-wrap input::placeholder { color: rgba(226, 226, 230, 0.2); }
    .toggle-pass {
      background: transparent; border: none; padding: 0 0.75rem;
      color: rgba(226, 226, 230, 0.3); cursor: pointer;
    }
    .toggle-pass:hover { color: #ffb693; }
    .toggle-pass .material-symbols-outlined { font-size: 1.1rem; }
    .error-msg {
      display: flex; align-items: center; gap: 0.5rem;
      background: rgba(147, 0, 10, 0.15);
      border: 1px solid rgba(255, 180, 171, 0.2);
      padding: 0.65rem 0.85rem; margin-bottom: 1rem;
      font-size: 0.75rem; color: #ffb4ab;
    }
    .error-msg .material-symbols-outlined { font-size: 1rem; }
    .btn-submit {
      width: 100%; padding: 1rem;
      background: #ff6b00; border: none;
      color: #572000; cursor: pointer;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.8rem; font-weight: 900;
      text-transform: uppercase; letter-spacing: 0.2em;
      display: flex; align-items: center;
      justify-content: center; gap: 0.65rem;
      position: relative; overflow: hidden;
      transition: all 0.2s;
    }
    .btn-submit:hover { filter: brightness(1.1); }
    .btn-submit:active { transform: scale(0.97); }
    .btn-submit .material-symbols-outlined { font-size: 1.1rem; }
    .btn-shine {
      position: absolute; inset: 0;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
      transform: translateX(-100%);
      transition: transform 0.7s;
    }
    .btn-submit:hover .btn-shine { transform: translateX(100%); }
    .card-footer {
      padding: 1rem 2rem 2rem;
      border-top: 1px solid rgba(90, 65, 54, 0.1);
    }
    .cred-label {
      font-size: 0.6rem; color: rgba(226, 226, 230, 0.3);
      text-align: center; margin-bottom: 0.65rem;
      text-transform: uppercase; letter-spacing: 0.15em;
      font-family: 'Space Grotesk', sans-serif;
    }
    .cred-row {
      display: flex; align-items: center; gap: 0.65rem;
      justify-content: center; margin-bottom: 0.35rem;
    }
    .cred-tag {
      font-size: 0.5rem; font-weight: 700;
      background: rgba(255, 107, 0, 0.12);
      color: #ff6b00; padding: 0.15rem 0.4rem;
      border: 1px solid rgba(255, 107, 0, 0.2);
      font-family: 'Space Grotesk', sans-serif;
      letter-spacing: 0.1em;
    }
    .cred-tag.emp {
      background: rgba(5, 158, 255, 0.1);
      color: #9ccaff;
      border-color: rgba(5, 158, 255, 0.2);
    }
    .cred-value {
      font-size: 0.65rem; color: rgba(226, 226, 230, 0.5);
      font-family: monospace;
    }
  `]
})
export class LoginComponent {
  correo = '';
  contrasena = '';
  error = signal('');
  showPass = signal(false);

  constructor(
    private authService: AuthService,
    private seedService: SeedService,
    private router: Router
  ) {
    this.seedService.inicializar();
  }

  iniciarSesion(): void {
    const ok = this.authService.login(this.correo, this.contrasena);
    if (ok) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set('ACCESS DENIED — Credenciales incorrectas');
    }
  }
}
