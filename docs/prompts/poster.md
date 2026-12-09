# Prompt: póster académico de Rumbo

## Tu tarea
Eres diseñador de información y comunicador científico. Diseña el **contenido y la maquetación de un póster académico** para presentar la app Rumbo en la muestra del curso *Desarrollo de Aplicaciones para Dispositivos Móviles*. Lo leerán docentes, compañeros y dirigentes scouts, de pie y a 1–2 metros.

## Formato
- **Tamaño:** `[COMPLETAR: p. ej. 90 × 120 cm vertical / A0]`. Si no se indica, usa A0 vertical (84,1 × 118,9 cm).
- **Retícula** de 3 columnas con márgenes de 3 cm.
- **Texto total:** máximo unas 600 palabras. Debe entenderse en 30 segundos (título, imagen central, 3 mensajes) y profundizarse en 5 minutos.
- **Tipografía:** Jost (o Futura si hay licencia).
  - Título de 110–140 pt.
  - Secciones de 48–60 pt.
  - Cuerpo de 28–32 pt.
- **Colores:**
  - fondo `#E6EAF3` con bloques blancos de esquinas redondeadas (24 px a escala);
  - franja superior y pie en morado `#4D006E`;
  - acentos en amarillo `#FFCD00`;
  - títulos en azul `#233E97`.
- **Contraste:** mínimo WCAG AA.

## Estructura requerida
1. **Encabezado** (franja morada):
   - título "Rumbo";
   - subtítulo "Seguimiento offline de la progresión de la Comunidad de Nómadas Scout con asistente normativo de IA";
   - autor(es) y universidad;
   - emblema de Nómadas y logo de Scouts de Colombia.
2. **El problema:** la cartilla física, el Excel informal, la PNPJ 2026 y la falta de señal en campamento. Un dato llamativo: la política anterior duró más de 10 años.
3. **La solución:** la doble función (registro + consulta normativa) y 3 o 4 íconos de funcionalidades.
4. **Elemento central:** 2 o 3 **capturas de la app en marcos de teléfono** (lista de Nómadas, perfil con fase, asistente con fuentes), con datos ficticios.
5. **Modelo pedagógico:** diagrama de los 6 rumbos con sus ilustraciones y la escalera de 5 fases, con la tabla de requisitos simplificada y los colores de nivel.
6. **Arquitectura:** diagrama de flujo `Dispositivo (SQLite + outbox) ⇄ Supabase (Postgres + RLS)` y un segundo flujo `Pregunta → embeddings → búsqueda híbrida pgvector → Claude Haiku 5.5 → respuesta con citas`.
7. **Innovación:** las 3 diferencias frente a Scoutbook y SIScout, en una tabla comparativa pequeña con ✓ y ✗.
8. **Privacidad y ética:** Ley 1581, datos mínimos, la IA nunca ve datos de los jóvenes, sin publicidad.
9. **Cifras:**
   - 22 competencias;
   - 132 oportunidades de aprendizaje;
   - 420 fragmentos en la base de conocimiento;
   - 18 pruebas unitarias;
   - funciona sin conexión.
10. **Estado y siguientes pasos**, más un **código QR** a `[COMPLETAR: URL del repositorio o video]`.
11. **Pie** (morado): referencias abreviadas (PNPJ 2026, Guía del Dirigente, Cartografía Nómada 2026) y el agradecimiento a la Comunidad Westminster.

## Entregables
1. Un boceto en texto de la retícula: qué va en cada columna y fila, con proporciones.
2. El texto final de cada bloque, ya editado y listo para pegar.
3. La especificación de cada diagrama: nodos, flechas, etiquetas y colores, para dibujarlo en Figma, Canva o draw.io.
4. Una lista de verificación final: legibilidad a 2 m, contraste, ortografía, que no haya datos personales y que se citen las fuentes.

## Reglas
- Español de Colombia, frases cortas, voz activa, sin jerga innecesaria. Si usas términos técnicos (RAG, offline-first, RLS), explícalos en pocas palabras.
- No inventes resultados de uso ni métricas de satisfacción. El piloto de campo está pendiente.
- Los logos y las ilustraciones pertenecen a la ASC; indícalo en letra pequeña.


## Contexto completo del proyecto Rumbo

> Usa solo la información de esta sección. No inventes cifras, nombres de personas, resultados de usuarios ni métricas que no estén aquí. Lo que falte, márcalo como `[COMPLETAR: …]`.

