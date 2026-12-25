import { ReportCategory, ReportDto, ReportPriority, ReportStatus } from '../models/report.model';

/**
 * Contenido en español para los registros de JSONPlaceholder, que solo entrega texto en latín.
 * Las solicitudes HTTP son reales; aquí se reemplaza lo que se muestra. Con MockAPI no se usa.
 */
type Example = [title: string, description: string, category: ReportCategory, priority: ReportPriority];

const EXAMPLES: Example[] = [
  ['Bache profundo en la pista derecha', 'Los autos se desvían hacia la ciclovía para esquivarlo.', 'bache', 'alta'],
  ['Luminaria apagada frente al colegio', 'La vereda queda a oscuras a la hora de salida de la jornada de la tarde.', 'luminaria', 'alta'],
  ['Escombros junto al paradero', 'Hay restos de construcción y bolsas que ocupan media vereda.', 'microbasural', 'media'],
  ['Señal PARE doblada', 'El disco quedó girado y no se ve desde la esquina.', 'senaletica', 'alta'],
  ['Fuga de agua en la vereda', 'Sale agua de forma constante desde la cámara y moja la calzada.', 'fuga_agua', 'alta'],
  ['Hoyo junto al paso de cebra', 'Una persona mayor tropezó al cruzar. Está sin señalizar.', 'bache', 'alta'],
  ['Foco intermitente en la plaza', 'Parpadea toda la noche en el sector de los juegos infantiles.', 'luminaria', 'media'],
  ['Colchones abandonados en la esquina', 'Llevan una semana y ya se acumuló más basura alrededor.', 'microbasural', 'media'],
  ['Letrero de calle caído', 'El poste está en el suelo y los repartidores no ubican la calle.', 'senaletica', 'baja'],
  ['Grifo con pérdida de agua', 'Gotea sin parar y se formó una poza en la cuneta.', 'fuga_agua', 'media'],
  ['Pavimento hundido tras una reparación', 'La zanja se tapó hace un mes y el asfalto volvió a ceder.', 'bache', 'media'],
  ['Cuadra completa sin alumbrado', 'Son cuatro postes seguidos apagados desde el último corte de luz.', 'luminaria', 'alta'],
  ['Basura en el sitio eriazo', 'Hay malos olores y se han visto roedores.', 'microbasural', 'alta'],
  ['Semáforo peatonal sin luz verde', 'Los peatones no saben cuándo cruzar.', 'senaletica', 'alta'],
  ['Matriz rota en la calzada', 'El agua levantó parte del pavimento y baja la presión en las casas.', 'fuga_agua', 'alta'],
  ['Rama grande sobre la vereda', 'Cayó con el viento e impide el paso de coches y sillas de ruedas.', 'otro', 'media'],
  ['Baches seguidos cerca del consultorio', 'Las ambulancias deben reducir la velocidad al entrar.', 'bache', 'alta'],
  ['Poste con cables colgando', 'La tapa inferior está abierta y los cables quedan a la vista.', 'luminaria', 'alta'],
  ['Neumáticos tirados en la ribera', 'Alguien dejó cerca de diez neumáticos durante la noche.', 'microbasural', 'baja'],
  ['Tapa de cámara faltante', 'Los vecinos pusieron una rama para advertir del peligro.', 'otro', 'alta'],
];

const STREETS = [
  'Avenida Matta', 'San Diego', 'Avenida Grecia', 'Carmen', 'Gran Avenida', 'Santa Rosa', 'Irarrázaval',
  'Lira', 'Portugal', 'Avenida La Florida', 'Recoleta', 'Independencia', 'San Pablo',
];
const STATUSES: ReportStatus[] = ['pendiente', 'pendiente', 'en_revision', 'resuelto', 'en_revision'];
const NEWEST = Date.UTC(2026, 11, 24, 21, 40);
const HOUR_MS = 3_600_000;

/** El mismo id entrega siempre el mismo ejemplo. */
export function withExample(dto: ReportDto): ReportDto {
  const n = Number(dto.id) - 1;
  if (!Number.isInteger(n) || n < 0) return dto;
  const [title, description, category, priority] = EXAMPLES[n % EXAMPLES.length];
  const date = new Date(NEWEST - n * 11 * HOUR_MS).toISOString();
  return {
    id: dto.id, title, description, category, priority,
    status: STATUSES[(n + Math.floor(n / EXAMPLES.length)) % STATUSES.length],
    address: `${STREETS[n % STREETS.length]} ${120 + ((n * 173) % 2600)}, Santiago`,
    createdAt: date, updatedAt: date,
  };
}
