/**
 * HTTP Interceptor to strip /api/ prefix from requests
 * because json-server serves data at root path
 */
import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Strips /api/ prefix from requests since json-server serves at root
 */
export function apiPrefixInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  let url = req.url;
  
  // Strip /api/ prefix if present since json-server serves at root
  if (url.startsWith('/api/')) {
    url = url.substring(5); // Remove '/api/' prefix
  }

  const newReq = req.clone({ url });
  return next(newReq);
}