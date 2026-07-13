import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="logo">⚡</span>
        <span class="brand-name">TicketFlow</span>
      </div>
      <div class="nav-links">
        <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        <a routerLink="/tickets"   routerLinkActive="active">Tickets</a>
      </div>
      <div class="nav-user">
        <span class="username">{{ auth.getUsername() }}</span>
        <span class="role-badge">{{ auth.getRole() }}</span>
        <button class="btn btn-outline btn-sm" (click)="auth.logout()">Logout</button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 100;
      height: 60px; background: #fff; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; padding: 0 24px; gap: 24px;
      box-shadow: var(--shadow);
    }
    .nav-brand { display: flex; align-items: center; gap: 8px; }
    .logo { font-size: 20px; }
    .brand-name { font-weight: 700; font-size: 16px; color: var(--primary); }
    .nav-links { display: flex; gap: 4px; flex: 1; }
    .nav-links a {
      padding: 6px 14px; border-radius: 8px; font-weight: 500;
      color: var(--text-muted); transition: all .15s;
    }
    .nav-links a:hover, .nav-links a.active {
      background: var(--primary-light); color: var(--primary);
    }
    .nav-user { display: flex; align-items: center; gap: 10px; }
    .username { font-weight: 500; font-size: 13px; }
    .role-badge {
      font-size: 10px; font-weight: 600; padding: 2px 8px;
      border-radius: 9999px; background: var(--primary-light); color: var(--primary);
      text-transform: uppercase;
    }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}
