# API de álbumes y láminas

URL base: `http://localhost:8080`. Documentación interactiva: `/swagger-ui.html`.

Cabecera opcional en todas las operaciones: `X-Usuario: ana`. Identifica quién hace el cambio en la auditoría.
No es un mecanismo de autenticación.

## Endpoints

| Método | Ruta | Uso | Éxito |
|---|---|---|---|
| POST | `/api/albumes` | Crear álbum | 201 |
| GET | `/api/albumes?nombre=&page=0&size=20&sort=nombre` | Listar y buscar | 200 |
| GET | `/api/albumes/{id}` | Obtener | 200 |
| PUT | `/api/albumes/{id}` | Actualizar | 200 |
| DELETE | `/api/albumes/{id}` | Eliminar con sus láminas | 204 |
| POST | `/api/albumes/{id}/laminas` | Agregar lámina | 201 |
| GET | `/api/albumes/{id}/laminas` | Listar láminas | 200 |
| POST | `/api/albumes/{id}/laminas/lote` | Cargar un listado | 200 |
| GET | `/api/albumes/{id}/laminas/faltantes` | Láminas faltantes | 200 |
| GET | `/api/albumes/{id}/laminas/repetidas` | Repetidas y su cantidad | 200 |
| GET | `/api/albumes/{id}/resumen` | Avance de la colección | 200 |
| GET, PUT, DELETE | `/api/laminas/{id}` | Obtener, actualizar, eliminar | 200, 200, 204 |
| PATCH | `/api/laminas/{id}/cantidad` | Sumar o restar copias | 200 |
| PUT, GET, DELETE | `/api/laminas/{id}/foto` | Foto opcional (multipart, campo `foto`) | 200, 200, 204 |
| GET | `/api/auditoria?entidad=LAMINA&entidadId=1` | Historial de cambios | 200 |
| GET | `/api/auditoria/en-vivo` | Cambios en tiempo real (SSE) | 200 |

## Crear álbum

```json
{
  "nombre": "Mundial 2026",
  "imagen": "https://ejemplo.cl/portada.jpg",
  "fechaLanzamiento": "2026-05-01",
  "tipoLaminas": "AUTOADHESIVA",
  "totalLaminas": 10,
  "descripcion": "Edición de tapa dura"
}
```

`tipoLaminas`: `AUTOADHESIVA`, `CARTON` o `PAPEL`. `imagen` y `descripcion` son opcionales.

## Cargar un listado

```json
{ "laminas": [ { "numero": 1, "nombre": "Copa", "tipo": "BRILLANTE" }, { "numero": 2, "cantidad": 3 }, { "numero": 5 }, { "numero": 5 } ] }
```

Solo `numero` es obligatorio. Por defecto: nombre "Lámina N", tipo `NORMAL` (también `BRILLANTE` y `ESPECIAL`) y
cantidad 1. Un número repetido, o que ya existe en el álbum, suma copias y conserva su nombre y tipo. Si un elemento
es inválido, no se guarda ninguno.

## Repetidas

```json
{
  "albumId": 1, "album": "Mundial 2026", "totalRepetidas": 3,
  "laminas": [
    { "laminaId": 2, "numero": 2, "nombre": "Lámina 2", "tipo": "NORMAL", "cantidad": 3, "repetidas": 2 },
    { "laminaId": 3, "numero": 5, "nombre": "Lámina 5", "tipo": "NORMAL", "cantidad": 2, "repetidas": 1 }
  ]
}
```

## Errores

| Código | Motivo |
|---|---|
| 400 | Campos inválidos o JSON mal escrito; `errores` indica cada campo |
| 404 | El recurso no existe |
| 409 | Nombre o número duplicado, o edición simultánea |
| 413 | Foto de más de 2 MB |
| 422 | Regla de negocio: número mayor que el total, cantidad negativa o archivo que no es imagen |

```json
{ "type": "about:blank", "title": "Datos inválidos", "status": 400, "detail": "Revise los campos indicados.",
  "instance": "/api/albumes", "errores": { "nombre": "El nombre es obligatorio" } }
```
