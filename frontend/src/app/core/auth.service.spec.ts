import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), StorageService, AuthService],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    http.verify();
  });

  it('logs in and stores the session', async () => {
    const pending = auth.login('shopper', 'Shopper123!');
    const req = http.expectOne('http://localhost:8887/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({
      message: 'Login successful',
      token: 'jwt-token',
      user: { id: 2, username: 'shopper', role: 'user', createdAt: '2026-01-01' },
    });

    const user = await pending;
    expect(user.username).toBe('shopper');
    expect(auth.token()).toBe('jwt-token');
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isAdmin()).toBe(false);
  });

  it('signs up a new user', async () => {
    const pending = auth.signup('new_user', 'Password1');
    const req = http.expectOne('http://localhost:8887/api/auth/signup');
    req.flush({
      message: 'User created successfully',
      token: 'signup-token',
      user: { id: 3, username: 'new_user', role: 'user', createdAt: '2026-01-01' },
    });
    await pending;
    expect(auth.user()?.username).toBe('new_user');
  });
});
