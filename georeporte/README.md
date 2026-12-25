# GeoReporte

App móvil híbrida para registrar y gestionar incidencias urbanas en terreno. Ionic 8, Angular 20 y Capacitor 7.

## Requisitos

- Node.js 20.19 o superior y npm
- Para Android: Android Studio con SDK 35, un emulador (AVD) y JDK 21

## Ejecutar en el navegador

```bash
npm install
npx ionic serve
```

Se abre en http://localhost:8100. Use el modo de dispositivo móvil de Chrome DevTools.

## Ejecutar en Android

```bash
npm install
npx ionic build
npx cap sync android
npx cap open android
```

En Android Studio elija el AVD y presione Run. Para simular el GPS: menú `...` del emulador > Location. Para la
conectividad: modo avión del emulador. Para ver la red: `chrome://inspect` en Chrome > inspect > Network.

## API de reportes

La configuración está en `src/environments/environment.ts`.

| Opción | Persistencia | Uso |
|---|---|---|
| JSONPlaceholder (por defecto) | No: simula las escrituras | Funciona sin crear cuentas; muestra incidencias de ejemplo en español |
| MockAPI.io | Sí | Recomendada para la demostración |
| Servidor local | En memoria | Desarrollo sin internet |

### Usar MockAPI.io

1. Cree un proyecto en https://mockapi.io con un recurso llamado `reports`.
2. En el esquema agregue: `clientId`, `title`, `description`, `category`, `priority`, `status`, `photo`, `address`,
   `createdAt`, `updatedAt` (String) y `location`, `weather` (Object).
3. En `environment.ts` quite el comentario del bloque `MOCKAPI`, ponga su URL y cambie
   `reportsApi: JSONPLACEHOLDER` por `reportsApi: MOCKAPI`.

### Usar el servidor local

```bash
npm run api          # terminal 1: http://localhost:3001/reports
npm run serve:mock   # terminal 2: http://localhost:8100
```

`LATENCY_MS=900 npm run api` simula una red lenta (en PowerShell: `$env:LATENCY_MS=900; npm run api`).

## Servicios externos

- Reportes: https://jsonplaceholder.typicode.com/posts o su URL de MockAPI
- Dirección: https://nominatim.openstreetmap.org/reverse. Su
  [política de uso](https://operations.osmfoundation.org/policies/nominatim/) permite como máximo una consulta por
  segundo sumando a todos los usuarios de la app, prohíbe consultas masivas y exige mostrar la atribución a
  OpenStreetMap. Sirve para la demostración; un municipio necesitaría un servidor propio o un proveedor comercial.
- Clima: https://api.open-meteo.com/v1/forecast

## Estructura

```
src/app/core/models        Modelo, DTO y conversión JSON
src/app/core/services      API, periféricos, almacenamiento, red y estado
src/app/core/interceptors  Timeout, reintentos, medición y errores HTTP
src/app/pages              Reportes, formulario, detalle, resumen y ajustes
src/app/shared             Componentes reutilizables e iconos
src/theme/variables.scss   Paleta, medidas y colores de estado
android/                   Proyecto nativo y permisos (AndroidManifest.xml)
```
