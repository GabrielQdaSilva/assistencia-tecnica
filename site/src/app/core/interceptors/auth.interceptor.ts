import { inject } from '@angular/core';
import { HttpEvent, HttpHandlerFn, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { AuthService } from '../services/auth.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

/**
 * JWT Auth Interceptor
 * - Adds Authorization header with access token
 * - Handles 401 by refreshing token automatically
 * - Queues requests during token refresh
 */
export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  const auth = inject(AuthService);
  const accessToken = auth.getAccessToken();

  // Skip auth for login/refresh endpoints
  const skipAuth = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');

  let headers = req.headers;
  if (!skipAuth && accessToken) {
    headers = headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const authReq = req.clone({ headers });

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      // If 401 and not already refreshing, try to refresh token
      if (err.status === 401 && !skipAuth && !req.url.includes('/auth/refresh') && accessToken) {
        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          return auth.refreshToken().pipe(
            switchMap((response: any) => {
              isRefreshing = false;
              const newToken = response.accessToken;
              refreshTokenSubject.next(newToken);

              // Retry original request with new token
              const retryReq = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${newToken}`)
              });
              return next(retryReq);
            }),
            catchError((refreshErr) => {
              isRefreshing = false;
              auth.logout();
              return throwError(() => new Error('Sessão expirada. Faça login novamente.'));
            })
          );
        } else {
          // Wait for refresh to complete
          return refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap(token => {
              const retryReq = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${token}`)
              });
              return next(retryReq);
            })
          );
        }
      }

      // Handle other errors
      if (err.status === 403) {
        auth.logout();
        return throwError(() => new Error('Acesso negado. Você não tem permissão para esta ação.'));
      }
      if (err.status === 0) {
        return throwError(() => new Error('Não foi possível conectar à API. Verifique se o backend está rodando.'));
      }

      return throwError(() => err);
    })
  );
}
