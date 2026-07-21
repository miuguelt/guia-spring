-- Script SQL completo — Inicializa la BD con todas las tablas de ejemplo
-- PostgreSQL 16+

-- ═══════════════════════════════════════════════════════════
-- 1. ENTIDADES BASE (Fincas, Cultivos, N:M)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS fincas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    propietario VARCHAR(100) NOT NULL,
    vereda VARCHAR(100) NOT NULL,
    municipio VARCHAR(100) NOT NULL,
    hectareas DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS cultivos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    ciclo_dias INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS finca_cultivo (
    id BIGSERIAL PRIMARY KEY,
    finca_id BIGINT NOT NULL REFERENCES fincas(id),
    cultivo_id BIGINT NOT NULL REFERENCES cultivos(id),
    area_sembrada_ha DOUBLE PRECISION NOT NULL,
    fecha_siembra DATE NOT NULL,
    temporada VARCHAR(20) NOT NULL,
    estado VARCHAR(20) NOT NULL
);

-- ═══════════════════════════════════════════════════════════
-- 2. RELACIONES 1:N (Categoria → Producto)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(250)
);

CREATE TABLE IF NOT EXISTS productos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    precio DOUBLE PRECISION NOT NULL,
    stock INTEGER NOT NULL,
    categoria_id BIGINT NOT NULL REFERENCES categorias(id)
);

-- ═══════════════════════════════════════════════════════════
-- 3. RELACIONES 1:1 (Usuario → Perfil)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS perfiles (
    id BIGSERIAL PRIMARY KEY,
    foto_url VARCHAR(300),
    bio VARCHAR(500),
    fecha_nacimiento DATE,
    telefono VARCHAR(30),
    usuario_id BIGINT NOT NULL UNIQUE REFERENCES usuarios(id)
);

-- ═══════════════════════════════════════════════════════════
-- ÍNDICES
-- ═══════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_finca_municipio ON fincas (municipio);
CREATE INDEX IF NOT EXISTS idx_finca_propietario ON fincas (propietario);
CREATE INDEX IF NOT EXISTS idx_fc_finca_id ON finca_cultivo (finca_id);
CREATE INDEX IF NOT EXISTS idx_fc_cultivo_id ON finca_cultivo (cultivo_id);
CREATE INDEX IF NOT EXISTS idx_producto_categoria ON productos (categoria_id);
CREATE INDEX IF NOT EXISTS idx_usuario_email ON usuarios (email);

-- ═══════════════════════════════════════════════════════════
-- SEED DATA
-- ═══════════════════════════════════════════════════════════

INSERT INTO fincas (nombre, propietario, vereda, municipio, hectareas) VALUES
('La Esperanza', 'Carlos Rueda', 'El Gualilo', 'Vélez', 12.5),
('La Floresta', 'María Gómez', 'San José', 'Vélez', 8.0);

INSERT INTO cultivos (nombre, tipo, ciclo_dias) VALUES
('Café Arábica', 'permanente', 365),
('Frijol', 'transitorio', 120);

INSERT INTO categorias (nombre, descripcion) VALUES
('Bebidas', 'Productos líquidos para consumo'),
('Granos', 'Productos agrícolas secos');

INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES
('Café Premium', 25000.0, 100, 1),
('Frijol Cargamento', 8000.0, 200, 2);

INSERT INTO usuarios (email, password, nombre) VALUES
('juan@email.com', '123456', 'Juan Pérez'),
('maria@email.com', '654321', 'María Gómez');

INSERT INTO perfiles (foto_url, bio, fecha_nacimiento, telefono, usuario_id) VALUES
('https://ejemplo.com/juan.jpg', 'Desarrollador full stack', '1998-05-15', '3101234567', 1);

INSERT INTO finca_cultivo (finca_id, cultivo_id, area_sembrada_ha, fecha_siembra, temporada, estado) VALUES
(1, 1, 5.0, '2026-03-15', 'PRIMAVERA', 'ACTIVO');
