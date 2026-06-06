# TaskFlow

> **Estado:** Idea / Maquetado visual — sin backend ni base de datos.

TaskFlow es la propuesta visual de una aplicación web para organizar tareas personales con un dashboard moderno, lista de tareas y panel de notificaciones. Este repositorio contiene **únicamente el frontend estático** (HTML, CSS y JavaScript vanilla) construido como un mockup navegable.

## Aviso importante

- **No hay base de datos.** El proyecto está construido solo con `HTML`, `CSS` y `JavaScript` puro. No existe backend, API, ni persistencia real.
- **El panel de notificaciones NO está conectado con el dashboard.** La página `notificaciones.html` es una vista estática de diseño: no recibe eventos, no consulta tareas, no muestra notificaciones reales generadas desde `login_beta.html` ni desde `listatarea.html`. Es solo una maqueta visual de cómo se vería esa sección.
- Toda la "persistencia" de tareas que ves al probar el proyecto se guarda en `localStorage` del navegador y es local a tu equipo. No hay sincronización entre usuarios ni entre dispositivos.
- Los formularios de login y registro no autentican contra ningún servicio. Cualquier dato escrito se descarta al recargar.

## Capturas / vistas incluidas

| Vista | Archivo | Descripción |
|------|---------|-------------|
| Login / Registro | `html/index.html` | Pantalla de inicio de sesión con panel alterno de registro y popup de bienvenida. |
| Dashboard | `html/login_beta.html` | Vista principal con resumen de tareas pendientes, próxima tarea y modal para crear tareas. |
| Lista de tareas | `html/listatarea.html` | Listado completo con totales, pendientes, completadas y próxima tarea. |
| Notificaciones | `html/notificaciones.html` | **Vista de diseño, sin conexión con el dashboard.** Solo muestra elementos estáticos. |

## Estructura del proyecto

```
.
├── html/
│   ├── index.html          # Login / Registro
│   ├── login_beta.html     # Dashboard
│   ├── listatarea.html     # Lista de tareas
│   └── notificaciones.html # Panel de notificaciones (maqueta)
├── styles/
│   ├── style.css           # Estilos del login
│   ├── style2.css          # Estilos del dashboard
│   ├── style-listatarea.css# Estilos de la lista de tareas
│   └── style_noti.css      # Estilos de notificaciones
├── js/
│   ├── script.js           # Lógica del login (popup, transición)
│   ├── script2.js          # Lógica del dashboard (tareas en localStorage)
│   └── listatarea.js       # Lógica de la lista de tareas
├── img/                    # Imágenes, íconos y fondos
├── .gitignore
└── README.md
```

## Cómo abrirlo en local

No requiere instalar nada. Solo abre el archivo `html/index.html` en tu navegador (doble clic) o, recomendado, sirve la carpeta con un servidor estático para evitar restricciones del navegador:

```bash
# Con Python 3
python -m http.server 8000

# Con Node (si tienes npx)
npx serve .
```

Luego visita `http://localhost:8000/html/index.html`.

## Próximos pasos (ideas para una versión futura)

- Conectar el panel de notificaciones con el dashboard para mostrar alertas reales de tareas próximas.
- Agregar autenticación y persistencia real (backend + base de datos).
- Sincronización entre dispositivos.
- Modo oscuro / claro persistente.
- Filtros y búsqueda en la lista de tareas.

## Licencia

Proyecto de uso personal / educativo.
