# Rumbo · Sustentación: guion de la demo, preguntas del jurado e imágenes

Presentación: https://claude.ai/artifact/Ccrui5BouwMkKe9vYjGp3D (privada hasta que la compartas).
Las notas del orador de cada diapositiva están en la presentación, con el tiempo estimado entre corchetes.

## Tiempos

| # | Diapositiva | Tiempo |
|---|---|---|
| 1 | Portada | 0:20 |
| 2 | En el campamento, el registro vuelve al papel | 0:40 |
| 3 | La PNPJ 2026 cambió el modelo y no trajo herramientas | 0:50 |
| 4 | Rumbo sirve a tres actores con papeles distintos | 0:35 |
| 5 | Rumbo une el registro y la consulta de la norma | 0:35 |
| 6 | Demo 1: registrar un avance toma cuatro pasos | 1:30 |
| 7 | La app calcula la fase con la regla oficial | 0:55 |
| 8 | Rumbo funciona sin señal en el campamento | 0:55 |
| 9 | Demo 2: el asistente responde citando documento y página | 1:10 |
| 10 | Todo vive en el teléfono y se sincroniza con Supabase | 0:50 |
| 11 | Rumbo guarda lo mínimo sobre los jóvenes | 0:40 |
| 12 | Ninguna herramienta actual sigue la PNPJ 2026 | 0:40 |
| 13 | El piloto se autofinancia y luego escala con la ASC | 0:45 |
| 14 | La app funciona; falta probarla en el campo | 0:40 |
| 15 | Cierre y preguntas | 0:25 |
| | **Total** | **≈ 11:10** |
| 16–20 | Anexo (solo si preguntan) | — |

## Guion de la demo en vivo

**Preparación (el día antes)**
- Instala la versión final en el teléfono e inicia sesión. La sesión persiste y la app abre sin conexión.
- Usa datos ficticios. Por ejemplo, inscribe antes a «Samuel Díaz» con algunas insignias, para que tenga una fase distinta de Aspirante. Valentina se inscribe en vivo.
- Comprueba que te quedan preguntas del cupo diario del asistente.
- Activa el modo «No molestar», sube el brillo y conecta la pantalla del teléfono al proyector (scrcpy, Vysor o cable HDMI). Pruébalo en la sala si puedes.

**Demo 1: registro (≈ 1:30, diapositiva 6)**
1. Pestaña Nómadas → **Inscribir** → «Valentina Rojas» → Guardar. *«Inscribo a una Nómada ficticia.»*
2. Abre su perfil: aparece como Aspirante, con las barras hacia Caminante.
3. **Registrar** → paso 1, rumbo Carácter → paso 2, una competencia → paso 3, nivel N1, y lees en voz alta el comportamiento observado → paso 4, marcas una estrategia → resumen → Guardar.
4. **Otorgar insignia** del rumbo → nivel N1 → la app muestra la fase antes y después → Confirmar.
5. Vuelve al perfil de Samuel y otorga la insignia que le falta para pasar a Caminante. *«La fase cambió sola, con la regla de la Cartografía.»*

**Demo 2: asistente (≈ 1:10, diapositiva 9)**
1. Pestaña Asistente → escribe «¿Qué es la Hoja de Travesía?» o usa una pregunta sugerida.
2. Mientras responde, di la línea del RAG: *«Primero busca en los documentos oficiales y después redacta solo con lo que encontró.»*
3. Toca una cita [n] y muestra el documento, la página y el fragmento.

**Extra de 15 s, si sobra tiempo (diapositiva 8):** activa el modo avión → registra algo → muestra el indicador de cambios pendientes → quita el modo avión → «Sincronizar ahora».

**Plan B**
- **Sin red** (falla el asistente): la diapositiva 9 tiene una captura real de una respuesta con citas. Di: *«Esta es una respuesta real del asistente.»* El registro funciona igual, porque es offline.
- **Falla el teléfono o la proyección:** quédate en las diapositivas 6 y 9 y recorre las capturas. Explica cada paso con el mismo texto que la demo en vivo.
- **Se agota el cupo del asistente:** usa la captura y menciona que el cupo existe a propósito, para controlar el costo (anexo, diapositiva 20).

## Diez preguntas probables del jurado

