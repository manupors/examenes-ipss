import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, switchMap, tap, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GeoPoint, Weather } from '../models/report.model';

interface NominatimDto {
  display_name?: string;
  address?: Record<string, string>;
}
interface OpenMeteoDto {
  current?: { temperature_2m: number; weather_code: number };
}
export interface LocationInfo {
  address?: string;
  weather?: Weather;
}

/** Enriquece coordenadas con dirección (Nominatim) y clima (Open-Meteo). */
@Injectable({ providedIn: 'root' })
export class LocationInfoService {
  private readonly http = inject(HttpClient);
  private readonly addressCache = new Map<string, string>();
  private nextAddressCall = 0;

  /** Nunca falla: si un servicio no responde, ese dato queda vacío y el reporte se guarda igual. */
  lookup(point: GeoPoint): Observable<LocationInfo> {
    return forkJoin({ address: this.address(point), weather: this.weather(point) });
  }

  private address(point: GeoPoint): Observable<string | undefined> {
    // 4 decimales equivalen a unos 11 m: evita consultar dos veces la misma esquina.
    const key = `${point.lat.toFixed(4)},${point.lng.toFixed(4)}`;
    const cached = this.addressCache.get(key);
    if (cached) return of(cached);
    const params = { format: 'jsonv2', lat: point.lat, lon: point.lng, zoom: 18, 'accept-language': 'es' };
    // La política de Nominatim permite como máximo una consulta por segundo.
    const wait = Math.max(0, this.nextAddressCall - Date.now());
    this.nextAddressCall = Date.now() + wait + 1_100;
    return timer(wait).pipe(
      switchMap(() => this.http.get<NominatimDto>(environment.geocodingUrl, { params })),
      map((dto) => this.shortAddress(dto)),
      tap((address) => address && this.addressCache.set(key, address)),
      catchError(() => of(undefined)),
    );
  }

  private weather(point: GeoPoint): Observable<Weather | undefined> {
    const params = { latitude: point.lat, longitude: point.lng, current: 'temperature_2m,weather_code' };
    return this.http.get<OpenMeteoDto>(environment.weatherUrl, { params }).pipe(
      map(({ current }) =>
        current && { temperature: Math.round(current.temperature_2m), condition: this.condition(current.weather_code) }),
      catchError(() => of(undefined)),
    );
  }

  private shortAddress(dto: NominatimDto): string | undefined {
    const a = dto.address ?? {};
    const street = [a['road'], a['house_number']].filter(Boolean).join(' ');
    const town = a['city_district'] ?? a['suburb'] ?? a['town'] ?? a['city'] ?? a['village'];
    return [street, town].filter(Boolean).join(', ') || dto.display_name;
  }

  /** Códigos WMO que entrega Open-Meteo. */
  private condition(code: number): string {
    if (code <= 1) return 'Despejado';
    if (code <= 3) return 'Nublado';
    if (code <= 48) return 'Niebla';
    if (code <= 67 || (code >= 80 && code <= 82)) return 'Lluvia';
    if (code <= 77 || code === 85 || code === 86) return 'Nieve';
    return 'Tormenta';
  }
}
