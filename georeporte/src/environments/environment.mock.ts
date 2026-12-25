import { ReportsApiConfig } from './reports-api-config';

/** Servidor local (npm run api) con el mismo contrato que MockAPI.io. */
const LOCAL: ReportsApiConfig = {
  url: 'http://localhost:3001/reports',
  pageParam: 'page',
  limitParam: 'limit',
  searchParam: 'title',
  extraParams: { sortBy: 'createdAt', order: 'desc' },
  persistent: true,
  spanishExamples: false,
};

export const environment = {
  reportsApi: LOCAL,
  geocodingUrl: 'https://nominatim.openstreetmap.org/reverse',
  weatherUrl: 'https://api.open-meteo.com/v1/forecast',
};
