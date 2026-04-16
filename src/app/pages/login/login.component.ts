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
    <div class="login-wrapper">
      <div class="login-bg-decoration">
        <div class="bg-circle bg-circle-1"></div>
        <div class="bg-circle bg-circle-2"></div>
        <div class="bg-circle bg-circle-3"></div>
      </div>

      <div class="login-card">
        <div class="login-header">
          <div class="login-logo">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="40" height="40">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
          </div>
          <h1>Ferretería Molina</h1>
          <p>Sistema de Gestión Integral</p>
        </div>

        <form (ngSubmit)="onLogin()" class="login-form">
          <div class="form-group">
            <label for="correo">Correo electrónico</label>
            <div class="input-wrapper">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <input id="correo" type="email" [(ngModel)]="correo" name="correo" placeholder="tu@correo.com" required autocomplete="email" />
            </div>
          </div>

          <div class="form-group">
            <label for="contrasena">Contraseña</label>
            <div class="input-wrapper">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input id="contrasena" [type]="showPassword() ? 'text' : 'password'" [(ngModel)]="contrasena" name="contrasena" placeholder="••••••••" required autocomplete="current-password" />
              <button type="button" class="toggle-password" (click)="showPassword.set(!showPassword())">
                @if (showPassword()) {
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                } @else {
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                }
              </button>
            </div>
          </div>

          @if (error()) {
            <div class="error-message">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              {{ error() }}
            </div>
          }

          <button type="submit" class="login-btn" [disabled]="loading()">
            @if (loading()) {
              <span class="spinner"></span>
              Ingresando...
            } @else {
              Iniciar Sesión
            }
          </button>
        </form>

        <div class="login-footer">
          <p>Credenciales de prueba:</p>
          <div class="credentials">
            <span><strong>Admin:</strong> admin&#64;ferreteria.com / admin</span>
            <span><strong>Empleado:</strong> empleado&#64;ferreteria.com / emp123</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
      position: relative;
      overflow: hidden;
      padding: 1rem;
    }
    .login-bg-decoration {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .bg-circle {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.15;
    }
    .bg-circle-1 {
      width: 400px;
      height: 400px;
      background: #f59e0b;
      top: -100px;
      right: -100px;
      animation: float 8s ease-in-out infinite;
    }
    .bg-circle-2 {
      width: 300px;
      height: 300px;
      background: #6366f1;
      bottom: -50px;
      left: -50px;
      animation: float 10s ease-in-out infinite reverse;
    }
    .bg-circle-3 {
      width: 200px;
      height: 200px;
      background: #d97706;
      top: 50%;
      left: 50%;
      animation: float 6s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translate(0, 0); }
      50% { transform: translate(30px, -30px); }
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      background: rgba(30, 41, 59, 0.8);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 20px;
      padding: 2.5rem;
      position: relative;
      z-index: 1;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4);
    }
    .login-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .login-logo {
      width: 72px;
      height: 72px;
      border-radius: 18px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      margin: 0 auto 1rem;
      box-shadow: 0 8px 25px rgba(245, 158, 11, 0.3);
    }
    .login-header h1 {
      font-size: 1.6rem;
      font-weight: 800;
      color: #f8fafc;
      margin: 0;
    }
    .login-header p {
      color: #64748b;
      font-size: 0.9rem;
      margin-top: 0.25rem;
    }
    .form-group {
      margin-bottom: 1.25rem;
    }
    .form-group label {
      display: block;
      font-size: 0.8rem;
      font-weight: 600;
      color: #94a3b8;
      margin-bottom: 0.5rem;
    }
    .input-wrapper {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(248, 250, 252, 0.08);
      border-radius: 12px;
      padding: 0 1rem;
      transition: all 0.2s ease;
    }
    .input-wrapper:focus-within {
      border-color: #f59e0b;
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
    }
    .input-wrapper svg {
      color: #64748b;
      flex-shrink: 0;
    }
    .input-wrapper input {
      flex: 1;
      background: none;
      border: none;
      padding: 0.85rem 0;
      color: #f8fafc;
      font-size: 0.9rem;
      outline: none;
      font-family: inherit;
    }
    .input-wrapper input::placeholder {
      color: #475569;
    }
    .toggle-password {
      background: none;
      border: none;
      cursor: pointer;
      color: #64748b;
      padding: 4px;
      display: flex;
      transition: color 0.2s;
    }
    .toggle-password:hover {
      color: #94a3b8;
    }
    .error-message {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 10px;
      color: #fca5a5;
      font-size: 0.8rem;
      margin-bottom: 1rem;
      animation: shake 0.3s ease;
    }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }
    .login-btn {
      width: 100%;
      padding: 0.85rem;
      border: none;
      border-radius: 12px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #fff;
      font-size: 0.95rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s ease;
      font-family: inherit;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    .login-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(245, 158, 11, 0.35);
    }
    .login-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .login-footer {
      margin-top: 1.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid rgba(248, 250, 252, 0.06);
      text-align: center;
    }
    .login-footer p {
      font-size: 0.75rem;
      color: #64748b;
      margin-bottom: 0.5rem;
    }
    .credentials {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .credentials span {
      font-size: 0.7rem;
      color: #475569;
    }
    .credentials strong {
      color: #94a3b8;
    }
  `]
})
export class LoginComponent {
  correo = '';
  contrasena = '';
  error = signal('');
  loading = signal(false);
  showPassword = signal(false);

  constructor(
    private authService: AuthService,
    private seedService: SeedService,
    private router: Router
  ) {
    this.seedService.inicializar();
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onLogin(): void {
    this.error.set('');
    this.loading.set(true);

    setTimeout(() => {
      const success = this.authService.login(this.correo, this.contrasena);
      if (success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error.set('Credenciales incorrectas. Intente nuevamente.');
      }
      this.loading.set(false);
    }, 600);
  }
}
