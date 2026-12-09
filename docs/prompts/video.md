# Prompt: video pitch de Rumbo (máximo 3 minutos)

## Tu tarea
Eres guionista y director de **videos pitch** de startups y productos sociales. Escribe el **guion completo y el plan de producción** de un video que **venda** Rumbo. Tiene que convencer a quien lo vea de que la app resuelve un problema real, de que funciona y de que merece adoptarse y apoyarse.

**Público:**
- docentes evaluadores del curso *Desarrollo de Aplicaciones para Dispositivos Móviles*;
- dirigentes scouts, que son los usuarios potenciales;
- quienes deciden en la Asociación Scouts de Colombia: la DNDI y la Comisión Nacional de Nómadas Scout.

**Objetivo:** que al terminar piensen "lo necesitamos" y den el siguiente paso: apoyar el piloto, adoptarla o descargarla.

## Formato
- **Duración máxima: 3:00.** La meta es entre 2:30 y 2:50. No puede pasar de 3 minutos.
- **16:9, 1080p.** Las grabaciones de pantalla del teléfono van en vertical, dentro de un marco de dispositivo y sobre fondo de marca.
- **Narración:** español de Colombia, unas 150 palabras por minuto (guion total de 380–430 palabras). Tono enérgico, seguro y humano. Es un pitch, no un tutorial.
- **Ritmo:** cortes cada 2–4 segundos y textos en pantalla breves (máximo 6 palabras) que refuercen la voz.
- **Subtítulos** quemados o en SRT, porque muchos lo verán sin sonido.
- **Identidad:**
  - placas en morado `#4D006E`;
  - textos en blanco y amarillo `#FFCD00`;
  - fondo `#E6EAF3`;
  - tipografía Jost;
  - emblema de Nómadas.
- **Música:** instrumental libre de derechos que crece hacia el cierre, a −18/−20 dB bajo la voz.

## Estructura pitch (marcas de tiempo orientativas)
1. **0:00–0:15, gancho emocional:**
   - un campamento, un joven que avanza y el dirigente que quiere reconocerlo, pero sin señal, con una cartilla de papel y un Excel en casa;
   - texto en pantalla: "Su progreso no puede perderse".
2. **0:15–0:40, el problema (dolor y urgencia):**
   - la PNPJ 2026 cambió todo el modelo: 6 rumbos, 22 competencias, 3 niveles y 5 fases;
   - no existe ninguna herramienta, solo PDF extensos;
   - la transición ha sido difícil;
   - una cifra o un contraste fuerte en pantalla.
3. **0:40–0:55, la solución en una frase:**
   - "Rumbo: la progresión de tu Comunidad en tu bolsillo, con o sin señal";
   - logo animado y la doble función: registrar y consultar.
4. **0:55–1:50, demo que vende** (grabación de pantalla con beneficios narrados, no instrucciones):
   - **Registrar en segundos:** el asistente de 4 pasos y otorgar una insignia; la fase sube ante tus ojos.
   - **Funciona sin señal:** modo avión → registrar → indicador de pendientes → vuelve la señal → todo sincronizado.
   - **Respuestas oficiales al instante:** preguntar "¿Qué necesita un Nómada para ser Pionero de la Montaña?" y recibir la respuesta con la página del documento citada.
   - **Todo el modelo a la mano:** las competencias y sus 132 oportunidades de aprendizaje.
5. **1:50–2:15, por qué Rumbo y no otra cosa (diferenciación y confianza):**
   - hecha por un dirigente activo de la rama y fiel al modelo oficial de la ASC;
   - frente a Scoutbook y SIScout, ninguno cubre esto (tabla de 3 segundos con ✓ y ✗);
   - segura: Ley 1581, datos mínimos, la IA nunca ve datos de los jóvenes, sin publicidad.
6. **2:15–2:40, visión e impacto:**
   - el camino Comunidad Westminster (piloto) → Región Scout Bogotá → nacional con la DNDI;
   - gratuita y sin ánimo de lucro;
   - "La primera herramienta para la nueva política".
7. **2:40–2:55, llamado a la acción y cierre:**
   - una petición concreta: "Súmate al piloto", "Llevémosla a todas las Comunidades del país";
   - el lema "Rumbo: traduciendo la Política Nacional en experiencias reales";
   - logo, autor(es), QR o enlace: `[COMPLETAR]`.

## Entregables
1. **Guion a dos columnas** (VIDEO | AUDIO) con marcas de tiempo, narración literal, textos en pantalla y conteo total de palabras y de duración (debe quedar en 3:00 o menos).
2. **Tres opciones de gancho** para los primeros 10 segundos (emocional, de dato y de pregunta), con tu recomendación.
3. **Lista de tomas:**
   - grabaciones de pantalla exactas (pantalla, acción, datos ficticios a usar, duración);
   - B-roll scout (campamento, fogata, uniforme, montaña);
   - animaciones.
4. **Guía de grabación de pantalla:**
   - datos de demostración ficticios: nombres inventados, nunca de jóvenes reales;
   - modo "No molestar";
   - barra de estado limpia;
   - grabar con scrcpy o `adb screenrecord` en Android;
   - toques resaltados.
5. **Dos animaciones simples:** el "sin señal → sincronizado" y el "pregunta → respuesta con cita".
6. **Archivo SRT** de subtítulos.
7. **Versión corta de 30 segundos** para redes, derivada del mismo material: gancho, solución, demo relámpago y llamado a la acción.
8. **Lista de verificación de publicación:**
   - duración ≤ 3:00;
   - derechos de la música;
   - logos de la ASC con atribución;
   - sin datos personales;
   - audio normalizado a −14 LUFS.

## Reglas
- **Vende beneficios, no funciones:** "registras en segundos" en vez de "tiene un asistente de 4 pasos". La tecnología (offline-first, RAG, Supabase, Claude Haiku 5.5) se menciona solo como respaldo de confianza, en una línea.
- **Pitch honesto:**
  - no inventes testimonios, usuarios, cifras de adopción ni ahorros de tiempo medidos;
  - el piloto de campo está pendiente;
  - las cifras permitidas son las del contexto (6 rumbos, 22 competencias, 132 oportunidades, 5 fases, más de 10 años de la política anterior);
  - si quieres un dato de impacto que no está, márcalo `[COMPLETAR: dato verificable]`.
- Si la sincronización no se puede grabar en vivo, simúlala de forma honesta con el modo avión.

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
