import { inject } from '@angular/core';
import { HttpEvent, HttpHandlerFn, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Interceptor HTTP global.
 * - Adiciona o token Bearer ao usuário autenticado (quando existir).
 * - Trata erros 401/403 fazendo logout automático.
 * - Padroniza erros de rede para o toast do componente que originou a chamada.
 */
export function errorInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  const auth = inject(AuthService);
  const user = auth.getUser();

  // Anexa o token Bearer quando houver usuário autenticado.
  // O backend aceita qualquer valor Bearer para escritas; aqui apenas sinalizamos intenção.
  let headers = req.headers;
  if (user) {
    headers = headers.set('Authorization', `Bearer usuario-${user.id}`);
  }

  const authReq = req.clone({ headers });

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 || err.status === 403) {
        auth.logout();
        return throwError(() => new Error('Sessão expirada. Faça login novamente.'));
      }
      if (err.status === 0) {
        return throwError(() => new Error('Não foi possível conectar à API. Verifique se o backend está rodando.'));
      }
      return throwError(() => err);
    })
  );
}