### Identificación
- **Nombre:** Rumbo.
- **Tipo:** aplicación móvil (Android primero; iOS desde la misma base de código).
- **Contexto académico:** proyecto del curso *Desarrollo de Aplicaciones para Dispositivos Móviles*, 2026.
- **Autor(es):** `[COMPLETAR: nombre(s), programa, universidad, correo institucional]`.
- **Usuarios directos:** dirigentes (adultos voluntarios) de la rama **Comunidad de Nómadas Scout** de la **Asociación Scouts de Colombia (ASC)**.
- **Beneficiarios indirectos:** los Nómadas Scout, jóvenes de 15 a 17 años. No usan la app.
- **Piloto:** Comunidad Westminster (Región Scout Bogotá).
- **Lema de marca:** "Traduciendo la Política Nacional en experiencias reales".

### Problema
- En 2026 la ASC publicó la nueva **Política Nacional de Programa de Jóvenes (PNPJ 2026)**, que reemplaza una política vigente por más de diez años.
- Antes, la progresión personal se registraba en una **cartilla física con firmas**. Como no alcanzaba, los dirigentes usaban **hojas de Excel informales**: la necesidad de una herramienta digital ya existía.
- La reforma afectó sobre todo a la rama de Comunidad. Cambió de nombre a *Comunidad Nómada* y adoptó un modelo nuevo de progresión por **áreas de crecimiento (rumbos)** y **competencias**.
- Fuera de los documentos oficiales (PDF extensos) no existía ninguna herramienta de apoyo. Eso dificulta una transición que ya había sido difícil de aceptar dentro de la Asociación.
- Las actividades de la rama ocurren en **campamentos y salidas sin conectividad garantizada**.

### Solución: doble función
1. **Herramienta de registro:** seguimiento estructurado de la progresión de cada Nómada según el modelo oficial.
2. **Consulta normativa:** las competencias del modelo, sus oportunidades de aprendizaje y un **asistente con IA** que responde dudas citando los documentos oficiales.

Alcance: la consulta cubre las competencias y su relación con la progresión. No digitaliza íntegramente la política, que sigue en los documentos oficiales.

### Modelo pedagógico (fuente: Guía para el Dirigente de Comunidad y Cartografía Nómada 2026)
- **6 rumbos (áreas de crecimiento)**, cada uno con nombre simbólico e ilustración:
  - Corporalidad: Huella Descalza.
  - Creatividad: Engranaje.
  - Afectividad: Nudo de Corazón.
  - Carácter: Brújula.
  - Sociabilidad: Puente.
  - Espiritualidad: Fuego.
- **22 prioridades educativas**, con **22 competencias** (una por prioridad).
- **3 niveles de desempeño**, cada uno con su color:
  - N1 Exploración (amarillo mostaza `#F6B619`).
  - N2 Aplicación (mandarina `#EF7A22`).
  - N3 Profundización (rojo coral `#EE453B`).
- **Papel del dirigente por nivel:** Apoyar (N1), Acompañar (N2), Enlazar (N3), con **14 acciones del dirigente** en total.
- **Fases de progresión** (regla de la Cartografía Nómada 2026, p. 28, que prevalece sobre la Guía). Se calculan desde la insignia más reciente de cada rumbo:

| Fase | Rumbos en N1 o más | en N2 o más | en N3 |
|---|---|---|---|
| Aspirante | punto de partida | | |
| Nómada Caminante de los Bosques | 4 | 1 | 0 |
| Nómada Pionero de la Montaña | 6 | 2 | 0 |
| Nómada Visionario de los Ríos | 6 | 6 | 3 |
| Nómada Líder del Sol | 6 | 6 | 6 |

- Contenido de la Cartografía incorporado a la app:
  - una introducción por rumbo;
  - título y lema de cada competencia;
  - **132 oportunidades de aprendizaje sugeridas** (2 por competencia y nivel), cada una con su página impresa citada.

### Funcionalidades implementadas
- **Inicio de sesión** de dirigentes. La sesión es persistente y la app **abre sin conexión** aunque el token haya vencido, gracias al perfil guardado en el dispositivo.
- **Nómadas:**
  - lista con búsqueda que ignora tildes;
  - filtros Activos, Retirados y Todos, con conteos;
  - fase y fecha del último registro de cada uno;
  - inscribir, editar, retirar o reactivar, y eliminar (borrado definitivo, Ley 1581).
- **Perfil del Nómada:**
  - tarjeta de fase con barras de progreso hacia la siguiente fase;
  - cuadrícula de los 6 rumbos con su nivel actual;
  - historial de registros agrupado.
- **Registro de progresión:** asistente de 4 pasos.
  1. Rumbo.
  2. Competencia.
  3. Nivel, con el comportamiento observado.
  4. Estrategias del dirigente aplicadas, y resumen.
