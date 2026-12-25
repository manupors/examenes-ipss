import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.ipss.georeporte',
  appName: 'GeoReporte',
  webDir: 'www',
  // Identifica la app ante Nominatim, como exige su política de uso.
  appendUserAgent: 'GeoReporte/1.0 (cl.ipss.georeporte)',
};

export default config;
