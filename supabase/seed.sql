-- Rumbo: seed data. Run after the migrations; safe to run again.
--
-- Reconstructed on 2026-12-08 from the live database. Catalog rows are
-- upserted, so editing a text here and re-running updates the database.
--
-- Normative catalog, transcribed from the Guía para el Dirigente de
-- Comunidad (ASC):
--   performance_level     3   p. 33-34
--   growth_area           6   p. 34-35
--   educational_priority 22   p. 27-30
--   competency           22   p. 27-30 (one per priority)
--   leader_action        14   p. 31-32 (Apoyar 4, Acompañar 5, Enlazar 5)
--
-- Program content, transcribed from the Cartografía Nómada 2026:
--   growth_area.intro          6
--   competency_guide          22   (title, tagline, printed page)
--   learning_opportunity     132   (2 per competency and level)
-- Note: competency 21 keeps the Guía's spelling "Práctica" (verb: "Practica").

-- ---------------------------------------------------------------------------
-- Performance levels (id = level ordinal)
-- ---------------------------------------------------------------------------
insert into public.performance_level (id, code, name, adult_role) values
  (1, 'N1', 'Exploración', 'Apoyar'),
  (2, 'N2', 'Aplicación', 'Acompañar'),
  (3, 'N3', 'Profundización', 'Enlazar')
on conflict (id) do update set
  code = excluded.code, name = excluded.name, adult_role = excluded.adult_role;

-- ---------------------------------------------------------------------------
-- Growth areas and their rumbos
-- ---------------------------------------------------------------------------
insert into public.growth_area (id, code, name, symbolic_name, sort_order) values
  (1, 'corporalidad', 'Corporalidad', 'Rumbo de la Huella Descalza', 1),
  (2, 'creatividad', 'Creatividad', 'Rumbo del Engranaje', 2),
  (3, 'afectividad', 'Afectividad', 'Rumbo del Nudo de Corazón', 3),
  (4, 'caracter', 'Carácter', 'Rumbo de la Brújula', 4),
  (5, 'sociabilidad', 'Sociabilidad', 'Rumbo del Puente', 5),
  (6, 'espiritualidad', 'Espiritualidad', 'Rumbo del Fuego', 6)
on conflict (id) do update set
  code = excluded.code, name = excluded.name,
  symbolic_name = excluded.symbolic_name, sort_order = excluded.sort_order;

-- ---------------------------------------------------------------------------
-- Educational priorities (id = area * 10 + order)
-- ---------------------------------------------------------------------------
insert into public.educational_priority (id, growth_area_id, name, sort_order) values
  (11, 1, 'Actividad física para un cuerpo y una mente equilibrada', 1),
  (12, 1, 'Hábitos saludables para una vida duradera (higiene, sueño, autocuidado...)', 2),
  (13, 1, 'Autocuidado - A Salvo del Peligro [ASP]', 3),
  (14, 1, 'Sexualidad', 4),
  (21, 2, 'Habilidades para la Innovación', 1),
  (22, 2, 'Educación en y para la era digital', 2),
  (23, 2, 'Pensamiento crítico', 3),
  (31, 3, 'Compromiso y acción para la igualdad de género', 1),
  (32, 3, 'Vida, placer y responsabilidad afectiva', 2),
  (33, 3, 'Empatía', 3),
  (34, 3, 'Autoestima', 4),
  (41, 4, 'Cultura de paz', 1),
  (42, 4, 'Autoconocimiento', 2),
  (43, 4, 'Resiliencia y adaptabilidad al cambio', 3),
  (44, 4, 'Resolución de problemas / conflictos', 4),
  (51, 5, 'Sensibilidad ambiental y desarrollo sostenible / Acciones para la mitigación del cambio climático', 1),
  (52, 5, 'Liderazgo para la innovación social', 2),
  (53, 5, 'Trabajo en equipo', 3),
  (54, 5, 'Interculturalidad', 4),
  (61, 6, 'Respeto por la vida', 1),
  (62, 6, 'Crecimiento Espiritual', 2),
  (63, 6, 'Trascendencia', 3)
on conflict (id) do update set
  growth_area_id = excluded.growth_area_id, name = excluded.name, sort_order = excluded.sort_order;