- **Insignias de rumbo:** el dirigente elige el nivel; la app muestra la fase antes y después y pide confirmación.
- **Competencias:** navegador por rumbo con buscador. Cada competencia tiene un detalle con su enunciado, las oportunidades de aprendizaje por nivel, el papel del dirigente y la cita de la fuente.
- **Glosario:** 15 términos del programa con su fuente (rumbo, fases, Apoyar/Acompañar/Enlazar, Hoja de Travesía, Atlas de Travesías, Diario de Ruta…).
- **Asistente normativo (RAG):** chat en español que responde solo con los documentos oficiales. Cita cada afirmación con `[n]` y muestra documento, página y fragmento. Tiene preguntas sugeridas y cupo diario por dirigente.
- **Sincronización:**
  - indicador en el encabezado;
  - hoja con el estado, los cambios pendientes y avisos de conflicto;
  - botón "Sincronizar ahora".
- **Cuenta:** perfil, glosario, privacidad, versión, y cerrar sesión con advertencia si hay cambios sin sincronizar.

### Arquitectura técnica
- **Stack:**
  - Expo SDK 58, React Native 0.88, TypeScript estricto.
  - Expo Router (navegación por archivos, rutas tipadas) y React Compiler.
  - React Native Paper (Material Design 3) con la tipografía Jost.
- **Local-first (offline primero):** SQLite en el dispositivo (expo-sqlite) es la fuente de verdad de todas las pantallas. Las pantallas usan *live queries* que se vuelven a ejecutar cuando cambia una tabla.
- **Outbox:**
  - Cada escritura va a SQLite y, en la misma transacción, a una cola de operaciones pendientes.
  - La cola **combina** lo que aún no llegó al servidor:
    - las ediciones se funden en una inscripción pendiente;
    - las ediciones consecutivas se unen en un solo parche;
    - borrar un Nómada nunca subido no envía nada.
- **Push:**
  - Envía las operaciones en orden.
  - Registros e insignias usan **UUID generados en el cliente** y son solo de inserción, así que reenviarlos es idempotente.
  - Cada registro con sus estrategias se escribe de forma **atómica** con una función RPC de Postgres (`record_progression`).
- **Pull:** incremental por una columna `synced_at` que mantiene el servidor, en páginas de 500. Los borrados del servidor llegan como **lápidas** (`deleted_row`), que solo guardan el id.
- **Conflictos:**
  - Cada edición lleva la versión (`updated_at`) en que se basó.
  - Si otro dirigente editó antes, gana la última escritura y se registra un aviso visible.
  - Si el servidor rechaza un cambio (por ejemplo, el Nómada fue borrado), el cambio se revierte localmente y se explica.
- **Disparadores de sincronización:**
  - al iniciar sesión;
  - al volver la conexión (NetInfo);
  - al volver la app a primer plano;
  - cada 5 minutos;
  - poco después de cada cambio local.
  - Con errores de red, reintenta con *backoff* exponencial de 15 s a 5 min.
- **Backend: Supabase**
  - Postgres, Auth y Edge Functions.
  - **Row Level Security:** cada dirigente solo ve y modifica datos de su propia comunidad. Se impone en la base de datos, no en la interfaz.
  - 6 migraciones SQL versionadas.
- **Asistente (RAG):**
  - Corpus: Cartografía Nómada 2026, Guía para el Dirigente de Comunidad, Proyecto Educativo 2022–2032 y perfil del Jefe de Comunidad.
  - Ingesta: los documentos se dividen en **420 fragmentos** con su número de página.
  - Embeddings: **Voyage `voyage-4`** (1024 dimensiones, multilingüe) guardados con **pgvector**.
  - **Búsqueda híbrida:** similitud vectorial + texto completo en español, fusionadas con *Reciprocal Rank Fusion*.
  - Generación: **Claude Haiku 5.5** (`claude-haiku-5-5`, Anthropic) en una Edge Function. Elegido por costo y latencia, por ser un piloto.
  - Seguridad de la función:
    - verifica el JWT y que el usuario sea dirigente;
    - aplica un cupo diario (40 preguntas por defecto);
    - las llaves de API solo existen en el servidor.
  - Conjunto de evaluación con 11 preguntas, incluidas preguntas fuera de alcance.
- **Calidad:** pruebas unitarias con Jest (18, todas pasan) sobre las reglas de fases y la lógica del outbox; lint con ESLint y verificación de tipos con TypeScript.
- **Tamaño aproximado:** unas 5.700 líneas de TypeScript en 58 archivos, 16 pantallas y unas 900 líneas de SQL y Edge Function.

### Protección de datos (Ley 1581 de 2012, Colombia)
- Datos mínimos: solo nombre y apellido de Nómadas inscritos en la ASC. Nada de salud, documentos de identidad ni contactos.
- Borrar un Nómada elimina toda su progresión en el servidor y en todos los dispositivos.
- Los datos locales se borran al cerrar sesión o si entra otro dirigente en el mismo dispositivo.
- El asistente **nunca recibe datos de los Nómadas** y no guarda conversaciones; solo un conteo diario por dirigente.
- Sin publicidad ni analítica de terceros.
- Política de dirigentes: el historial conserva su autor. Un dirigente que se va se bloquea en Auth, no se borra.
- Pendientes institucionales, no técnicos:
  - autorización de los acudientes;
  - política de tratamiento de datos;
  - transferencia internacional (Supabase, Anthropic y Voyage alojados fuera de Colombia).

