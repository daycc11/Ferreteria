import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="top-header">
      <div class="header-left">
        <span class="brand">FERRETERÍA MOLINA // CORE</span>
        <div class="global-search">
          <span class="material-symbols-outlined search-icon">search</span>
          <input type="text" placeholder="GLOBAL SKU SEARCH..." class="search-input" />
        </div>
      </div>
      <div class="header-right">
        <button class="header-btn">
          <span class="material-symbols-outlined">settings</span>
        </button>
        <button class="header-btn">
          <span class="material-symbols-outlined">help_outline</span>
        </button>
        <button class="header-btn notif-btn">
          <span class="material-symbols-outlined">notifications</span>
          <span class="notif-dot"></span>
        </button>
        <div class="header-divider"></div>
        <div class="user-block">
          <div class="user-info-text">
            <span class="user-name">{{ authService.user()?.nombre || 'OPERATOR' }}</span>
            <span class="user-level">{{ authService.isAdmin() ? 'ADMIN AUTH' : 'LEVEL 2 AUTH' }}</span>
          </div>
          <div class="user-avatar">{{ authService.user()?.nombre?.charAt(0) || 'U' }}</div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .top-header {
      position: fixed; top: 0; left: 0; right: 0;
      height: 4rem; z-index: 50;
      background: #111316;
      border-bottom: 1px solid rgba(90, 65, 54, 0.15);
      display: flex; justify-content: space-between; align-items: center;
      padding: 0 1.5rem;
    }
    .header-left { display: flex; align-items: center; gap: 2rem; }
    .brand {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.05rem; font-weight: 700;
      letter-spacing: -0.03em;
      color: #ffb693;
      text-transform: uppercase;
    }
    .global-search {
      display: flex; align-items: center; gap: 0.5rem;
      background: #1e2023; border: 1px solid rgba(90, 65, 54, 0.1);
      border-radius: 4px; padding: 0.4rem 0.75rem;
    }
    .search-icon { font-size: 1rem; color: rgba(226, 226, 230, 0.4); }
    .search-input {
      background: transparent; border: none; outline: none;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.7rem; letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #e2e2e6; width: 220px;
    }
    .search-input::placeholder { color: rgba(226, 226, 230, 0.25); }
    .header-right { display: flex; align-items: center; gap: 0.25rem; }
    .header-btn {
      padding: 0.5rem; border: none; background: transparent;
      color: rgba(226, 226, 230, 0.5); cursor: pointer;
      transition: all 0.2s;
    }
    .header-btn:hover { color: #e2e2e6; background: #333538; }
    .notif-btn { position: relative; }
    .notif-dot {
      position: absolute; top: 8px; right: 8px;
      width: 6px; height: 6px;
      background: #ff6b00; border-radius: 50%;
      border: 1px solid #111316;
    }
    .header-divider {
      width: 1px; height: 24px;
      background: rgba(90, 65, 54, 0.2);
      margin: 0 0.75rem;
    }
    .user-block { display: flex; align-items: center; gap: 0.75rem; }
    .user-info-text { display: flex; flex-direction: column; align-items: flex-end; }
    .user-name {
      font-size: 0.7rem; font-weight: 700; color: #e2e2e6;
      font-family: 'Space Grotesk', sans-serif;
    }
    .user-level {
      font-size: 0.55rem; color: #ff6b00;
      text-transform: uppercase; letter-spacing: 0.05em;
    }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: #282a2d; border: 1px solid rgba(255, 182, 147, 0.3);
      display: flex; align-items: center; justify-content: center;
      color: #ffb693; font-weight: 700; font-size: 0.75rem;
      font-family: 'Space Grotesk', sans-serif;
    }
  `]
})
export class HeaderComponent {
  constructor(public authService: AuthService) {}
}
