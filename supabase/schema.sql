-- CalifiKid — mismas tablas en la BD compartida (Supabase / PostgreSQL de Punta Zicatela)
-- Prefijo califikid_ para no mezclarlas con users, products, site_content
-- Pegar y ejecutar en el SQL Editor del panel de Supabase

-- 1) Usuarios del proyecto (NO es public.users de Punta Zicatela)
CREATE TABLE IF NOT EXISTS public.califikid_usuarios (
  id          BIGSERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  rol         VARCHAR(50) DEFAULT 'usuario',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_califikid_usuarios_email
  ON public.califikid_usuarios (email);

-- 2) Materias (pertenecen a un usuario)
CREATE TABLE IF NOT EXISTS public.califikid_materias (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES public.califikid_usuarios (id) ON DELETE CASCADE,
  nombre      VARCHAR(200) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_califikid_materias_usuario
  ON public.califikid_materias (usuario_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_califikid_materias_usuario_nombre
  ON public.califikid_materias (usuario_id, lower(nombre));

-- 3) Descripciones de cada materia (número + texto)
CREATE TABLE IF NOT EXISTS public.califikid_descripciones (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES public.califikid_usuarios (id) ON DELETE CASCADE,
  materia_id  BIGINT NOT NULL REFERENCES public.califikid_materias (id) ON DELETE CASCADE,
  numero      INTEGER NOT NULL,
  texto       TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_califikid_descripciones_usuario
  ON public.califikid_descripciones (usuario_id);

CREATE INDEX IF NOT EXISTS idx_califikid_descripciones_materia
  ON public.califikid_descripciones (materia_id);

CREATE INDEX IF NOT EXISTS idx_califikid_descripciones_numero
  ON public.califikid_descripciones (materia_id, numero);

-- 4) Alumnos (pertenecen a un usuario)
CREATE TABLE IF NOT EXISTS public.califikid_alumnos (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES public.califikid_usuarios (id) ON DELETE CASCADE,
  numero      INTEGER NOT NULL,
  nombre      VARCHAR(120) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_califikid_alumnos_usuario
  ON public.califikid_alumnos (usuario_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_califikid_alumnos_usuario_numero
  ON public.califikid_alumnos (usuario_id, numero);

-- 5) Calificación por alumno y materia (el número asignado; la descripción se sortea después)
CREATE TABLE IF NOT EXISTS public.califikid_calificaciones (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES public.califikid_usuarios (id) ON DELETE CASCADE,
  alumno_id   BIGINT NOT NULL REFERENCES public.califikid_alumnos (id) ON DELETE CASCADE,
  materia_id  BIGINT NOT NULL REFERENCES public.califikid_materias (id) ON DELETE CASCADE,
  numero      INTEGER NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (alumno_id, materia_id)
);

CREATE INDEX IF NOT EXISTS idx_califikid_calificaciones_usuario
  ON public.califikid_calificaciones (usuario_id);

-- RLS permisivo (misma idea que Punta Zicatela: anon key desde el front)
ALTER TABLE public.califikid_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.califikid_materias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.califikid_descripciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.califikid_alumnos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.califikid_calificaciones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "califikid_usuarios_all" ON public.califikid_usuarios;
DROP POLICY IF EXISTS "califikid_materias_all" ON public.califikid_materias;
DROP POLICY IF EXISTS "califikid_descripciones_all" ON public.califikid_descripciones;
DROP POLICY IF EXISTS "califikid_alumnos_all" ON public.califikid_alumnos;
DROP POLICY IF EXISTS "califikid_calificaciones_all" ON public.califikid_calificaciones;

CREATE POLICY "califikid_usuarios_all" ON public.califikid_usuarios FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "califikid_materias_all" ON public.califikid_materias FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "califikid_descripciones_all" ON public.califikid_descripciones FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "califikid_alumnos_all" ON public.califikid_alumnos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "califikid_calificaciones_all" ON public.califikid_calificaciones FOR ALL USING (true) WITH CHECK (true);

-- ---------------------------------------------------------------------------
-- Inserts de ejemplo (cámbialos antes de ejecutar)
-- password con md5() de Postgres, igual al login MD5 de Punta Zicatela
-- ---------------------------------------------------------------------------

INSERT INTO public.califikid_usuarios (nombre, email, password, rol)
VALUES (
  'Maestra demo',
  'maestra@califikid.local',
  md5('cambia-esto'),
  'usuario'
)
ON CONFLICT (email) DO NOTHING;

-- Materias del usuario demo
INSERT INTO public.califikid_materias (usuario_id, nombre)
SELECT u.id, m.nombre
FROM public.califikid_usuarios u
CROSS JOIN (
  VALUES
    ('Conocimiento del medio'),
    ('Lenguaje y comunicación'),
    ('Pensamiento matemático'),
    ('Artes'),
    ('Educación física')
) AS m(nombre)
WHERE u.email = 'maestra@califikid.local'
ON CONFLICT DO NOTHING;

-- Una descripción de ejemplo por materia (número 5)
INSERT INTO public.califikid_descripciones (usuario_id, materia_id, numero, texto)
SELECT mat.usuario_id, mat.id, 5, 'Texto de ejemplo para el 5 en ' || mat.nombre
FROM public.califikid_materias mat
JOIN public.califikid_usuarios u ON u.id = mat.usuario_id
WHERE u.email = 'maestra@califikid.local'
  AND NOT EXISTS (
    SELECT 1
    FROM public.califikid_descripciones d
    WHERE d.materia_id = mat.id AND d.numero = 5
  );

-- Alumnos de ejemplo
INSERT INTO public.califikid_alumnos (usuario_id, numero, nombre)
SELECT u.id, a.numero, a.nombre
FROM public.califikid_usuarios u
CROSS JOIN (
  VALUES
    (1, 'Ana López'),
    (2, 'Bruno García')
) AS a(numero, nombre)
WHERE u.email = 'maestra@califikid.local'
ON CONFLICT (usuario_id, numero) DO NOTHING;
