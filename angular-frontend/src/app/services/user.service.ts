import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UserService {

  private readonly API = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<User[]>      { return this.http.get<User[]>(this.API); }
  getById(id: number): Observable<User> { return this.http.get<User>(`${this.API}/${id}`); }
  getMe(): Observable<User>         { return this.http.get<User>(`${this.API}/me`); }
  update(id: number, u: Partial<User>): Observable<User> { return this.http.put<User>(`${this.API}/${id}`, u); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.API}/${id}`); }
}