-- ---------------------------------------------------------------------------
-- Competencies (id = priority id)
-- ---------------------------------------------------------------------------
insert into public.competency (id, educational_priority_id, description) values
  (11, 11, 'Evalúa sus hábitos de actividad física, consolidando la práctica regular y autónoma de ejercicio como parte de sus estrategias de bienestar mental, promoviendo un estilo de vida activo y saludable que contribuya a su bienestar integral.'),
  (12, 12, 'Fortalece la implementación independiente de prácticas de higiene y cuidado corporal, patrones de descanso adecuados, alimentación nutritiva, estrategias para el manejo del estrés y previene activamente comportamientos perjudiciales para preservar su salud y bienestar a largo plazo.'),
  (13, 13, 'Asume un rol activo en la construcción de espacios seguros, demostrando habilidades para gestionar sus emociones promoviendo el bienestar propio y de quienes lo rodean, y sabiendo cómo actuar para protegerse y buscar ayuda de manera efectiva.'),
  (14, 14, 'Gestiona relaciones interpersonales respetuosas y seguras, estableciendo y manteniendo límites personales basados en la comprensión de la integridad propia y ajena, aplicando principios de comunicación efectiva, incluyendo el consentimiento explícito, y utiliza información veraz y confiable sobre salud sexual y reproductiva para la toma de decisiones responsables en sus relaciones.'),
  (21, 21, 'Práctica el pensamiento creativo, analizando problemas complejos de su entorno para generar ideas innovadoras y factibles, considerando diferentes perspectivas y argumentando el valor potencial de sus soluciones de manera colaborativa.'),
  (22, 22, 'Integra herramientas tecnológicas de manera reflexiva y responsable para profundizar su aprendizaje, interactuar y cooperar en entornos virtuales diversos, evaluando críticamente la información digital y adaptando sus estrategias de comunicación y colaboración a diferentes contextos en línea.'),
  (23, 23, 'Interpreta y compara información, ideas y argumentos de diferentes fuentes, evaluando su credibilidad y solidez para formular juicios fundamentados, con el propósito de definir su postura y justificar sus decisiones, anticipando posibles repercusiones en contextos más amplios.'),
  (31, 31, 'Cuestiona las normas y prácticas sociales que perpetúan la desigualdad de género en diversos contextos, evaluando críticamente los discursos y representaciones de género y proponiendo acciones concretas y fundamentadas para promover la igualdad y desafiar las discriminaciones de su entorno.'),
  (32, 32, 'Asume su sexualidad de manera consciente y responsable, construyendo relaciones basadas en la empatía, el respeto mutuo y la responsabilidad afectiva.'),
  (33, 33, 'Analiza las emociones y puntos de vista de los demás en diferentes contextos, identificando sus motivaciones y desafíos, y promoviendo activamente la comprensión mutua y el respeto a través de sus interacciones para construir bienestar a su alrededor.'),
  (34, 34, 'Cultiva sus valores personales y su autoimagen, asumiendo la importancia del respeto propio como base para el respeto hacia los demás, y aplicando habilidades de comunicación asertiva para construir relaciones significativas y respetuosas.'),
  (41, 41, 'Promueve la armonía en su entorno social mediante el respeto, la empatía y la cooperación, empleando estrategias de comunicación efectiva para mediar y resolver conflictos de forma responsable.'),
  (42, 42, 'Comprende la influencia de sus emociones, valores y creencias en sus decisiones y define sus aspiraciones e intereses a largo plazo al tomar decisiones importantes, reflexionar sobre dilemas y planificar sus metas futuras.'),
  (43, 43, 'Se adapta a situaciones adversas o inesperadas en diversos contextos, manteniendo una perspectiva optimista y aplicando estrategias flexibles para superar sus obstáculos, identificando las oportunidades de aprendizaje y desarrollo personal que surgen de cada experiencia.'),
  (44, 44, 'Evalúa problemas y conflictos en diversos contextos, aplicando habilidades de análisis para comprender sus causas y consecuencias, y utilizando la creatividad para generar soluciones viables, empleando el diálogo asertivo y la persuasión para facilitar acuerdos entre las partes.'),
  (51, 51, 'Aplica conocimientos y prácticas sostenibles para mitigar el cambio climático, adaptados a diferentes contextos, utilizando recursos tecnológicos y educativos, para contribuir a la protección del ambiente en su vida diaria.'),
  (52, 52, 'Ejecuta proyectos de impacto social utilizando habilidades de gestión y administración con sus pares para generar cambios positivos.'),
  (53, 53, 'Facilita la colaboración en equipos diversos, reconociendo y aprovechando las diferentes perspectivas y habilidades para la planificación y ejecución de tareas, aplicando estrategias para optimizar el trabajo en equipo.'),
  (54, 54, 'Comprende las dinámicas interculturales en diferentes contextos sociales, evaluando el impacto de estas en la configuración de identidades individuales y colectivas, y promoviendo el diálogo intercultural y el respeto por la pluralidad.'),
  (61, 61, 'Analiza la interdependencia vital entre los seres vivos evaluando las acciones que amenazan su integridad y promoviendo la protección y el bienestar de toda forma de vida desde una perspectiva ética.'),
  (62, 62, 'Aplica estrategias individuales para analizar sus valores y creencias en relación con conceptos trascendentales, y contribuye activamente en espacios de diálogo colectivo para construir una comprensión de diferentes visiones del mundo.'),
  (63, 63, 'Fortalece su autenticidad y coherencia, viviendo de acuerdo con sus valores internos y buscando un sentido profundo en sus relaciones y actividades.')
on conflict (id) do update set
  educational_priority_id = excluded.educational_priority_id, description = excluded.description;

-- ---------------------------------------------------------------------------
-- Leader actions per adult role (id = level * 10 + order)
-- ---------------------------------------------------------------------------
insert into public.leader_action (id, performance_level_id, description) values
  (11, 1, 'Explicar de manera sencilla el propósito de una actividad'),
  (12, 1, 'Animar la participación'),
  (13, 1, 'Asegurar que todos comprendan el reto'),
  (14, 1, 'Ayudar a superar los primeros obstáculos'),
  (21, 2, 'Plantear desafíos progresivos'),
  (22, 2, 'Observar la ejecución'),
  (23, 2, 'Hacer preguntas que inviten a reflexionar'),
  (24, 2, 'Dar retroalimentación oportuna'),
  (25, 2, 'Ayudar a organizar proyectos'),
  (31, 3, 'Facilitar contactos con organizaciones comunitarias'),
  (32, 3, 'Orientar hacia programas internacionales'),
  (33, 3, 'Apoyar en la construcción de proyectos de servicio'),
  (34, 3, 'Recomendar recursos externos'),
  (35, 3, 'Fortalecer los lazos con personas expertas')
