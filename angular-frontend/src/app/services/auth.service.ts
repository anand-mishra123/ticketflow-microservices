import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/models';

/**
 * AUTH SERVICE
 * Handles login, register, logout and JWT token storage.
 * Token stored in localStorage → attached to every request via AuthInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly API = `${environment.apiUrl}/auth`;
  private _isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(req: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/login`, req).pipe(
      tap(res => this.saveSession(res))
    );
  }

  register(req: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/register`, req).pipe(
      tap(res => this.saveSession(res))
    );
  }

  logout(): void {
    localStorage.clear();
    this._isLoggedIn$.next(false);
    this.router.navigate(['/login']);
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem('token', res.accessToken);
    localStorage.setItem('username', res.username);
    localStorage.setItem('email', res.email);
    localStorage.setItem('role', res.role);
    this._isLoggedIn$.next(true);
  }

  getToken(): string | null { return localStorage.getItem('token'); }
  getUsername(): string     { return localStorage.getItem('username') || ''; }
  getEmail(): string        { return localStorage.getItem('email') || ''; }
  getRole(): string         { return localStorage.getItem('role') || ''; }
  private hasToken(): boolean { return !!localStorage.getItem('token'); }
  isLoggedIn(): boolean { return this.hasToken(); }
}