1. **¿Por qué no usaron PowerSync u otra solución de sincronización ya hecha?**
   Fue una decisión por comodidad. Ya trabajaba con expo-sqlite y Supabase, y el modelo de datos es pequeño y casi todo es solo de inserción, así que una cola propia alcanzaba. Además, la lógica de la cola está cubierta por las pruebas unitarias. Si el uso crece, PowerSync sigue siendo una opción.

2. **¿Qué pasa si dos dirigentes editan al mismo Nómada a la vez?**
   Cada edición lleva la versión (`updated_at`) en que se basó. Si otro dirigente ya había cambiado el registro, gana la última escritura y la app muestra un aviso visible. Los registros de progresión y las insignias no chocan, porque son solo de inserción.

3. **¿Cómo evitan que la IA invente?**
   - La IA redacta solo con los fragmentos recuperados de los cuatro documentos oficiales, y cada afirmación lleva su cita [n] con documento y página.
   - El dirigente siempre puede abrir la fuente y verificarla.

4. **¿Cuánto cuesta operar Rumbo?**
   Hay dos costos, ambos estimados y sin validar:
   - **Nube:** el piloto cabe en el plan gratuito de Supabase; al escalar, el plan Pro cuesta USD 25 al mes.
   - **IA:** con Claude Haiku 5.5 (USD 0,10 por millón de tokens de entrada y USD 0,50 por millón de salida), una pregunta de unos 5.000 tokens de entrada y 600 de salida cuesta cerca de USD 0,0008. Con 10 dirigentes que llenen el cupo de 40 preguntas todos los días serían unas 12.000 preguntas al mes, menos de USD 10. Las consultas a Voyage son textos cortos y cuestan casi nada; la ingesta de los documentos ya se hizo.

5. **¿Cómo cumplen la Ley 1581?**
   - Solo se guardan nombre y apellido.
   - Borrar a un Nómada elimina toda su progresión en el servidor y en todos los teléfonos.
   - Los datos locales se borran al cerrar sesión.
   - La IA nunca recibe datos de los jóvenes y no guarda conversaciones.
   - No hay publicidad ni analítica de terceros.
   - Lo pendiente es institucional: la autorización de los acudientes, la política de tratamiento de datos y la transferencia internacional.

6. **¿Qué pasa si el teléfono se pierde o se daña en el campamento?**
   Lo que ya se sincronizó está en el servidor y aparece al iniciar sesión en otro teléfono. Solo se pierde lo que nunca alcanzó a subir. Por eso la app sincroniza poco después de cada cambio, en cuanto hay señal.

7. **¿Cómo impiden que un dirigente vea datos de otra comunidad?**
   Con Row Level Security en Postgres: la regla vive en la base de datos, no en la interfaz. Aunque alguien modifique la app, el servidor no le entrega filas de otra comunidad.

8. **¿Por qué Claude Haiku y no un modelo más grande?**
   Por costo y latencia en un piloto. La tarea es redactar a partir de fragmentos ya recuperados, no razonar desde cero. El modelo puede cambiarse en la Edge Function sin publicar una nueva versión de la app.

9. **¿La ASC ya aprobó la herramienta?**
   Todavía no. El siguiente paso es evaluar el prototipo con la comunidad de prueba, la Comunidad Westminster. Con esos resultados se abre la conversación con la DNDI. Aún no hay resultados de uso.

10. **¿Qué pasa cuando la ASC actualice la política o los documentos?**
    Hay que volver a ejecutar la ingesta: dividir los documentos en fragmentos, generar los embeddings y cargarlos. El contenido pedagógico estructurado (competencias y oportunidades) se actualiza con una migración y el *seed*. Esto es parte de la curaduría pedagógica del Canvas.

## Imágenes

En la presentación se usan, de `presentacion/imagenes/`:
- la foto del campamento (diapositiva 2);
- la hoja de Excel recortada, con los nombres de los jóvenes pixelados (diapositiva 3);
- el perfil del Nómada y la respuesta del asistente (diapositiva 5);
- el paso 3 del registro y la insignia (diapositiva 6);
- el aviso «1 cambio por enviar» (diapositiva 8);
- la cita abierta del asistente (diapositiva 9).

La captura de la lista de Nómadas con varios nombres no se usa.
