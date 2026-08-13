# 📚 Sistema de Gestión Educativa - SPA Angular & Node.js REST API

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

Plataforma web tipo Single Page Application (SPA) para la digitalización y gestión centralizada de usuarios y cursos institucionales, desarrollada como Evaluación Final de la asignatura **Desarrollo de Interfaces 3**.

---

## 🎯 Descripción del Proyecto

El sistema resuelve la problemática de gestión manual e ineficiente de procesos académicos en una institución educativa, centralizando el control de usuarios, la asignación de roles y la administración de cursos bajo una arquitectura segura con autenticación basada en **JSON Web Tokens (JWT)** y enrutamiento protegido.

---

## 🚀 Requerimientos Técnicos Implementados

- **Arquitectura Modular & Componentes Standalone:** Separación limpia de responsabilidades (Componentes, Servicios, Guards, Interceptors, Pipes y Directivas).
- **Rutas Protegidas & Lazy Loading:** Navegación optimizada mediante carga perezosa (`loadComponent`) con manejo de rutas no encontradas.
- **Tríada de Security Guards:**
  - `AuthGuard`: Restringe el acceso a rutas privadas para usuarios no autenticados.
  - `RoleGuard`: Controla la autorización granular según el rol del usuario (Administrador / Docente).
  - `LoginGuard`: Evita el acceso redundante a la vista de login si ya existe una sesión activa.
- **JWT HttpInterceptor:** Inyección automática del header `Authorization: Bearer <TOKEN>` en cada petición HTTP a la API REST y manejo global de sesiones expiradas (errores HTTP 401/403).
- **Personalizaciones Angular:**
  - `EstadoPipe`: Pipe personalizado para transformar estados numéricos (1/0) en etiquetas legibles.
  - `HasRoleDirective`: Directiva estructural para mostrar u ocultar elementos del DOM según el rol en sesión.
- **Consumo de API REST CRUD:** Gestión dinámica de datos (GET, POST, DELETE) sobre entidades de Usuarios y Cursos con notificaciones interactivas (**SweetAlert2**).

---

## 🛠️ Tecnologías Utilizadas

### Frontend

- **Framework:** Angular 18+ (Standalone Components)
- **Estilos:** Bootstrap 5, SweetAlert2
- **Manejo HTTP & Formularios:** `HttpClient`, Reactive Forms

### Backend

- **Entorno de Ejecución:** Node.js
- **Framework Web:** Express.js
- **Autenticación:** JWT (JsonWebToken), BcryptJS
- **Base de Datos:** MySQL Server 8.0

---

## 🗄️ Configuración de la Base de Datos

1. Asegúrate de tener **MySQL** ejecutándose (Puerto por defecto `3306` o `3307`).
2. Crea la base de datos y ejecuta el script de migración inicial:

```sql
CREATE DATABASE IF NOT EXISTS sistema_educativo_db;
USE sistema_educativo_db;

-- Tabla Roles
CREATE TABLE IF NOT EXISTS roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO roles (id_rol, nombre_rol) VALUES 
(1, 'ADMINISTRADOR'), 
(2, 'DOCENTE'), 
(3, 'ESTUDIANTE');

-- Tabla Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    id_rol INT NOT NULL,
    estado TINYINT DEFAULT 1,
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);

-- Usuario Administrador por defecto (Password: admin123)
INSERT INTO usuarios (nombre, apellido, email, password_hash, id_rol, estado) VALUES
('Diego', 'Cabello', 'admin@institucion.edu.pe', '$2a$10$e8T/kOQk7W1V1V.X.X.X.X.X.X.X.X', 1, 1);

-- Tabla Cursos
CREATE TABLE IF NOT EXISTS cursos (
    id_curso INT AUTO_INCREMENT PRIMARY KEY,
    codigo_curso VARCHAR(20) NOT NULL UNIQUE,
    nombre_curso VARCHAR(150) NOT NULL,
    descripcion TEXT,
    creditos INT NOT NULL DEFAULT 3,
    estado TINYINT DEFAULT 1,
    id_docente INT NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);