on conflict (id) do update set
  performance_level_id = excluded.performance_level_id, description = excluded.description;

-- ---------------------------------------------------------------------------
-- Cartografía Nómada 2026: rumbo introductions, competency guides and
-- suggested learning opportunities (needs migration 20261209110000).
-- Extracted from the printed booklet; source_page cites it.
-- ---------------------------------------------------------------------------
update public.growth_area set intro = v.intro
from (values
  ('corporalidad', 'Tu cuerpo ya no es solo un instrumento de juego, es el territorio donde habitas. Este rumbo trata sobre hacerte responsable de tu bienestar físico y mental con autonomía real.'),
  ('creatividad', 'El engranaje conecta piezas diferentes para crear movimiento. Este rumbo trata sobre creatividad aplicada, tecnología como transformación y pensamiento crítico como defensa.'),
  ('afectividad', 'El nudo de corazón sostiene lo que importa. Este rumbo trata sobre igualdad como compromiso, responsabilidad afectiva como práctica, empatía como habilidad y autoestima como base.'),
  ('caracter', 'La brújula ahora eres tú: tus valores, tu coherencia, tu capacidad de mediar conflictos y tu resiliencia ante la incertidumbre.'),
  ('sociabilidad', 'El puente conecta orillas diferentes. Este rumbo trata sobre sostenibilidad, liderazgo como servicio, trabajo en equipo y diversidad cultural.'),
  ('espiritualidad', 'El fuego ilumina, calienta y transforma. Este rumbo trata sobre el sentido profundo de tu vida, tu búsqueda espiritual y la coherencia entre lo que crees y lo que haces.')
) as v (code, intro)
where growth_area.code = v.code;

insert into public.competency_guide (competency_id, title, tagline, source_page) values
  (11, 'Actividad física: Bienestar integral', 'No solo haces ejercicio: evalúas por qué, cómo y cuánto.', 32),
  (12, 'Hábitos saludables: Autonomía y prevención', 'Gestiona tu salud de forma independiente: alimentación, sueño, higiene, manejo del estrés.', 34),
  (13, 'Espacios seguros: Construir protección', 'No solo te proteges: construyes activamente espacios seguros para ti y para otros.', 38),
  (14, 'Sexualidad: Decisiones informadas y respetuosas', 'Gestionas tus relaciones con madurez: límites claros, consentimiento como principio no negociable, información veraz.', 40),
  (21, 'Innovación: Del problema a la solución', 'Ante problemas complejos, analiza desde diferentes perspectivas, genera ideas innovadoras pero factibles y argumenta su valor con solidez.', 44),
  (22, 'Tecnología: Herramienta de transformación', 'Usas la tecnología con criterio: como herramienta de aprendizaje, colaboración y transformación social.', 46),
  (23, 'Pensamiento crítico: Argumentar con fundamento', null, 50),
  (31, 'Igualdad de género: Cuestionar y actuar', null, 66),
  (32, 'Responsabilidad afectiva: Relaciones conscientes', null, 68),
  (33, 'Empatía: Comprender para transformar', 'Tu empatía ya no es solo sentir: es analizar, comprender motivaciones y actuar para construir bienestar colectivo.', 70),
  (34, 'Autoestima: Respeto propio como base', null, 74),
  (41, 'Cultura de paz: Mediar y transformar', null, 54),
  (42, 'Autoconocimiento: Definir mi rumbo', null, 56),
  (43, 'Resiliencia: Aprender de la adversidad', null, 58),
  (44, 'Resolución de conflictos: Analizar y persuadir', null, 62),
  (51, 'Sostenibilidad: Del discurso a la acción', 'La sostenibilidad no es un lema: es tu práctica diaria. Aplica conocimientos reales para mitigar el cambio climático.', 76),
  (52, 'Liderazgo: Gestionar para transformar', null, 78),
  (53, 'Trabajo en equipo: Diversidad como estrategia', null, 80),
  (54, 'Interculturalidad: Diálogo entre mundos', null, 84),
  (61, 'Respeto por la vida: Ética e interdependencia', 'Entiendes que toda vida está conectada. Actúas desde una perspectiva ética para proteger y promover el bienestar de toda forma de vida.', 88),
  (62, 'Crecimiento espiritual: Diálogo entre visiones', 'Explora tu espiritualidad con profundidad, participa en diálogos donde se encuentran visiones diferentes. No imponer tus ideas ni cerrarse a la de los otros: construir comprensión.', 90),
  (63, 'Trascendencia: Vivir con coherencia', null, 92)
on conflict (competency_id) do update set
  title = excluded.title, tagline = excluded.tagline, source_page = excluded.source_page;

