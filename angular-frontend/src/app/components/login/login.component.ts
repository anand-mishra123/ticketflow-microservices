import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-card card">

        <div class="auth-header">
          <span class="auth-logo">⚡</span>
          <h1>TicketFlow</h1>
          <p class="text-muted">Microservices Ticket Management</p>
        </div>

        <!-- Tab Switch -->
        <div class="tab-row">
          <button class="tab" [class.active]="mode === 'login'" (click)="switchMode('login')">Login</button>
          <button class="tab" [class.active]="mode === 'register'" (click)="switchMode('register')">Register</button>
        </div>

        <div *ngIf="error" class="alert alert-error">{{ error }}</div>
        <div *ngIf="success" class="alert alert-success">{{ success }}</div>

        <!-- LOGIN FORM -->
        <form *ngIf="mode === 'login'" (ngSubmit)="onLogin()" autocomplete="off">
          <div class="form-group">
            <label>Email</label>
            <input class="form-control" type="email" [(ngModel)]="email"
              name="login_email" placeholder="you@example.com"
              autocomplete="new-email" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input class="form-control" type="password" [(ngModel)]="password"
              name="login_password" placeholder="••••••••"
              autocomplete="new-password" required />
          </div>
          <button class="btn btn-primary w-full" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
          <p class="mt-2 text-sm text-muted" style="text-align:center">
            Don't have an account?
            <a href="#" (click)="$event.preventDefault(); switchMode('register')">Register here</a>
          </p>
        </form>

        <!-- REGISTER FORM -->
        <form *ngIf="mode === 'register'" (ngSubmit)="onRegister()" autocomplete="off">
          <div class="form-group">
            <label>Username</label>
            <input class="form-control" [(ngModel)]="username"
              name="reg_username" placeholder="johndoe"
              autocomplete="off" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input class="form-control" type="email" [(ngModel)]="email"
              name="reg_email" placeholder="you@example.com"
              autocomplete="off" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input class="form-control" type="password" [(ngModel)]="password"
              name="reg_password" placeholder="Min. 6 characters"
              autocomplete="new-password" required />
          </div>
          <button class="btn btn-primary w-full" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
          <p class="mt-2 text-sm text-muted" style="text-align:center">
            Already have an account?
            <a href="#" (click)="$event.preventDefault(); switchMode('login')">Login here</a>
          </p>
        </form>

      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; display: flex;
      align-items: center; justify-content: center;
      background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
      padding: 24px;
    }
    .auth-card { width: 100%; max-width: 400px; padding: 32px; }
    .auth-header { text-align: center; margin-bottom: 24px; }
    .auth-logo { font-size: 36px; }
    .auth-header h1 { font-size: 24px; font-weight: 700; color: var(--primary); margin: 8px 0 4px; }
    .tab-row { display: flex; gap: 4px; background: var(--bg); border-radius: 8px; padding: 4px; margin-bottom: 20px; }
    .tab {
      flex: 1; padding: 8px; border: none; background: transparent;
      border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 13px;
      color: var(--text-muted); transition: all .15s;
    }
    .tab.active { background: #fff; color: var(--primary); box-shadow: var(--shadow); }
  `]
})
export class LoginComponent {
  mode: 'login' | 'register' = 'login';
  email = ''; password = ''; username = '';
  loading = false; error = ''; success = '';

  constructor(private auth: AuthService, private router: Router) {}

  switchMode(m: 'login' | 'register'): void {
    this.mode = m;
    // Clear all fields and messages on tab switch
    this.email = '';
    this.password = '';
    this.username = '';
    this.error = '';
    this.success = '';
  }

  onLogin(): void {
    if (!this.email || !this.password) {
      this.error = 'Please enter email and password.';
      return;
    }
    this.loading = true; this.error = '';
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        const msg = err.error?.message || '';
        if (err.status === 401 || msg.toLowerCase().includes('invalid')) {
          this.error = 'Invalid email or password. Please try again.';
        } else if (err.status === 0) {
          this.error = 'Cannot connect to server. Is Docker running?';
        } else {
          this.error = msg || 'Login failed. Please try again.';
        }
        this.loading = false;
      }
    });
  }

  onRegister(): void {
    if (!this.username || !this.email || !this.password) {
      this.error = 'All fields are required.';
      return;
    }
    if (!this.email.includes('@') || !this.email.includes('.')) {
      this.error = 'Please enter a valid email address (e.g. you@gmail.com).';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters.';
      return;
    }
    this.loading = true; this.error = '';
    this.auth.register({ username: this.username, email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        const msg = err.error?.message || '';
        if (err.status === 0) {
          this.error = 'Cannot connect to server. Is Docker running?';
        } else if (msg.toLowerCase().includes('email already')) {
          this.error = 'This email is already registered. Please login instead.';
        } else if (err.status === 400) {
          this.error = msg || 'Invalid data. Check your inputs.';
        } else {
          this.error = msg || 'Registration failed. Please try again.';
        }
        this.loading = false;
      }
    });
  }
}
