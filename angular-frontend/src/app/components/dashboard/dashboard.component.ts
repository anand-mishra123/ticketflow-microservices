import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketService } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';
import { Ticket } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Welcome back, {{ auth.getUsername() }} 👋</h2>
          <p class="text-muted">Here's what's happening today</p>
        </div>
        <a routerLink="/tickets" class="btn btn-primary">+ New Ticket</a>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card card">
          <div class="stat-icon" style="background:#dbeafe;color:#1d4ed8">🎫</div>
          <div>
            <div class="stat-value">{{ getCount('OPEN') }}</div>
            <div class="stat-label">Open Tickets</div>
          </div>
        </div>
        <div class="stat-card card">
          <div class="stat-icon" style="background:#fef3c7;color:#92400e">⏳</div>
          <div>
            <div class="stat-value">{{ getCount('IN_PROGRESS') }}</div>
            <div class="stat-label">In Progress</div>
          </div>
        </div>
        <div class="stat-card card">
          <div class="stat-icon" style="background:#d1fae5;color:#065f46">✅</div>
          <div>
            <div class="stat-value">{{ getCount('RESOLVED') }}</div>
            <div class="stat-label">Resolved</div>
          </div>
        </div>
        <div class="stat-card card">
          <div class="stat-icon" style="background:#fef2f2;color:#991b1b">🚨</div>
          <div>
            <div class="stat-value">{{ getCritical() }}</div>
            <div class="stat-label">Critical Priority</div>
          </div>
        </div>
      </div>

      <!-- Recent Tickets -->
      <div class="card mt-4">
        <div class="flex justify-between items-center" style="margin-bottom:16px">
          <h3 style="font-size:15px;font-weight:600">Recent Tickets</h3>
          <a routerLink="/tickets" class="text-sm" style="color:var(--primary)">View all →</a>
        </div>

        <div *ngIf="loading" style="text-align:center;padding:24px">
          <span class="spinner"></span>
        </div>

        <table *ngIf="!loading" class="table">
          <thead>
            <tr>
              <th>#ID</th>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of tickets.slice(0, 8)">
              <td class="text-muted">#{{ t.id }}</td>
              <td style="font-weight:500">{{ t.title }}</td>
              <td><span class="badge badge-{{ t.priority.toLowerCase() }}">{{ t.priority }}</span></td>
              <td><span class="badge badge-{{ t.status.toLowerCase() }}">{{ t.status }}</span></td>
              <td class="text-muted text-sm">{{ t.createdAt | date:'MMM d, y' }}</td>
            </tr>
            <tr *ngIf="tickets.length === 0">
              <td colspan="5" style="text-align:center;padding:32px;color:var(--text-muted)">
                No tickets yet. <a routerLink="/tickets">Create one →</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1100px; margin: auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .page-header h2 { font-size: 22px; font-weight: 700; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
    .stat-card { display: flex; align-items: center; gap: 16px; }
    .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
    .stat-value { font-size: 28px; font-weight: 700; line-height: 1; }
    .stat-label { font-size: 12px; color: var(--text-muted); margin-top: 4px; }
  `]
})
export class DashboardComponent implements OnInit {
  tickets: Ticket[] = [];
  loading = true;

  constructor(public auth: AuthService, private ticketService: TicketService) {}

  ngOnInit(): void {
    this.ticketService.getAll().subscribe({
      next: data => { this.tickets = data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  getCount(status: string): number {
    return this.tickets.filter(t => t.status === status).length;
  }

  getCritical(): number {
    return this.tickets.filter(t => t.priority === 'CRITICAL').length;
  }
}
