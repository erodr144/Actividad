# MediConnect - Plataforma de Telemedicina

Aplicacion web full-stack para la gestion de citas medicas y telemedicina, desarrollada para MediConnect S.A.S.

## Tecnologias utilizadas

### Backend
- **Node.js + Express** — servidor y API REST
- **Sequelize + SQLite** — ORM y base de datos (facil de correr sin configuracion)
- **JWT (jsonwebtoken)** — autenticacion con tokens
- **bcryptjs** — encriptacion de contrasenas
- **Swagger (swagger-jsdoc + swagger-ui-express)** — documentacion interactiva de la API

### Frontend
- **React 18** — biblioteca principal de UI
- **React Router v6** — enrutamiento y navegacion
- **Axios** — peticiones HTTP con interceptores
- **Context API + Hooks** — gestion de estado global (AuthContext, CitasContext)

---

## Estructura del proyecto

```
mediconnect/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express + Swagger
│   │   ├── server.js           # Punto de entrada
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── citasController.js
│   │   │   └── usuariosController.js
│   │   ├── middlewares/
│   │   │   └── auth.js         # verificarToken, soloRoles
│   │   ├── models/
│   │   │   └── index.js        # Sequelize: Usuario, Cita
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── citas.js
│   │       ├── pacientes.js
│   │       └── medicos.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.jsx
    │   ├── index.js
    │   ├── context/
    │   │   ├── AuthContext.jsx   # useState + useEffect + useContext
    │   │   └── CitasContext.jsx  # useReducer + useContext
    │   ├── services/
    │   │   ├── axiosInstance.js  # Axios con interceptores JWT
    │   │   └── citasService.js   # servicios: citas, medicos, pacientes
    │   ├── routes/
    │   │   └── AppRouter.jsx     # Rutas privadas por rol
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Registro.jsx
    │   │   ├── PanelMedico.jsx
    │   │   ├── PanelPaciente.jsx
    │   │   ├── AgendarCita.jsx
    │   │   ├── DetalleCita.jsx
    │   │   └── NoAutorizado.jsx
    │   ├── components/
    │   │   ├── CitaCard.jsx
    │   │   └── Navbar.jsx
    │   └── styles/
    │       └── global.css
    ├── .env.example
    └── package.json
```

---

## Instrucciones para correr el proyecto

### 1. Clonar el repositorio
```bash
git clone https://github.com/TU_USUARIO/mediconnect-webapp.git
cd mediconnect-webapp
```

### 2. Configurar y correr el backend
```bash
cd backend
cp .env.example .env       # copiar variables de entorno
npm install                # instalar dependencias
npm run dev                # iniciar en modo desarrollo
```
El servidor quedara disponible en: `http://localhost:4000`
La documentacion Swagger en: `http://localhost:4000/api-docs`

### 3. Configurar y correr el frontend
```bash
cd ../frontend
cp .env.example .env       # copiar variables de entorno
npm install                # instalar dependencias
npm start                  # iniciar en modo desarrollo
```
La aplicacion quedara disponible en: `http://localhost:3000`

---

## Endpoints de la API

| Metodo | Ruta                      | Descripcion                    | Auth |
|--------|---------------------------|--------------------------------|------|
| POST   | /api/auth/registro        | Registrar usuario              | No   |
| POST   | /api/auth/login           | Login y obtener token JWT      | No   |
| GET    | /api/auth/perfil          | Perfil del usuario actual      | Si   |
| GET    | /api/citas                | Listar citas del usuario       | Si   |
| GET    | /api/citas/:id            | Detalle de una cita            | Si   |
| POST   | /api/citas                | Crear nueva cita               | Si   |
| PATCH  | /api/citas/:id            | Actualizar estado de cita      | Si   |
| DELETE | /api/citas/:id            | Eliminar cita                  | Si   |
| GET    | /api/medicos              | Listar medicos                 | Si   |
| GET    | /api/pacientes            | Listar pacientes               | Si   |

---

## Usuarios de prueba (registrar manualmente)

Usar el endpoint `/api/auth/registro` o la pantalla de registro de la app:

```json
{ "nombre": "Dr. Carlos Gomez", "email": "medico@test.com",
  "password": "123456", "rol": "medico", "especialidad": "Medicina General" }

{ "nombre": "Ana Torres", "email": "paciente@test.com",
  "password": "123456", "rol": "paciente" }
```

---

## Actividad 4 — Corporacion Universitaria Iberoamericana
Electiva: Desarrollo de Aplicaciones Web  
Docente: Diana Toquica  
Periodo: 2026-1
