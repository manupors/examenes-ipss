import {
  CATEGORY, PRIORITY, Report, ReportCategory, ReportDto, ReportPriority, ReportStatus, STATUS,
} from './report.model';

const known = <T extends string>(value: string | undefined, dict: Record<T, unknown>, fallback: T): T =>
  value !== undefined && value in dict ? (value as T) : fallback;

/** JSON de la API -> modelo de la app, con valores seguros si falta algún campo. */
export function fromDto(dto: ReportDto): Report {
  const remoteId = String(dto.id);
  return {
    id: dto.clientId ?? `remote-${remoteId}`,
    remoteId,
    title: dto.title ?? 'Sin título',
    description: dto.description ?? dto.body ?? '',
    category: known<ReportCategory>(dto.category, CATEGORY, 'otro'),
    priority: known<ReportPriority>(dto.priority, PRIORITY, 'media'),
    status: known<ReportStatus>(dto.status, STATUS, 'pendiente'),
    thumb: dto.photo,
    location: dto.location,
    address: dto.address,
    weather: dto.weather,
    createdAt: dto.createdAt ?? '', // sin fecha conocida: queda al final de la lista
    updatedAt: dto.updatedAt ?? dto.createdAt ?? '',
    sync: 'synced',
  };
}

/** Modelo de la app -> JSON. Solo viaja la miniatura, nunca la foto completa. */
export function toDto(report: Report): ReportDto {
  return {
    clientId: report.id,
    title: report.title,
    description: report.description,
    category: report.category,
    priority: report.priority,
    status: report.status,
    photo: report.thumb,
    location: report.location,
    address: report.address,
    weather: report.weather,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
  };
}
