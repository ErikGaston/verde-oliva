-- VO-21 · Borrador (no se aplica hasta VO-1). Cuando exista una base CON datos,
-- ANTES de este DROP hay que backfillear (iría al final de 0005):
--   INSERT INTO rubros (nombre, posicion)
--     SELECT DISTINCT categoria, 0 FROM productos WHERE categoria IS NOT NULL;
--   UPDATE productos p SET rubro_id = r.id
--     FROM rubros r WHERE r.nombre = p.categoria;
-- Hoy la base está vacía (no hay datos que migrar), así que el DROP es directo.
ALTER TABLE "productos" DROP COLUMN "categoria";