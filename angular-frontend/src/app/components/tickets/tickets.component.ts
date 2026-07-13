import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket.service';
import { Ticket, CreateTicketRequest, UpdateTicketRequest } from '../../models/models';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Tickets</h2>
          <p class="text-muted">Manage and track all support tickets</p>
        </div>
        <button class="btn btn-primary" (click)="openCreate()">+ New Ticket</button>
      </div>

      <!-- Filters -->
      <div class="filters card" style="margin-bottom:16px;padding:12px 16px">
        <div class="flex gap-3 items-center flex-wrap">
          <select class="form-control" style="width:auto" [(ngModel)]="filterStatus" (change)="applyFilter()">
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <select class="form-control" style="width:auto" [(ngModel)]="filterPriority" (change)="applyFilter()">
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
          <input class="form-control" style="width:220px" placeholder="Search tickets..."
            [(ngModel)]="searchQuery" (input)="applyFilter()" />
          <span class="text-muted text-sm">{{ filtered.length }} tickets</span>
        </div>
      </div>

      <!-- Ticket Table -->
      <div class="card">
        <div *ngIf="loading" style="text-align:center;padding:40px"><span class="spinner"></span></div>

        <table *ngIf="!loading" class="table">
          <thead>
            <tr>
              <th>#</th><th>Title</th><th>Description</th>
              <th>Priority</th><th>Status</th><th>Created</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of filtered">
              <td class="text-muted">#{{ t.id }}</td>
              <td style="font-weight:500;max-width:180px">{{ t.title }}</td>
              <td class="text-muted text-sm" style="max-width:200px">
                {{ (t.description || '') | slice:0:60 }}{{ (t.description || '').length > 60 ? '...' : '' }}
              </td>
              <td><span class="badge badge-{{ t.priority.toLowerCase() }}">{{ t.priority }}</span></td>
              <td><span class="badge badge-{{ t.status.toLowerCase().replace('_','-') }}">{{ t.status }}</span></td>
              <td class="text-muted text-sm">{{ t.createdAt | date:'MMM d' }}</td>
              <td>
                <div class="flex gap-2">
                  <button class="btn btn-outline btn-sm" (click)="openEdit(t)">Edit</button>
                  <button class="btn btn-danger btn-sm" (click)="deleteTicket(t.id)">Del</button>
                </div>
              </td>
            </tr>
            <tr *ngIf="filtered.length === 0 && !loading">
              <td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted)">
                No tickets found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL OVERLAY -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-box card" (click)="$event.stopPropagation()">
        <div class="flex justify-between items-center" style="margin-bottom:20px">
          <h3 style="font-size:16px;font-weight:600">
            {{ editMode ? 'Edit Ticket #' + editId : 'Create New Ticket' }}
          </h3>
          <button style="border:none;background:none;font-size:20px;cursor:pointer;color:var(--text-muted)" (click)="closeModal()">×</button>
        </div>

        <div *ngIf="modalError" class="alert alert-error">{{ modalError }}</div>

        <div class="form-group">
          <label>Title *</label>
          <input class="form-control" [(ngModel)]="form.title" placeholder="Brief issue title" />
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea class="form-control" [(ngModel)]="form.description" rows="3"
            placeholder="Describe the issue in detail..."></textarea>
        </div>
        <div class="form-group">
          <label>Priority</label>
          <select class="form-control" [(ngModel)]="form.priority">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
        <div class="form-group" *ngIf="editMode">
          <label>Status</label>
          <select class="form-control" [(ngModel)]="form.status">
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <div class="flex gap-2 justify-between mt-4">
          <button class="btn btn-outline" (click)="closeModal()">Cancel</button>
          <button class="btn btn-primary" (click)="saveTicket()" [disabled]="saving">
            <span *ngIf="saving" class="spinner"></span>
            {{ saving ? 'Saving...' : (editMode ? 'Update Ticket' : 'Create Ticket') }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1200px; margin: auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
    .page-header h2 { font-size: 22px; font-weight: 700; }
    .filters { display: flex; align-items: center; }
    .flex-wrap { flex-wrap: wrap; }
    textarea.form-control { resize: vertical; }

    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,.4);
      display: flex; align-items: center; justify-content: center; z-index: 200;
    }
    .modal-box { width: 100%; max-width: 480px; padding: 28px; }
  `]
})
export class TicketsComponent implements OnInit {
  tickets: Ticket[] = [];
  filtered: Ticket[] = [];
  loading = true;

  filterStatus = '';
  filterPriority = '';
  searchQuery = '';

  showModal = false;
  editMode = false;
  editId: number | null = null;
  saving = false;
  modalError = '';

  form: any = { title: '', description: '', priority: 'MEDIUM', status: 'OPEN' };

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void { this.loadTickets(); }

  loadTickets(): void {
    this.loading = true;
    this.ticketService.getAll().subscribe({
      next: data => {
        this.tickets = data;
        this.applyFilter();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  applyFilter(): void {
    this.filtered = this.tickets.filter(t => {
      const matchStatus   = !this.filterStatus   || t.status === this.filterStatus;
      const matchPriority = !this.filterPriority || t.priority === this.filterPriority;
      const matchSearch   = !this.searchQuery    ||
        t.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchStatus && matchPriority && matchSearch;
    });
  }

  openCreate(): void {
    this.editMode = false; this.editId = null; this.modalError = '';
    this.form = { title: '', description: '', priority: 'MEDIUM', status: 'OPEN' };
    this.showModal = true;
  }

  openEdit(t: Ticket): void {
    this.editMode = true; this.editId = t.id; this.modalError = '';
    this.form = { title: t.title, description: t.description, priority: t.priority, status: t.status };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  saveTicket(): void {
    if (!this.form.title.trim()) { this.modalError = 'Title is required'; return; }
    this.saving = true; this.modalError = '';

    const obs = this.editMode
      ? this.ticketService.update(this.editId!, this.form as UpdateTicketRequest)
      : this.ticketService.create(this.form as CreateTicketRequest);

    obs.subscribe({
      next: () => { this.saving = false; this.closeModal(); this.loadTickets(); },
      error: err => {
        this.modalError = err.error?.message || 'Failed to save ticket';
        this.saving = false;
      }
    });
  }

  deleteTicket(id: number): void {
    if (!confirm('Delete this ticket?')) return;
    this.ticketService.delete(id).subscribe({
      next: () => this.loadTickets(),
      error: err => alert('Delete failed: ' + (err.error?.message || err.message))
    });
  }
}
