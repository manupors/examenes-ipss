-- Esquema de referencia para MySQL 8. No es necesario ejecutarlo: Hibernate crea las tablas al iniciar.
CREATE DATABASE IF NOT EXISTS albumes CHARACTER SET utf8mb4;
USE albumes;

CREATE TABLE IF NOT EXISTS albumes (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  imagen VARCHAR(500),
  fecha_lanzamiento DATE NOT NULL,
  tipo_laminas ENUM('AUTOADHESIVA','CARTON','PAPEL') NOT NULL,
  total_laminas INT NOT NULL,
  descripcion VARCHAR(500),
  creado_en DATETIME(6) NOT NULL,
  actualizado_en DATETIME(6) NOT NULL,
  creado_por VARCHAR(60),
  actualizado_por VARCHAR(60),
  version BIGINT
);

CREATE TABLE IF NOT EXISTS laminas (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  album_id BIGINT NOT NULL,
  numero INT NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  tipo ENUM('NORMAL','BRILLANTE','ESPECIAL') NOT NULL,
  cantidad INT NOT NULL,
  foto_tipo VARCHAR(30),
  creado_en DATETIME(6) NOT NULL,
  actualizado_en DATETIME(6) NOT NULL,
  creado_por VARCHAR(60),
  actualizado_por VARCHAR(60),
  version BIGINT,
  CONSTRAINT uk_lamina_album_numero UNIQUE (album_id, numero),
  CONSTRAINT fk_lamina_album FOREIGN KEY (album_id) REFERENCES albumes (id)
);

CREATE TABLE IF NOT EXISTS fotos_laminas (
  lamina_id BIGINT NOT NULL PRIMARY KEY,
  contenido MEDIUMBLOB NOT NULL
);

CREATE TABLE IF NOT EXISTS auditoria (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  entidad VARCHAR(20) NOT NULL,
  entidad_id BIGINT NOT NULL,
  accion ENUM('CREAR','ACTUALIZAR','ELIMINAR') NOT NULL,
  antes TEXT,
  despues TEXT,
  usuario VARCHAR(60) NOT NULL,
  fecha DATETIME(6) NOT NULL,
  INDEX ix_auditoria_entidad (entidad, entidad_id)
);
