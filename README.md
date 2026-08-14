# Sistema de Gestion Educativa - SPA Angular y Node.js

Sistema web integral desarrollado bajo una arquitectura SPA (*Single Page Application*) con **Angular**, backend en **Node.js / Express** y base de datos relacional **MySQL**. La plataforma centraliza el control de accesos, gestion de personal administrativo y docente, padron de alumnos, catalogo de cursos y administracion de calificaciones ponderadas.

---

## Tabla de Contenidos

- [Caracteristicas Principales](#caracteristicas-principales)
- [Arquitectura y Tecnologias](#arquitectura-y-tecnologias)
- [Estructura del Proyecto](#estructura-del-proyecto)

---

## Caracteristicas Principales

### 1. Autenticacion y Seguridad

- **Autenticacion con JWT:** Generacion y validacion de tokens de sesion con almacenamiento seguro y control de expiracion.
- **Control de Acceso por Roles (RBAC):** Vistas y acciones dinamicas segun el tipo de usuario:
  - **Administrador (Rol 1):** Acceso total a Personal, Alumnos, Cursos y Reporte Global de Notas.
  - **Docente (Rol 2):** Portal docente exclusivo (`/docente/notas`) para registro, edicion y ponderacion de notas.
  - **Estudiante / Alumno (Rol 3):** Padron estudiantil con datos de contacto y apoderado.
- **Interceptor HTTP Global (`jwtInterceptor`):** Inyeccion automatica de cabeceras `Authorization: Bearer <token>` y captura centralizada de errores `401` y `403`.
- **Guards de Enrutamiento:** `authGuard`, `loginGuard` y `roleGuard` para proteccion de rutas privadas, prevencion de bucles y redireccion contextual.

### 2. Gestion de Personal y Alumnos

- **CRUD de Personal Institucional:** Registro y edicion de Administradores y Docentes con campos profesionales (Especialidad, Grado Academico, Telefono).
- **Padron Exclusivo de Alumnos:** Formulario y listado dedicado con datos de apoderado, fecha de nacimiento y telefonos.
- **Control de Estados:** Activacion y desactivacion logica de usuarios mediante pipes personalizados.

### 3. Gestion de Cursos

- **CRUD Completo de Asignaturas:** Creacion, edicion, consulta y eliminacion de cursos con codigo, descripcion, estado y creditos.
- **Busqueda en Tiempo Real:** Filtro instantaneo por codigo o nombre de asignatura.

### 4. Registro y Control de Calificaciones

- **Evaluacion Ponderada:** Registro de Notas Parciales y Finales (escala 0 a 20) con calculo automatico de Promedio Final y Condicion (*Aprobado* >= 11 / *Desaprobado* < 11).
- **Panel de Metricas Rapidas:** Estadisticas visuales en tiempo real de alumnos evaluados, aprobados, desaprobados y promedio grupal.
- **Portal Docente Dedicado:** Interfaz optimizada para que los profesores asignen calificaciones y observaciones a sus asignaturas.

---

## Arquitectura y Tecnologias

- **Frontend:**
  - **Framework:** Angular (Componentes Standalone y Signals)
  - **Estilos y UI:** Bootstrap 5, Bootstrap Icons y SCSS
  - **Alertas Interactivas:** SweetAlert2
  - **Manejo de Estado y Reactividad:** RxJS (Observables, Tap, CatchError) y Angular Reactive Forms
  - **Pipes Propios:** `EstadoPipe` (`estadoLabel`)
  - **Directivas Propias:** `HasRoleDirective` (`*appHasRole`)
- **Backend:**
  - **Entorno:** Node.js con Express.js
  - **Seguridad:** JSON Web Token (`jsonwebtoken`), Encriptacion de contrasenas (`bcryptjs`) y `cors`
  - **Conexion a BD:** `mysql2/promise` con Connection Pooling
- **Base de Datos:**
  - **Motor:** MySQL 8.x

---

## Estructura del Proyecto

```text
sistema-gestion-educativa/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── directives/
│   │   │   │   └── has-role.ts               # Directiva *appHasRole
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts             # Proteccion de sesion
│   │   │   │   ├── login.guard.ts            # Prevencion de acceso al login
│   │   │   │   └── role.guard.ts             # Control RBAC por roles
│   │   │   ├── interceptors/
│   │   │   │   └── jwt.interceptor.ts        # Inyeccion automatica de Bearer Token
│   │   │   ├── models/
│   │   │   │   ├── alumno.model.ts
│   │   │   │   ├── auth.model.ts
│   │   │   │   ├── calificacion.model.ts
│   │   │   │   ├── curso.model.ts
│   │   │   │   ├── docente.model.ts
│   │   │   │   ├── rol.model.ts
│   │   │   │   └── usuario.model.ts
│   │   │   ├── pipes/
│   │   │   │   └── estado-pipe.ts            # Pipe estadoLabel (Activo/Inactivo)
│   │   │   └── services/
│   │   │       ├── auth.service.ts
│   │   │       ├── grade.service.ts
│   │   │       └── user.service.ts
│   │   ├── features/
│   │   │   ├── auth/login/                   # Modulo de autenticacion
│   │   │   ├── grades/grade-list/            # Modulo general de calificaciones
│   │   │   ├── students/student-list/        # Modulo exclusivo de alumnos
│   │   │   ├── teacher/teacher-grades/       # Portal exclusivo docente
│   │   │   └── users/user-list/              # Modulo de personal docente/admin
│   │   ├── modules/
│   │   │   └── course/course-list/           # Modulo de gestion de cursos
│   │   ├── app.routes.ts                     # Definicion de rutas y lazy loading
│   │   └── app.routes.server.ts              # Configuracion de renderizado SSR/Client

