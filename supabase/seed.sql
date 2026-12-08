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