insert into public.learning_opportunity (id, competency_id, performance_level_id, sort_order, description) values
  (111, 11, 1, 1, 'Analizo mis hábitos cotidianos de actividad física, identificando fortalezas, aspectos por mejorar y su influencia en mi bienestar físico y emocional mediante registros y reflexiones personales.'),
  (112, 11, 1, 2, 'Exploro diferentes formas de actividad física presentes en mi entorno, valorando cuáles favorecen mi bienestar integral y explicando las razones de mis preferencias a partir de mi experiencia.'),
  (113, 11, 2, 1, 'Diseño y desarrollo una rutina personal de actividad física ajustada a mis necesidades, intereses y condiciones de vida, manteniendo un compromiso constante con mi bienestar integral.'),
  (114, 11, 2, 2, 'Incorporo prácticas de actividad física en mi vida cotidiana de manera consciente, evaluando periódicamente su efecto sobre mi salud, energía, manejo del estrés y calidad de vida.'),
  (115, 11, 3, 1, 'Lidero experiencias de actividad física junto a mi equipo, comunidad o entorno cercano, promoviendo hábitos saludables y reflexionando sobre su impacto en el bienestar individual y colectivo.'),
  (116, 11, 3, 2, 'Analizo la relación entre actividad física, salud mental y calidad de vida a partir de mis experiencias y las de mi comunidad, proponiendo acciones que fortalezcan una cultura de bienestar activo.'),
  (121, 12, 1, 1, 'Analizo mis hábitos de higiene, alimentación, descanso y manejo del estrés, identificando cuáles favorecen o afectan mi bienestar físico y mental.'),
  (122, 12, 1, 2, 'Identifico comportamientos y situaciones de riesgo que pueden afectar mi salud física, mental o emocional, reconociendo sus posibles consecuencias a corto y largo plazo.'),
  (123, 12, 2, 1, 'Implemento de manera consciente prácticas de cuidado personal relacionadas con mi higiene, alimentación, descanso y manejo del estrés, evaluando periódicamente su impacto en mi bienestar integral.'),
  (124, 12, 2, 2, 'Tomo decisiones informadas para prevenir comportamientos perjudiciales para mi salud, demostrando autonomía, responsabilidad y coherencia con mis metas de bienestar.'),
  (125, 12, 3, 1, 'Promuevo hábitos saludables en mi equipo, familia o comunidad, compartiendo estrategias de autocuidado y reflexionando sobre su contribución al bienestar colectivo.'),
  (126, 12, 3, 2, 'Analizo críticamente los factores personales, sociales y culturales que influyen en los hábitos de salud, proponiendo acciones que favorezcan entornos más saludables y preventivos.'),
  (131, 13, 1, 1, 'Identifico las características que hacen de un espacio un entorno seguro para mí y para otras personas, reconociendo factores que favorecen o afectan el bienestar físico, emocional y social.'),
  (132, 13, 1, 2, 'Reconozco mis emociones y las situaciones que pueden generar malestar, riesgo o vulnerabilidad, identificando estrategias y redes de apoyo que favorecen mi bienestar y protección.'),
  (133, 13, 2, 1, 'Actúo de manera responsable para contribuir a la construcción de espacios seguros en los diferentes entornos en los que participo, promoviendo el respeto, el cuidado mutuo y la convivencia positiva.'),
  (134, 13, 2, 2, 'Gestiono mis emociones de manera consciente ante situaciones de conflicto, riesgo o tensión, buscando ayuda cuando es necesario y actuando de forma adecuada para protegerme y proteger a otros.'),
  (135, 13, 3, 1, 'Lidero acciones que fortalecen la seguridad y el bienestar de mi equipo, comunidad o entorno cercano, promoviendo una cultura de cuidado, protección y corresponsabilidad.'),
  (136, 13, 3, 2, 'Analizo situaciones que pueden comprometer la seguridad o el bienestar de las personas, promoviendo acciones preventivas y orientando la búsqueda de apoyo y protección cuando sea necesario.'),
  (141, 14, 1, 1, 'Reflexiono sobre mis valores, creencias y expectativas respecto a las relaciones interpersonales, reconociendo la importancia del respeto, la dignidad y la integridad propia y de los demás.'),
  (142, 14, 1, 2, 'Identifico fuentes confiables de información sobre salud sexual y reproductiva, analizando críticamente mensajes, creencias o mitos que puedan influir en la toma de decisiones relacionadas con mi bienestar y mis relaciones.'),
  (143, 14, 2, 1, 'Establezco y comunico mis límites personales de manera clara y respetuosa en mis relaciones, reconociendo y respetando los límites de otras personas.'),
  (144, 14, 2, 2, 'Tomo decisiones responsables e informadas en mis relaciones interpersonales, utilizando información veraz sobre salud sexual y reproductiva y aplicando principios de consentimiento, autocuidado y corresponsabilidad.'),
  (145, 14, 3, 1, 'Promuevo relaciones basadas en el respeto mutuo, la comunicación asertiva y el consentimiento, contribuyendo a la construcción de entornos seguros e inclusivos para todas las personas.'),
  (146, 14, 3, 2, 'Analizo cómo factores sociales, culturales y comunicativos influyen en las relaciones afectivas y sexuales, promoviendo conversaciones informadas que favorezcan el respeto, la autonomía y la toma de decisiones conscientes.'),
  (211, 21, 1, 1, 'Observo mi entorno identificando necesidades, problemas u oportunidades de mejora, analizando cómo afectan a las personas y a mi comunidad.'),
  (212, 21, 1, 2, 'Exploro diferentes formas de resolver un mismo problema, valorando la creatividad, la diversidad de perspectivas y la viabilidad de las alternativas identificadas.'),
  (213, 21, 2, 1, 'Diseño y desarrollo soluciones creativas para responder a necesidades o desafíos de mi entorno, ajustándolas a partir de la experimentación y la retroalimentación recibida.'),
  (214, 21, 2, 2, 'Transformo ideas en acciones concretas mediante la planificación y ejecución de iniciativas que aporten valor a mi entorno cercano.'),
  (215, 21, 3, 1, 'Lidero procesos de innovación junto a otras personas, promoviendo la generación de ideas, la colaboración y la mejora continua de las soluciones propuestas.'),
  (216, 21, 3, 2, 'Evalúo el impacto de las soluciones implementadas, proponiendo ajustes y nuevas oportunidades de innovación para fortalecer sus resultados.'),
  (221, 22, 1, 1, 'Exploro herramientas y recursos tecnológicos identificando sus posibilidades, limitaciones y aportes para responder a necesidades personales o comunitarias.'),
  (222, 22, 1, 2, 'Analizo cómo la tecnología influye en mi vida cotidiana y en la sociedad, reconociendo oportunidades y desafíos asociados a su uso.'),
  (223, 22, 2, 1, 'Utilizo herramientas tecnológicas de manera responsable y creativa para desarrollar proyectos, resolver problemas o comunicar ideas de forma efectiva.'),
  (224, 22, 2, 2, 'Selecciono herramientas tecnológicas pertinentes para alcanzar objetivos específicos, evaluando su utilidad, seguridad e impacto en los resultados obtenidos.'),
  (225, 22, 3, 1, 'Promuevo el uso ético, crítico y responsable de la tecnología en mi comunidad, compartiendo aprendizajes y buenas prácticas digitales.'),
  (226, 22, 3, 2, 'Evalúo el impacto social, cultural y ambiental de diferentes tecnologías, proponiendo formas de utilizarlas para generar transformaciones positivas en mi entorno.'),
  (231, 23, 1, 1, 'Analizo información proveniente de diferentes fuentes, identificando sus propósitos, características y posibles sesgos.'),
  (232, 23, 1, 2, 'Cuestiono afirmaciones, mensajes y situaciones de mi entorno, formulando preguntas que me permitan comprenderlas con mayor profundidad.'),
  (233, 23, 2, 1, 'Evalúo la confiabilidad de la información que recibo y comparto, contrastando fuentes y utilizando evidencias para sustentar mis conclusiones.'),
  (234, 23, 2, 2, 'Construyo argumentos propios a partir del análisis de evidencias y perspectivas diversas, tomando decisiones informadas y responsables.'),
  (235, 23, 3, 1, 'Promuevo espacios de diálogo y reflexión crítica donde se analicen diferentes perspectivas y se construyan opiniones fundamentadas.'),
  (236, 23, 3, 2, 'Analizo problemáticas sociales, culturales o comunitarias desde múltiples perspectivas, proponiendo reflexiones y acciones fundamentadas que contribuyan a su comprensión o transformación.'),
  (311, 31, 1, 1, 'Identifico estereotipos, prejuicios y prácticas que generan desigualdad de género en los diferentes espacios donde participo, analizando cómo afectan a las personas y sus oportunidades.'),
  (312, 31, 1, 2, 'Reflexiono sobre mis propias creencias y experiencias relacionadas con el género, reconociendo cómo influyen en mis relaciones y decisiones cotidianas.'),
  (313, 31, 2, 1, 'Analizo críticamente discursos, comportamientos y representaciones de género presentes en mi entorno, argumentando mis opiniones desde el respeto, la evidencia y la defensa de la igualdad.'),
  (314, 31, 2, 2, 'Actúo de manera coherente frente a situaciones de discriminación o desigualdad, promoviendo relaciones basadas en la equidad, el respeto y la dignidad de todas las personas.'),
  (315, 31, 3, 1, 'Lidero acciones que promueven la igualdad de género en mi comunidad, impulsando espacios de reflexión, participación y respeto por la diversidad.'),
  (316, 31, 3, 2, 'Evalúo prácticas y dinámicas de mi entorno que puedan perpetuar desigualdades, proponiendo alternativas que favorezcan la inclusión y la justicia social.'),
  (321, 32, 1, 1, 'Reflexiono sobre la manera en que me relaciono con otras personas, reconociendo el impacto que mis acciones, palabras y decisiones tienen en su bienestar emocional.'),
  (322, 32, 1, 2, 'Analizo mis vínculos afectivos identificando dinámicas que fortalecen el bienestar, la confianza y el respeto en las relaciones.'),
  (323, 32, 2, 1, 'Construyo relaciones basadas en la comunicación honesta, el respeto mutuo y el reconocimiento de las necesidades y límites propios y de los demás.'),
  (324, 32, 2, 2, 'Tomo decisiones conscientes y responsables en mis relaciones, considerando sus posibles consecuencias para mí y para las demás personas involucradas.'),
  (325, 32, 3, 1, 'Promuevo relaciones afectivas saludables en mis diferentes entornos, favoreciendo prácticas de cuidado, respeto y corresponsabilidad emocional.'),
  (326, 32, 3, 2, 'Reflexiono críticamente sobre las formas en que se construyen las relaciones afectivas en mi entorno, promoviendo interacciones más respetuosas, equitativas y conscientes.'),
  (331, 33, 1, 1, 'Reconozco que las personas pueden experimentar situaciones, emociones y perspectivas diferentes a las mías, reflexionando sobre cómo estas influyen en su forma de actuar.'),
  (332, 33, 1, 2, 'Analizo situaciones de mi entorno desde distintos puntos de vista, identificando factores que influyen en las emociones y decisiones de las personas involucradas.'),
  (333, 33, 2, 1, 'Escucho activamente a otras personas, procurando comprender sus experiencias y respondiendo con respeto, sensibilidad y apertura al diálogo.'),
  (334, 33, 2, 2, 'Actúo con consideración hacia las necesidades y emociones de otras personas, adaptando mis acciones para favorecer relaciones más respetuosas y solidarias.'),
  (335, 33, 3, 1, 'Facilito espacios donde las personas puedan expresar sus experiencias y perspectivas, promoviendo el respeto, la comprensión mutua y la inclusión.'),
  (336, 33, 3, 2, 'Promuevo acciones que fortalezcan la comprensión entre personas o grupos con experiencias, necesidades o perspectivas diferentes, contribuyendo a una convivencia más humana.'),
  (341, 34, 1, 1, 'Reconozco mis fortalezas, capacidades y oportunidades de crecimiento, valorando cómo contribuyen a la construcción de mi identidad y bienestar personal.'),
  (342, 34, 1, 2, 'Analizo cómo las experiencias, relaciones y mensajes de mi entorno influyen en mi autoimagen, desarrollando una visión más consciente y equilibrada de mí mismo.'),
  (343, 34, 2, 1, 'Actúo de manera coherente con mis valores y convicciones, expresando mis ideas, emociones y necesidades mediante una comunicación respetuosa y asertiva.'),
  (344, 34, 2, 2, 'Establezco límites saludables en mis relaciones, protegiendo mi bienestar emocional y fortaleciendo el respeto por mí mismo y por los demás.'),
  (345, 34, 3, 1, 'Acompaño a otras personas en el reconocimiento de sus capacidades y fortalezas, promoviendo relaciones basadas en el respeto mutuo y la valoración de la diversidad.'),
  (346, 34, 3, 2, 'Evalúo la coherencia entre mis valores, decisiones y acciones, ajustando aquellas conductas que favorezcan una vida más auténtica y respetuosa conmigo mismo y con quienes me rodean.'),
  (411, 41, 1, 1, 'Analizo situaciones de convivencia en los diferentes espacios donde participo, identificando comportamientos, actitudes y prácticas que favorecen o dificultan una cultura de paz.'),
  (412, 41, 1, 2, 'Reconozco el valor de la diversidad de perspectivas, experiencias e identidades, reflexionando sobre cómo contribuyen al enriquecimiento de la vida comunitaria.'),
  (413, 41, 2, 1, 'Actúo de manera coherente con los principios del respeto, la inclusión y la convivencia pacífica, contribuyendo al bienestar de las personas con quienes interactúo.'),
  (414, 41, 2, 2, 'Participo en la construcción de acuerdos que favorecen relaciones respetuosas y ambientes seguros para todas las personas.'),
  (415, 41, 3, 1, 'Lidero iniciativas que fortalecen la convivencia y la cultura de paz en mi comunidad, promoviendo el diálogo, la participación y la construcción colectiva de acuerdos.'),
  (416, 41, 3, 2, 'Analizo situaciones que afectan la convivencia en mi entorno, proponiendo acciones que promuevan la inclusión, la cooperación y la resolución pacífica de las diferencias.'),
  (421, 42, 1, 1, 'Reflexiono sobre mis fortalezas, intereses, valores y áreas de crecimiento, identificando cómo influyen en mis decisiones y relaciones.'),
  (422, 42, 1, 2, 'Analizo experiencias significativas de mi vida, reconociendo aprendizajes que han contribuido a la construcción de mi identidad y visión de futuro.'),
  (423, 42, 2, 1, 'Tomo decisiones coherentes con mis valores, metas y aspiraciones, evaluando sus posibles consecuencias para mi desarrollo personal.'),
  (424, 42, 2, 2, 'Establezco metas personales realistas y significativas, definiendo acciones concretas para avanzar hacia ellas de manera autónoma y responsable.'),
  (425, 42, 3, 1, 'Acompaño a otras personas en procesos de reflexión sobre sus capacidades y metas, compartiendo aprendizajes construidos a partir de mi propia experiencia.'),
  (426, 42, 3, 2, 'Evalúo periódicamente mi proyecto personal, ajustando mis metas y estrategias a partir de nuevos aprendizajes, experiencias y desafíos.'),
  (431, 43, 1, 1, 'Reconozco situaciones difíciles o inesperadas que he vivido, identificando las emociones, pensamientos y respuestas que surgieron frente a ellas.'),
  (432, 43, 1, 2, 'Analizo experiencias de superación propias o de otras personas, identificando recursos y actitudes que favorecen la resiliencia.'),
  (433, 43, 2, 1, 'Afronto situaciones adversas o desafiantes aplicando estrategias de adaptación, autocontrol y búsqueda de apoyo que favorezcan mi bienestar y crecimiento personal.'),
  (434, 43, 2, 2, 'Asumo desafíos fuera de mi zona de confort, evaluando cómo mis decisiones y acciones fortalecen mi capacidad para enfrentar la incertidumbre y la adversidad.'),
  (435, 43, 3, 1, 'Acompaño a otras personas en situaciones difíciles, compartiendo estrategias de afrontamiento y promoviendo una visión constructiva de los desafíos.'),
  (436, 43, 3, 2, 'Transformo experiencias adversas en oportunidades de aprendizaje, reflexionando sobre su impacto en mi desarrollo personal y promoviendo esta perspectiva en mi comunidad.'),
  (441, 44, 1, 1, 'Analizo conflictos y problemas presentes en mi entorno, identificando sus causas, consecuencias y las perspectivas de las personas involucradas.'),
  (442, 44, 1, 2, 'Examino diferentes formas de responder ante situaciones conflictivas, valorando sus posibles efectos sobre las personas y la convivencia.'),
  (443, 44, 2, 1, 'Utilizo el diálogo asertivo y la escucha activa para abordar desacuerdos, buscando soluciones respetuosas y beneficiosas para las partes involucradas.'),
  (444, 44, 2, 2, 'Propongo soluciones creativas y viables frente a conflictos o problemas de mi entorno, considerando las necesidades e intereses de quienes participan en ellos.'),
  (445, 44, 3, 1, 'Facilito procesos de diálogo y construcción de acuerdos en situaciones de conflicto, promoviendo relaciones más colaborativas y sostenibles.'),
  (446, 44, 3, 2, 'Analizo conflictos complejos desde múltiples perspectivas, promoviendo acuerdos fundamentados y estrategias que contribuyan a la convivencia y al bienestar colectivo.'),
  (511, 51, 1, 1, 'Analizo cómo mis hábitos cotidianos influyen en el medio ambiente, identificando prácticas que favorecen o afectan la sostenibilidad de mi entorno.'),
  (512, 51, 1, 2, 'Investigo problemáticas ambientales presentes en mi contexto, reconociendo sus causas, consecuencias y posibles alternativas de solución.'),
  (513, 51, 2, 1, 'Incorporo prácticas sostenibles en mi vida cotidiana, evaluando su impacto sobre el uso responsable de los recursos y la reducción de efectos negativos sobre el ambiente.'),
  (514, 51, 2, 2, 'Tomo decisiones de consumo, movilidad y uso de recursos considerando sus implicaciones ambientales, sociales y económicas.'),
  (515, 51, 3, 1, 'Promuevo acciones de sostenibilidad en mi comunidad, movilizando a otras personas para fortalecer el cuidado del entorno y la respuesta frente a los desafíos ambientales.'),
  (516, 51, 3, 2, 'Analizo críticamente iniciativas ambientales de mi entorno, proponiendo mejoras y estrategias que contribuyan a una cultura de sostenibilidad a largo plazo.'),
  (521, 52, 1, 1, 'Reconozco diferentes formas de liderazgo presentes en los grupos y comunidades donde participo, analizando sus características e impacto sobre las personas.'),
  (522, 52, 1, 2, 'Identifico mis fortalezas y oportunidades de mejora para ejercer un liderazgo orientado al servicio y al bienestar común.'),
  (523, 52, 2, 1, 'Coordino acciones, proyectos o iniciativas colectivas, promoviendo la participación activa y el compromiso de las personas involucradas.'),
  (524, 52, 2, 2, 'Tomo decisiones considerando las necesidades del grupo, gestionando recursos y responsabilidades de manera ética y transparente.'),
  (525, 52, 3, 1, 'Acompaño a otras personas en el desarrollo de sus capacidades de liderazgo, favoreciendo la autonomía, la corresponsabilidad y el crecimiento colectivo.'),
  (526, 52, 3, 2, 'Evalúo el impacto de los procesos que lidero, promoviendo aprendizajes, mejoras y nuevas oportunidades de transformación comunitaria.'),
  (531, 53, 1, 1, 'Analizo cómo las diferentes capacidades, experiencias y perspectivas enriquecen el trabajo colectivo y contribuyen al logro de objetivos comunes.'),
  (532, 53, 1, 2, 'Reconozco los factores que favorecen o dificultan la cooperación en los grupos donde participo, reflexionando sobre mi aporte al trabajo conjunto.'),
  (533, 53, 2, 1, 'Colaboro activamente en equipos de trabajo, asumiendo responsabilidades y contribuyendo al cumplimiento de metas compartidas mediante una comunicación respetuosa y efectiva.'),
  (534, 53, 2, 2, 'Adapto mi forma de trabajar para integrarme de manera constructiva a equipos diversos, gestionando desacuerdos y fortaleciendo la cooperación.'),
  (535, 53, 3, 1, 'Facilito procesos de colaboración que potencian las fortalezas de cada integrante, promoviendo la participación, la confianza y el logro colectivo.'),
  (536, 53, 3, 2, 'Evalúo el funcionamiento de los equipos en los que participo, proponiendo estrategias que mejoren la organización, la comunicación y la efectividad colectiva.'),
  (541, 54, 1, 1, 'Reconozco la diversidad cultural presente en mi entorno, identificando diferentes formas de vida, tradiciones, creencias y perspectivas.'),
  (542, 54, 1, 2, 'Reflexiono sobre cómo mi propia cultura influye en mis valores, comportamientos y formas de relacionarme con otras personas.'),
  (543, 54, 2, 1, 'Interactúo con personas de contextos culturales diversos mostrando respeto, apertura y disposición para aprender de sus experiencias y conocimientos.'),
  (544, 54, 2, 2, 'Analizo situaciones donde existen diferencias culturales, buscando comprender distintos puntos de vista y construir relaciones basadas en el respeto y la cooperación.'),
  (545, 54, 3, 1, 'Promuevo espacios de encuentro y diálogo intercultural que favorecen la comprensión mutua, la inclusión y el reconocimiento de la diversidad.'),
  (546, 54, 3, 2, 'Analizo críticamente prácticas o situaciones que generan exclusión o discriminación cultural, proponiendo acciones que fortalezcan la convivencia en la diversidad.'),
  (611, 61, 1, 1, 'Analizo las relaciones de interdependencia entre los seres vivos y su entorno, reconociendo cómo las acciones humanas pueden afectar el equilibrio de la vida.'),
  (612, 61, 1, 2, 'Reflexiono sobre los valores y principios éticos que orientan mi relación con otras formas de vida, reconociendo mi responsabilidad frente a su conservación y bienestar.'),
  (613, 61, 2, 1, 'Actúo de manera responsable frente a situaciones que afectan la vida y el bienestar de los seres vivos, incorporando prácticas de cuidado y protección en mis decisiones cotidianas.'),
  (614, 61, 2, 2, 'Evalúo el impacto de mis acciones sobre otras personas, los animales y el ambiente, ajustando mis comportamientos para contribuir al bienestar común.'),
  (615, 61, 3, 1, 'Promuevo iniciativas que favorecen la protección de la vida en mi comunidad, movilizando a otras personas hacia prácticas de cuidado y responsabilidad ambiental.'),
  (616, 61, 3, 2, 'Analizo problemáticas que amenazan la vida en mi entorno, proponiendo y liderando acciones que contribuyan a su protección y sostenibilidad.'),
  (621, 62, 1, 1, 'Reflexiono sobre mis valores, creencias y experiencias significativas, identificando cómo influyen en la forma en que comprendo la vida, el mundo y mi lugar en él.'),
  (622, 62, 1, 2, 'Analizo diferentes formas de comprender la existencia, reconociendo semejanzas y diferencias entre diversas perspectivas culturales, filosóficas o espirituales.'),
  (623, 62, 2, 1, 'Desarrollo prácticas personales de reflexión que me permiten comprender mejor mis convicciones, decisiones y propósitos de vida.'),
  (624, 62, 2, 2, 'Participo en conversaciones sobre temas trascendentales escuchando activamente, expresando mis ideas con respeto y valorando la diversidad de perspectivas.'),
  (625, 62, 3, 1, 'Facilito espacios de diálogo donde personas con diferentes creencias, convicciones o visiones del mundo puedan compartir sus perspectivas desde el respeto y la escucha mutua.'),
  (626, 62, 3, 2, 'Promuevo la construcción de comprensión mutua entre personas con diferentes visiones del mundo, favoreciendo el diálogo, la reflexión y el aprendizaje compartido.'),
  (631, 63, 1, 1, 'Reflexiono sobre los valores que orientan mi vida, analizando la coherencia entre lo que pienso, siento y hago en diferentes contextos.'),
  (632, 63, 1, 2, 'Analizo experiencias personales significativas, identificando aquello que da propósito a mis acciones, relaciones y proyectos de vida.'),
  (633, 63, 2, 1, 'Tomo decisiones alineadas con mis valores y convicciones, evaluando cómo estas contribuyen a construir una vida con sentido y propósito.'),
  (634, 63, 2, 2, 'Establezco compromisos concretos que reflejan mis valores en mi vida cotidiana, revisando periódicamente mi nivel de coherencia y crecimiento personal.'),
  (635, 63, 3, 1, 'Inspiro a otras personas mediante acciones coherentes con mis valores, promoviendo reflexiones sobre el sentido, la autenticidad y el impacto de nuestras decisiones.'),
  (636, 63, 3, 2, 'Evalúo el impacto de mis acciones en las personas y comunidades que me rodean, ajustando mi actuar para contribuir de manera más consciente y significativa al bienestar común.')
