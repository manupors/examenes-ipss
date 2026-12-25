import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.ipss.georeporte',
  appName: 'GeoReporte',
  webDir: 'www',
  // La app no se dibuja debajo de la barra de estado ni de la de navegación.
  android: { adjustMarginsForEdgeToEdge: 'auto' },
  plugins: { StatusBar: { overlaysWebView: false, style: 'DARK', backgroundColor: '#0b4f5c' } },
  // Identifica la app ante Nominatim, como exige su política de uso.
  appendUserAgent: 'GeoReporte/1.0 (cl.ipss.georeporte)',
};

export default config;
