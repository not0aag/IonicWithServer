import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let auth: AuthService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        StorageService,
        AuthService,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    auth = TestBed.inject(AuthService);
    localStorage.clear();

    const login = auth.login('admin', 'Admin123!');
    http.expectOne('http://localhost:8887/api/auth/login').flush({
      message: 'Login successful',
      token: 'admin-token',
      user: { id: 1, username: 'admin', role: 'admin', createdAt: '2026-01-01' },
    });
    await login;
  });

  afterEach(() => {
    http.verify();
  });

  it('attaches the bearer token', () => {
    client.get('http://localhost:8887/api/orders').subscribe();
    const req = http.expectOne('http://localhost:8887/api/orders');
    expect(req.request.headers.get('Authorization')).toBe('Bearer admin-token');
    req.flush([]);
  });
});
