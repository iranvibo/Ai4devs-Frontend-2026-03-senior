# 📋 Plan de Proyecto: Interfaz Kanban de Candidatos

Este documento contiene la planificación detallada y el roadmap de tareas del Project Manager para la implementación de la nueva vista de **Posición en formato Kanban** en el portal de reclutamiento.

---

## 🎯 Objetivo de la Misión
Crear la interfaz `/positions/:id` (Tablero Kanban) que permita a los reclutadores gestionar visualmente los candidatos asociados a una vacante. Las tarjetas de candidatos podrán ser arrastradas y soltadas entre columnas que representan las diferentes fases del proceso de selección, actualizando en tiempo real el estado en la base de datos a través de peticiones HTTP.

---

## 🔗 Resumen Técnico de Integración

### 📡 APIs del Backend a Consumir
1. **Flujo de Proceso**: `GET http://localhost:3010/position/:id/interviewflow`
   * Devuelve el nombre de la posición y los pasos del proceso (`interviewSteps`) con su correspondiente `id` y `orderIndex`.
2. **Candidatos de la Posición**: `GET http://localhost:3010/position/:id/candidates`
   * Devuelve los candidatos inscritos en la posición, su puntuación media y su fase actual.
3. **Actualización de Fase**: `PUT http://localhost:3010/candidates/:id`
   * Actualiza el paso de la entrevista actual del candidato.
   * Body: `{ "applicationId": "N", "currentInterviewStep": "M" }`

### 🎨 Diseño y UX Premium
* **Alineación Visual**: Tablero limpio con columnas grises de bordes curvos, tarjetas blancas con sombras elevadas y micro-animaciones en hover y arrastre.
* **Puntuación en 3D**: La puntuación media (1-5) se renderizará de forma interactiva con **esferas verdes tridimensionales** estilizadas mediante gradientes radiales CSS (`radial-gradient`), tal como especifica el diseño de referencia.
* **Responsive (Adaptable)**:
  * **Desktop**: Columnas distribuidas de forma horizontal con scroll lateral.
  * **Móvil**: Columnas apiladas verticalmente ocupando el 100% de la anchura de pantalla de forma fluida.
* **Arrastrar y Soltar**: Implementación mediante **HTML5 Drag and Drop** nativo para máxima velocidad de respuesta y sin dependencias externas.
* **Actualización Optimista**: Actualización visual inmediata de la tarjeta al arrastrarla, con reversión automática (rollback) y alerta visual en caso de que falle la petición PUT al backend.

---

## 📅 Roadmap de Tareas (Checkbox de Progreso)

Utiliza estos checkboxes para marcar los avances a medida que el desarrollo progrese en el futuro.

### 🔌 Fase 1: Enrutamiento y Conexión de API
- [x] **Consolidar Rutas en TypeScript (`App.tsx`)**:
  - [x] Trasladar las rutas definidas en `App.js` al archivo TypeScript principal `App.tsx`.
  - [x] Eliminar `App.js` para limpiar el espacio de trabajo y evitar advertencias o fallos del compilador.
  - [x] Registrar la ruta dinámica `/positions/:id` apuntando al nuevo contenedor `PositionKanban.tsx`.
- [x] **Modificar el Listado de Posiciones (`Positions.tsx`)**:
  - [x] Reemplazar los IDs mockeados de las posiciones por IDs reales de la base de datos (e.g., `1`, `2`) para asegurar que el enrutamiento consulte vacantes existentes.
  - [x] Vincular el botón "Ver proceso" de cada tarjeta con la ruta `/positions/:id` usando el componente `Link` de `react-router-dom`.
- [x] **Modificar Servicios API (`src/services/candidateService.js`)**:
  - [x] Implementar la función `getPositionInterviewFlow(id)` para consumir `GET http://localhost:3010/position/:id/interviewflow`.
  - [x] Implementar la función `getPositionCandidates(id)` para consumir `GET http://localhost:3010/position/:id/candidates`.
  - [x] Implementar la función `updateCandidateStage(candidateId, applicationId, stepId)` para realizar la petición `PUT http://localhost:3010/candidates/:candidateId`.

### 🖥️ Fase 2: Componentes del Tablero Kanban
- [x] **Crear `CandidateCard.tsx` (Tarjetas de Candidatos)**:
  - [x] Diseñar el layout de la tarjeta con nombre completo del candidato.
  - [x] Implementar la visualización del score medio dibujando un bucle de esferas verdes tridimensionales en base al `averageScore`.
  - [x] Configurar los listeners nativos de drag: `draggable={true}`, `onDragStart` (guardando el ID del candidato y de la aplicación en el payload `dataTransfer`), y `onDragEnd`.
- [x] **Crear `KanbanColumn.tsx` (Columnas de Fase)**:
  - [x] Estructurar la columna con fondo sutil y cabecera indicativa que muestre el nombre del paso de entrevista y un indicador numérico de candidatos en esa fase (ej. `Technical Interview (2)`).
  - [x] Implementar receptores de arrastre: `onDragOver` (aplicando `preventDefault()`), `onDragEnter`/`onDragLeave` (para añadir una clase de hover activa y cambiar el color de fondo indicando que se puede soltar), y `onDrop`.
- [x] **Crear `PositionKanban.tsx` (Tablero Central)**:
  - [x] Diseñar la barra superior con el botón de retroceso (flecha a la izquierda), el título dinámico de la vacante y subtítulos contextuales.
  - [x] Implementar carga asíncrona mediante `Promise.all` para traer el flujo del proceso y los candidatos en paralelo.
  - [x] Organizar localmente el array de candidatos en un mapa/estructura de datos indexado por el ID de la etapa actual.
  - [x] Programar la función `handleDropCandidate` para mover la tarjeta de manera optimista en pantalla, enviar la petición al backend y hacer rollback con un mensaje/toast si la API falla.

### 🎨 Fase 3: Estilos Premium y Comportamiento Responsive
- [x] **Desarrollar el Diseño CSS (`PositionKanban.css` o `src/index.css`)**:
  - [x] Diseñar el grid de columnas fluidas horizontales para pantallas grandes con barras de scroll personalizadas y limpias.
  - [x] Escribir los Media Queries para dispositivos móviles (`@media (max-width: 768px)`) que ordenen las columnas en formato de lista vertical ocupando el 100% del ancho con márgenes optimizados.
  - [x] Dar volumen a los indicadores de score mediante gradientes radiales sofisticados: `radial-gradient(circle at 30% 30%, #52c41a 0%, #237804 100%)` y sombras difusas.
  - [x] Añadir efectos de transición suave para el movimiento y arrastre de las tarjetas.

### 🧪 Fase 4: Pruebas Unitarias y de Integración
- [x] **Desarrollar Pruebas con React Testing Library (`src/components/__tests__/PositionKanban.test.tsx`)**:
  - [x] Verificar que se muestran adecuadamente todas las columnas obtenidas de la API de flujo.
  - [x] Verificar que cada candidato se ubica exactamente en la columna que corresponde a su etapa actual.
  - [x] Simular eventos de drag-and-drop y constatar que se efectúe la petición HTTP PUT con los argumentos correctos.
  - [x] Verificar el comportamiento de tolerancia a fallos de red simulando un error en el PUT y confirmando que la tarjeta regrese a la columna original.
  - [x] Evaluar que el enlace de retroceso dirija correctamente a `/positions`.