### Diferenciación e innovación
1. **Fidelidad normativa:** mapea exactamente la estructura oficial de la ASC (rumbos, competencias, niveles, fases), no una taxonomía genérica de logros.
2. **Offline-first con resolución de conflictos** para campamentos sin señal.
3. **Asistente con IA que cita fuentes** (documento y página) y responde solo desde los documentos oficiales.
4. **Oportunidad:** la política es de 2026 y no existe otra herramienta digital para ella dentro de la ASC.

### Comparables
- **Scoutbook (Boy Scouts of America):**
  - qué es: registro oficial de avances, más calendario, mensajería y pagos;
  - por qué no sirve aquí: depende de los registros de BSA, es web y no es offline-first.
- **SIScout (ASC; también en Ecuador, Honduras, Panamá y República Dominicana):**
  - qué es: censo y administración (inscripciones, datos personales, eventos, presupuesto);
  - por qué no sirve aquí: no hace seguimiento de progresión ni de competencias.
- Ninguno cubre el seguimiento pedagógico del modelo PNPJ 2026.

### Modelo de negocio (Canvas)
- **Segmentos:** dirigentes de Comunidad Nómada (usuarios); ASC y su Dirección Nacional de Desarrollo Institucional (DNDI) para la adopción institucional; Nómadas de 15 a 17 años (beneficiarios).
- **Propuesta de valor:** mapeo pedagógico oficial PNPJ 2026, arquitectura offline-first, gratuita y sin publicidad (ética y segura con datos de menores).
- **Canales, en tres fases:**
  1. Google Play.
  2. Difusión regional (Región Scout Bogotá).
  3. Escalamiento nacional (DNDI y Comisión Nacional de Nómadas Scout).
- **Relación con clientes:** soporte humano directo en el piloto; asistente normativo en el escalamiento.
- **Recursos clave:**
  - el código con base de datos offline;
  - el conocimiento del dominio (el desarrollador es dirigente activo de la rama);
  - los documentos oficiales;
  - el capital relacional (DNDI, Región Bogotá).
- **Actividades clave:** desarrollo y mantenimiento, curaduría pedagógica, mantenimiento del pipeline de IA, gestión institucional.
- **Socios clave:** DNDI, Comunidad Westminster, Región Scout Bogotá.
- **Costos:** infraestructura en la nube (Supabase) y costos de API de IA (Anthropic y Voyage, por uso); sin gastos de marketing.
- **Ingresos:** sin ánimo de lucro. Piloto autofinanciado; escalamiento con asignación presupuestal institucional de la ASC.
- **Licencia:** uso no comercial (tipo Creative Commons NC) si se libera el código.

### Identidad visual
- **Colores:**
  - azul Comunidad `#233E97` (primario; es el color de la rama en scout.org.co);
  - morado ASC `#4D006E` (barras de navegación, como el encabezado y el pie del sitio web);
  - amarillo `#FFCD00` (acentos y llamados a la acción);
  - lienzo azul suave `#E6EAF3` con tarjetas blancas;
  - más los tres colores de nivel indicados arriba.
- **Tipografía:** Jost, alternativa libre de Futura (la fuente oficial, que tiene licencia).
- **Recursos gráficos** en `assets/brand/`, extraídos de la Cartografía Nómada 2026:
  - emblema de Nómadas y logo de Scouts de Colombia;
  - 6 ilustraciones de rumbos;
  - 4 ilustraciones de fases.
  - Pertenecen a la ASC.
- **Capturas reales de la app** en `refs/`:
  - lista de Nómadas con encabezado y barra inferior;
  - asistente con fuentes citadas.
  - Antes de publicarlas, cambia o difumina cualquier nombre real de un joven, o usa datos ficticios.

### Estado y trabajo futuro
- **Hecho:** todo lo descrito arriba. Backend desplegado (migraciones, seed, Edge Function) y base de conocimiento cargada.
- **Pendiente:**
  - pruebas de campo con dirigentes del piloto (sin resultados aún: no inventes métricas de usuarios);
  - publicación en Google Play;
  - compilación iOS;
  - evaluación formal del asistente (`npm run eval:assistant`): `[COMPLETAR: resultado X/11 si ya se corrió]`;
  - autorización de acudientes y política de datos con la ASC.
- **Ideas futuras:**
  - reportes por comunidad para Jefes de Grupo;
  - exportar el historial de un Nómada (certificados de fase);
  - notificaciones;
  - ampliar el corpus del asistente a otras ramas.
