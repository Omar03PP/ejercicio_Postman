# 🎓 API REST + Dashboard – Sistema de Gestión Estudiantil

API RESTful completa construida con **Node.js + Express** con interfaz gráfica de administración integrada.

---

## 🚀 Instalación y ejecución

```bash
git clone https://github.com/Omar03PP/ejercicio_Postman.git
cd api-estudiantes
npm install
npm start
```

| Recurso      | URL                              |
|--------------|----------------------------------|
| 🎨 Dashboard | http://localhost:3000            |
| 📡 API       | http://localhost:3000/api        |

---

## 📋 Endpoints

| Método   | Endpoint                        | Descripción                         |
|----------|---------------------------------|-------------------------------------|
| GET      | `/api/estudiantes`              | Todos (filtros: carrera/estado/sem) |
| GET      | `/api/estudiantes/:id`          | Uno por ID                          |
| GET      | `/api/estadisticas`             | Estadísticas y distribuciones       |
| GET      | `/api/carreras`                 | Lista de carreras                   |
| POST     | `/api/estudiantes`              | Crear estudiante                    |
| PUT      | `/api/estudiantes/:id`          | Actualizar completo                 |
| PATCH    | `/api/estudiantes/:id/nota`     | Actualizar solo la nota             |
| DELETE   | `/api/estudiantes/:id`          | Eliminar estudiante                 |

---

## 🧪 Ejemplos Postman

### POST – Crear
```json
POST /api/estudiantes
{
  "nombre": "Luis Martínez",
  "email": "luis@uni.edu",
  "carrera": "Ingeniería Civil",
  "nota": 85,
  "semestre": 3,
  "estado": "Activo"
}
```

### PUT – Actualizar
```json
PUT /api/estudiantes/1
{ "nota": 95, "semestre": 7 }
```

### PATCH – Solo nota
```json
PATCH /api/estudiantes/2/nota
{ "nota": 88 }
```

---

## 🛠️ Tecnologías
- Node.js · Express 4.x · HTML/CSS/JS (Vanilla)

## 📦 Estructura
```
api-estudiantes/
├── server.js          ← API REST (8 endpoints)
├── public/
│   └── index.html     ← Dashboard web
├── package.json
├── .gitignore
└── README.md
```
