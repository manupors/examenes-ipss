import { HttpErrorResponse, HttpEventType, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TimeoutError, catchError, finalize, retry, tap, throwError, timeout, timer } from 'rxjs';
import { NetworkMetricsService } from '../services/network-metrics.service';

const TIMEOUT_MS = 10_000;
const MAX_RETRIES = 2;

export type ApiErrorKind = 'offline' | 'timeout' | 'client' | 'server';

export class ApiError extends Error {
  constructor(readonly kind: ApiErrorKind, readonly status: number, message: string) {
    super(message);
  }
  /** true: puede funcionar más tarde sin cambiar la solicitud. */
  get transient(): boolean {
    return this.kind !== 'client';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof TimeoutError) {
    return new ApiError('timeout', 0, 'El servidor tardó demasiado en responder.');
  }
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return new ApiError('offline', 0, 'No hay conexión con el servidor.');
    if (error.status >= 500 || error.status === 429 || error.status === 408) {
      return new ApiError('server', error.status, `El servicio no está disponible (${error.status}).`);
    }
    if (error.status === 404) return new ApiError('client', 404, 'El reporte ya no existe en el servidor.');
    return new ApiError('client', error.status, `El servidor rechazó los datos (${error.status}).`);
  }
  return new ApiError('server', 0, 'Ocurrió un error inesperado de comunicación.');
}

/** Cliente centralizado: cabecera común, timeout, reintentos, medición y errores uniformes. */
export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const metrics = inject(NetworkMetricsService);
  const started = performance.now();
  const url = new URL(req.urlWithParams);
  let attempts = 1;
  let status: number | 'cancelada' | 'sin respuesta' = 'cancelada';

  return next(req.clone({ setHeaders: { Accept: 'application/json' } })).pipe(
    timeout(TIMEOUT_MS),
    retry({
      count: MAX_RETRIES,
      delay: (error, retryCount) => {
        const apiError = toApiError(error);
        // Solo GET: repetir un POST podría duplicar el reporte.
        if (req.method !== 'GET' || !apiError.transient || !navigator.onLine) return throwError(() => error);
        attempts = retryCount + 1;
        return timer(400 * 2 ** (retryCount - 1));
      },
    }),
    tap((event) => {
      if (event.type === HttpEventType.Response) status = event.status;
    }),
    catchError((error) => {
      const apiError = toApiError(error);
      status = apiError.status || 'sin respuesta';
      return throwError(() => apiError);
    }),
    finalize(() =>
      metrics.add({
        method: req.method, host: url.host, path: url.pathname + url.search, status,
        ms: Math.round(performance.now() - started), attempts, at: new Date().toISOString(),
      }),
    ),
  );
};
