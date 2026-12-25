import { ReportsApiConfig } from './reports-api-config';

/**
 * API REST de reportes.
 *
 * Por defecto usa JSONPlaceholder para que la app funcione sin crear cuentas. Ese servicio
 * responde a GET/POST/PATCH/DELETE, pero NO guarda los cambios (persistent: false): la app
 * conserva entonces la versión local. Como solo entrega textos en latín, se muestran en su lugar
 * incidencias de ejemplo en español (core/data/example-reports.ts).
 *
 * Para persistencia remota real, cree un recurso "reports" en https://mockapi.io y reemplace
 * `reportsApi` por el bloque MOCKAPI (ver README).
 */
const JSONPLACEHOLDER: ReportsApiConfig = {
  url: 'https://jsonplaceholder.typicode.com/posts',
  pageParam: '_page',
  limitParam: '_limit',
  searchParam: 'q',
  extraParams: {},
  persistent: false,
  spanishExamples: true,
};

/*
const MOCKAPI: ReportsApiConfig = {
  url: 'https://SU_PROYECTO.mockapi.io/api/v1/reports',
  pageParam: 'page',
  limitParam: 'limit',
  searchParam: 'title',
  extraParams: { sortBy: 'createdAt', order: 'desc' },
  persistent: true,
  spanishExamples: false,
};
*/

export const environment = {
  reportsApi: JSONPLACEHOLDER,
  geocodingUrl: 'https://nominatim.openstreetmap.org/reverse',
  weatherUrl: 'https://api.open-meteo.com/v1/forecast',
};
