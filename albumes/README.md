# Álbumes y láminas

API REST para coleccionistas: administra álbumes, láminas, faltantes y repetidas. Spring Boot 3.5, Java 17 y MySQL 8.

## Requisitos

- JDK 17 o superior
- MySQL 8 en `localhost:3306`

## Iniciar

La aplicación crea la base `albumes` y sus tablas. Indique la clave de MySQL antes de iniciar.

Windows (PowerShell):

```powershell
$env:DB_USER="root"; $env:DB_PASSWORD="su_clave"
.\mvnw.cmd spring-boot:run
```

Linux o macOS:

```bash
DB_USER=root DB_PASSWORD=su_clave sh mvnw spring-boot:run
```

Si la base está vacía, se cargan tres álbumes de ejemplo; con `DATOS_EJEMPLO=false` parte sin datos.

Otras variables: `DB_HOST`, `DB_PORT` y `DB_NAME`. Documentación interactiva: http://localhost:8080/swagger-ui.html

## Probar

Pruebas automáticas, sin MySQL:

```
.\mvnw.cmd test
```

Prueba de todos los endpoints contra la aplicación iniciada. Genera `evidencias.html` con cada solicitud y respuesta:

```
java "-Dfile.encoding=UTF-8" pruebas/Pruebas.java
```

Cambios en tiempo real (déjelo abierto y modifique una lámina):

```
curl -N http://localhost:8080/api/auditoria/en-vivo
```

## Estructura

```
controller/  Endpoints REST
service/     Reglas de negocio, transacciones y auditoría
repository/  Acceso a datos con Spring Data JPA
model/       Entidades
dto/         Datos de entrada (con validaciones) y de salida
exception/   Errores y su traducción a respuestas HTTP
config/      Auditoría y datos de ejemplo
docs/        API.md y esquema.sql
pruebas/     Pruebas.java
```
