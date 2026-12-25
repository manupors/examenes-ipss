import { Injectable, computed, signal } from '@angular/core';

export interface RequestMetric {
  method: string;
  host: string;
  path: string;
  status: number | 'cancelada' | 'sin respuesta';
  ms: number;
  attempts: number;
  at: string;
}

/** Últimas solicitudes HTTP medidas por el interceptor. */
@Injectable({ providedIn: 'root' })
export class NetworkMetricsService {
  readonly entries = signal<RequestMetric[]>([]);
  readonly averageMs = computed(() => {
    const done = this.entries().filter((e) => typeof e.status === 'number');
    return done.length ? Math.round(done.reduce((sum, e) => sum + e.ms, 0) / done.length) : 0;
  });

  add(metric: RequestMetric): void {
    this.entries.update((list) => [metric, ...list].slice(0, 30));
  }
}
