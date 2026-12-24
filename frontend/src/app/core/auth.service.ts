import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';

import type { AuthResponse, User } from './models';
import { StorageService } from './storage.service';

const TOKEN_KEY = 'harbor.token';
const USER_KEY = 'harbor.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);

  private readonly userSignal = signal<User | null>(null);
  private readonly tokenSignal = signal<string | null>(null);
  private restored = false;

  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenSignal() !== null);
  readonly isAdmin = computed(() => this.userSignal()?.role === 'admin');

  async restore(): Promise<void> {
    if (this.restored) {
      return;
    }
    const [token, user] = await Promise.all([this.storage.get(TOKEN_KEY), this.storage.getJson<User>(USER_KEY)]);
    if (token && user) {
      this.tokenSignal.set(token);
      this.userSignal.set(user);
      try {
        const me = await firstValueFrom(this.http.get<{ user: User }>(`${environment.apiUrl}/api/auth/me`));
        this.userSignal.set(me.user);
        await this.storage.setJson(USER_KEY, me.user);
      } catch {
        await this.clearSession();
      }
    }
    this.restored = true;
  }

  async signup(username: string, password: string): Promise<User> {
    const response = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/api/auth/signup`, { username, password }),
    );
    await this.persist(response);
    return response.user;
  }

  async login(username: string, password: string): Promise<User> {
    const response = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/api/auth/login`, { username, password }),
    );
    await this.persist(response);
    return response.user;
  }

  async logout(redirect = true): Promise<void> {
    await this.clearSession();
    if (redirect) {
      await this.router.navigateByUrl('/login');
    }
  }

  private async persist(response: AuthResponse): Promise<void> {
    this.tokenSignal.set(response.token);
    this.userSignal.set(response.user);
    await this.storage.set(TOKEN_KEY, response.token);
    await this.storage.setJson(USER_KEY, response.user);
  }

  private async clearSession(): Promise<void> {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    await this.storage.remove(TOKEN_KEY);
    await this.storage.remove(USER_KEY);
  }
}
