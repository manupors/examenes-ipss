import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { withExample } from '../data/example-reports';
import { ApiError } from '../interceptors/http.interceptor';
import { fromDto, toDto } from '../models/report.mapper';
import { Report, ReportDto } from '../models/report.model';

/** CRUD remoto de reportes. Es la única clase que conoce la URL y el formato JSON. */
@Injectable({ providedIn: 'root' })
export class ReportApiService {
  private readonly http = inject(HttpClient);
  private readonly config = environment.reportsApi;

  list(page: number, limit: number, search = ''): Observable<Report[]> {
    let params = new HttpParams({ fromObject: this.config.extraParams })
      .set(this.config.pageParam, page)
      .set(this.config.limitParam, limit);
    if (search) params = params.set(this.config.searchParam, search);
    return this.http.get<ReportDto[]>(this.config.url, { params }).pipe(
      map((items) => items.map((dto) => fromDto(this.config.spanishExamples ? withExample(dto) : dto))),
      // MockAPI responde 404 cuando un filtro no tiene coincidencias.
      catchError((e: ApiError) => (e.status === 404 ? of([]) : throwError(() => e))),
    );
  }

  create(report: Report): Observable<Report> {
    return this.http.post<ReportDto>(this.config.url, toDto(report)).pipe(map(fromDto));
  }

  /** PATCH: MockAPI y JSONPlaceholder lo aceptan para actualizaciones parciales. */
  update(remoteId: string, report: Report): Observable<Report> {
    return this.http.patch<ReportDto>(`${this.config.url}/${remoteId}`, toDto(report)).pipe(
      map((dto) => fromDto({ id: remoteId, ...dto })),
    );
  }

  remove(remoteId: string): Observable<void> {
    return this.http.delete(`${this.config.url}/${remoteId}`).pipe(
      map(() => undefined),
      // Si ya no existe, el objetivo está cumplido.
      catchError((e: ApiError) => (e.status === 404 ? of(undefined) : throwError(() => e))),
    );
  }
}