on conflict (id) do update set
  competency_id = excluded.competency_id, performance_level_id = excluded.performance_level_id,
  sort_order = excluded.sort_order, description = excluded.description;

-- ---------------------------------------------------------------------------
-- Pilot structure: fixed ids so leaders can be linked after creating them
-- in Supabase Auth. Existing rows are left untouched.
-- ---------------------------------------------------------------------------
insert into public.scout_group (id, number, name) values
  ('00000000-0000-0000-0000-000000000001', 92, 'Buckingham'),
  ('00000000-0000-0000-0000-000000000002', 62, 'Tanikane')
on conflict (id) do nothing;

insert into public.community (id, group_id, name) values
  ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'Comunidad Westminster'),
  ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000002', 'Comunidad Bacata')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Linking a leader (template). Create the user first in
-- Authentication > Users > Add user, then run with its Auth id:
--
-- insert into public.leader (id, community_id, full_name, position) values
--   ('<auth-user-id>', '00000000-0000-0000-0000-000000000101', '<Nombre completo>', '<Cargo>');
--
-- Optionally make them group leader (must belong to a community of the group):
-- update public.scout_group set group_leader_id = '<auth-user-id>'
--   where id = '00000000-0000-0000-0000-000000000001';
-- ---------------------------------------------------------------------------
