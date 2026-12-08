import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, of, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  Funcionario
} from '../types/api';

export type Papel = 'funcionario' | 'cliente' | 'gerente' | 'atendente';

export interface AuthUser {
  id: number;
  nome: string;
  papel: Papel;
  cargo?: string;
  email?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  private accessTokenSubject = new BehaviorSubject<string | null>(null);
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  user$ = this.userSubject.asObservable();
  accessToken$ = this.accessTokenSubject.asObservable();
  refreshToken$ = this.refreshTokenSubject.asObservable();

  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_KEY = 'refresh_token';
  private readonly USER_KEY = 'auth_user';

  private tentativasFalhas = 0;

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const accessToken = localStorage.getItem(this.TOKEN_KEY);
    const refreshToken = localStorage.getItem(this.REFRESH_KEY);
    const user = localStorage.getItem(this.USER_KEY);

    if (accessToken) this.accessTokenSubject.next(accessToken);
    if (refreshToken) this.refreshTokenSubject.next(refreshToken);
    if (user) {
      try {
        this.userSubject.next(JSON.parse(user));
      } catch {
        this.clearStorage();
      }
    }
  }

  private clearStorage(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  getAccessToken(): string | null {
    return this.accessTokenSubject.value;
  }

  getRefreshToken(): string | null {
    return this.refreshTokenSubject.value;
  }

  getUser(): AuthUser | null {
    return this.userSubject.value;
  }

  isLoggedIn(): boolean {
    return this.userSubject.value !== null && this.accessTokenSubject.value !== null;
  }

  isCliente(): boolean {
    return this.userSubject.value?.papel === 'cliente';
  }

  isFuncionario(): boolean {
    return this.userSubject.value?.papel === 'funcionario';
  }

  isGerente(): boolean {
    return this.userSubject.value?.papel === 'gerente';
  }

  isAtendente(): boolean {
    return this.userSubject.value?.papel === 'atendente';
  }

  isFuncionarioOuGerenteOuAtendente(): boolean {
    const p = this.userSubject.value?.papel;
    return p === 'funcionario' || p === 'gerente' || p === 'atendente';
  }

  getAttemptsRestantes(): number {
    return Math.max(0, 5 - this.tentativasFalhas);
  }

  /** Login funcionário via JWT */
  loginFuncionario(email: string, senha: string): Observable<AuthUser | null> {
    const payload: LoginRequest = { email, senha };
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap(response => this.setSession(response)),
      catchError((error) => {
        this.tentativasFalhas++;
        this.clearStorage();
        this.userSubject.next(null);
        // Re-throw error so callers can handle it (e.g., show 401 message)
        return throwError(() => error);
      }),
      map(response => this.mapUserFromResponse(response!))
    );
  }

  /** Login cliente - backend usa mesma endpoint */
  loginCliente(email: string, senha: string): Observable<AuthUser | null> {
    return this.loginFuncionario(email, senha);
  }

  /** Refresh access token */
  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const payload: RefreshTokenRequest = { refreshToken };
    return this.http.post<RefreshTokenResponse>(`${environment.apiUrl}/auth/refresh`, payload).pipe(
      tap(response => {
        this.accessTokenSubject.next(response.accessToken);
        this.refreshTokenSubject.next(response.refreshToken);
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
        localStorage.setItem(this.REFRESH_KEY, response.refreshToken);
      })
    );
  }

  /** Get current user profile */
  me(): Observable<Funcionario> {
    return this.http.get<Funcionario>(`${environment.apiUrl}/auth/me`);
  }

  private setSession(response: LoginResponse): void {
    this.tentativasFalhas = 0;
    this.accessTokenSubject.next(response.accessToken);
    this.refreshTokenSubject.next(response.refreshToken);
    localStorage.setItem(this.TOKEN_KEY, response.accessToken);
    localStorage.setItem(this.REFRESH_KEY, response.refreshToken);
  }

  private mapUserFromResponse(response: LoginResponse): AuthUser {
    const cargo = response.user.cargo?.toLowerCase();
    let papel: Papel = 'funcionario';
    if (cargo === 'gerente') papel = 'gerente';
    else if (cargo === 'atendente') papel = 'atendente';
    
    const user: AuthUser = {
      id: response.user.id,
      nome: response.user.nome,
      papel: papel,
      cargo: response.user.cargo,
      email: response.user.email
    };
    this.userSubject.next(user);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    return user;
  }

  logout(): void {
    this.clearStorage();
    this.userSubject.next(null);
    this.accessTokenSubject.next(null);
    this.refreshTokenSubject.next(null);
  }
}