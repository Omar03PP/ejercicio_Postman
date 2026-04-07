const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── Base de datos en memoria ─────────────────────────────────────────────────
let estudiantes = [
  { id: 1, nombre: "Ana García",      carrera: "Ingeniería en Sistemas",     nota: 88, estado: "Activo",   semestre: 6, email: "ana.garcia@uni.edu" },
  { id: 2, nombre: "Carlos López",    carrera: "Administración de Empresas", nota: 75, estado: "Activo",   semestre: 4, email: "carlos.lopez@uni.edu" },
  { id: 3, nombre: "María Rodríguez", carrera: "Contaduría Pública",         nota: 92, estado: "Activo",   semestre: 8, email: "maria.rodriguez@uni.edu" },
  { id: 4, nombre: "José Hernández",  carrera: "Ingeniería Civil",           nota: 67, estado: "Inactivo", semestre: 3, email: "jose.hernandez@uni.edu" },
  { id: 5, nombre: "Laura Martínez",  carrera: "Psicología",                 nota: 95, estado: "Activo",   semestre: 7, email: "laura.martinez@uni.edu" },
];
let nextId = 6;

const calcularEstadisticas = () => {
  const activos  = estudiantes.filter(e => e.estado === "Activo").length;
  const notas    = estudiantes.map(e => e.nota);
  const promedio = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1) : 0;
  const max      = notas.length ? Math.max(...notas) : 0;
  const min      = notas.length ? Math.min(...notas) : 0;
  return { total: estudiantes.length, activos, inactivos: estudiantes.length - activos, promedio, max, min };
};

// ═══════════════════════════════════════════════════════════════════════════════
//  API REST
// ═══════════════════════════════════════════════════════════════════════════════

app.get("/api", (req, res) => {
  res.json({ nombre: "API Gestión Estudiantes v2.0", estadisticas: calcularEstadisticas() });
});

app.get("/api/estudiantes", (req, res) => {
  let resultado = [...estudiantes];
  const { carrera, estado, semestre, buscar } = req.query;
  if (carrera)  resultado = resultado.filter(e => e.carrera.toLowerCase().includes(carrera.toLowerCase()));
  if (estado)   resultado = resultado.filter(e => e.estado.toLowerCase() === estado.toLowerCase());
  if (semestre) resultado = resultado.filter(e => e.semestre === parseInt(semestre));
  if (buscar)   resultado = resultado.filter(e =>
    e.nombre.toLowerCase().includes(buscar.toLowerCase()) ||
    e.email.toLowerCase().includes(buscar.toLowerCase())
  );
  res.status(200).json({ ok: true, total: resultado.length, datos: resultado });
});

app.get("/api/estudiantes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const estudiante = estudiantes.find(e => e.id === id);
  if (!estudiante) return res.status(404).json({ ok: false, mensaje: `Estudiante con id ${id} no encontrado` });
  res.status(200).json({ ok: true, datos: estudiante });
});

app.get("/api/estadisticas", (req, res) => {
  const stats = calcularEstadisticas();
  const porCarrera = estudiantes.reduce((acc, e) => { acc[e.carrera] = (acc[e.carrera] || 0) + 1; return acc; }, {});
  const distribucionNotas = {
    "90-100": estudiantes.filter(e => e.nota >= 90).length,
    "80-89":  estudiantes.filter(e => e.nota >= 80 && e.nota < 90).length,
    "70-79":  estudiantes.filter(e => e.nota >= 70 && e.nota < 80).length,
    "60-69":  estudiantes.filter(e => e.nota >= 60 && e.nota < 70).length,
    "<60":    estudiantes.filter(e => e.nota < 60).length,
  };
  res.status(200).json({ ok: true, datos: { ...stats, porCarrera, distribucionNotas } });
});

app.get("/api/carreras", (req, res) => {
  const carreras = [...new Set(estudiantes.map(e => e.carrera))].sort();
  res.status(200).json({ ok: true, total: carreras.length, datos: carreras });
});

app.post("/api/estudiantes", (req, res) => {
  const { nombre, carrera, nota, estado, semestre, email } = req.body;
  if (!nombre || !carrera || nota === undefined || !email)
    return res.status(400).json({ ok: false, mensaje: "Campos requeridos: nombre, carrera, nota, email" });
  if (nota < 0 || nota > 100)
    return res.status(400).json({ ok: false, mensaje: "La nota debe estar entre 0 y 100" });
  if (estudiantes.find(e => e.email === email))
    return res.status(409).json({ ok: false, mensaje: "Ya existe un estudiante con ese email" });
  const nuevo = { id: nextId++, nombre, carrera, nota, estado: estado || "Activo", semestre: semestre || 1, email };
  estudiantes.push(nuevo);
  res.status(201).json({ ok: true, mensaje: "Estudiante creado exitosamente", datos: nuevo });
});

app.put("/api/estudiantes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = estudiantes.findIndex(e => e.id === id);
  if (index === -1) return res.status(404).json({ ok: false, mensaje: `Estudiante con id ${id} no encontrado` });
  const { nombre, carrera, nota, estado, semestre, email } = req.body;
  if (nota !== undefined && (nota < 0 || nota > 100))
    return res.status(400).json({ ok: false, mensaje: "La nota debe estar entre 0 y 100" });
  estudiantes[index] = {
    ...estudiantes[index],
    nombre:   nombre   ?? estudiantes[index].nombre,
    carrera:  carrera  ?? estudiantes[index].carrera,
    nota:     nota     ?? estudiantes[index].nota,
    estado:   estado   ?? estudiantes[index].estado,
    semestre: semestre ?? estudiantes[index].semestre,
    email:    email    ?? estudiantes[index].email,
  };
  res.status(200).json({ ok: true, mensaje: "Estudiante actualizado", datos: estudiantes[index] });
});

app.patch("/api/estudiantes/:id/nota", (req, res) => {
  const id = parseInt(req.params.id);
  const index = estudiantes.findIndex(e => e.id === id);
  if (index === -1) return res.status(404).json({ ok: false, mensaje: `Estudiante con id ${id} no encontrado` });
  const { nota } = req.body;
  if (nota === undefined || nota < 0 || nota > 100)
    return res.status(400).json({ ok: false, mensaje: "Nota requerida y debe estar entre 0 y 100" });
  const notaAnterior = estudiantes[index].nota;
  estudiantes[index].nota = nota;
  res.status(200).json({ ok: true, mensaje: "Nota actualizada", datos: { id, notaAnterior, notaNueva: nota, estudiante: estudiantes[index] } });
});

app.delete("/api/estudiantes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = estudiantes.findIndex(e => e.id === id);
  if (index === -1) return res.status(404).json({ ok: false, mensaje: `Estudiante con id ${id} no encontrado` });
  const eliminado = estudiantes.splice(index, 1)[0];
  res.status(200).json({ ok: true, mensaje: "Estudiante eliminado exitosamente", datos: eliminado });
});

app.listen(PORT, () => {
  console.log(`\n🚀  Servidor    → http://localhost:${PORT}`);
  console.log(`🎨  Dashboard   → http://localhost:${PORT}`);
  console.log(`📡  API         → http://localhost:${PORT}/api\n`);
});
