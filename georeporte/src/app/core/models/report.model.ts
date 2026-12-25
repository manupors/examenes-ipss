export type ReportStatus = 'pendiente' | 'en_revision' | 'resuelto';
export type ReportCategory =
  | 'bache' | 'luminaria' | 'microbasural' | 'senaletica' | 'fuga_agua' | 'otro';
export type ReportPriority = 'alta' | 'media' | 'baja';
export type SyncState = 'synced' | 'pending' | 'error';

export interface GeoPoint {
  lat: number;
  lng: number;
  /** Radio de precisión en metros. */
  accuracy: number;
}

export interface Weather {
  temperature: number;
  condition: string;
}

export interface Report {
  /** Identificador generado en el teléfono: existe aunque no haya conexión. */
  id: string;
  /** Identificador asignado por la API; ausente hasta sincronizar. */
  remoteId?: string;
  title: string;
  description: string;
  category: ReportCategory;
  priority: ReportPriority;
  status: ReportStatus;
  /** Miniatura liviana. La foto completa se guarda aparte. */
  thumb?: string;
  hasPhoto?: boolean;
  location?: GeoPoint;
  address?: string;
  weather?: Weather;
  createdAt: string;
  updatedAt: string;
  sync: SyncState;
  /** Creado o modificado aquí: la copia local prevalece si la API no persiste. */
  local?: boolean;
}

export type ReportDraft = Pick<
  Report, 'title' | 'description' | 'category' | 'priority' | 'thumb' | 'hasPhoto' | 'location' | 'address' | 'weather'
>;

/** Forma del JSON que viaja por la red. JSONPlaceholder solo entrega id, title y body. */
export interface ReportDto {
  id?: string | number;
  clientId?: string;
  title?: string;
  description?: string;
  body?: string;
  category?: string;
  priority?: string;
  status?: string;
  photo?: string;
  location?: GeoPoint;
  address?: string;
  weather?: Weather;
  createdAt?: string;
  updatedAt?: string;
}

export interface PendingOperation {
  opId: string;
  type: 'create' | 'update' | 'delete';
  reportId: string;
  remoteId?: string;
  /** Rechazada por la API (4xx): solo se reintenta a petición del usuario. */
  failed?: boolean;
}

export const STATUS: Record<ReportStatus, { label: string; icon: string }> = {
  pendiente: { label: 'Pendiente', icon: 'time-outline' },
  en_revision: { label: 'En revisión', icon: 'construct-outline' },
  resuelto: { label: 'Resuelto', icon: 'checkmark-circle-outline' },
};

export const CATEGORY: Record<ReportCategory, { label: string; icon: string }> = {
  bache: { label: 'Bache en calzada', icon: 'warning-outline' },
  luminaria: { label: 'Luminaria apagada', icon: 'bulb-outline' },
  microbasural: { label: 'Microbasural', icon: 'trash-bin-outline' },
  senaletica: { label: 'Señalética dañada', icon: 'trail-sign-outline' },
  fuga_agua: { label: 'Fuga de agua', icon: 'water-outline' },
  otro: { label: 'Otro', icon: 'ellipsis-horizontal-circle-outline' },
};

export const PRIORITY: Record<ReportPriority, string> = { alta: 'Alta', media: 'Media', baja: 'Baja' };

export const STATUS_KEYS = Object.keys(STATUS) as ReportStatus[];
export const CATEGORY_KEYS = Object.keys(CATEGORY) as ReportCategory[];
export const PRIORITY_KEYS = Object.keys(PRIORITY) as ReportPriority[];
