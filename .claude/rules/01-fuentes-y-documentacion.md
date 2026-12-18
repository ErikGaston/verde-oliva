# Fuentes y documentación

## Dónde vive cada cosa

| Necesito… | Está en |
|---|---|
| Entender el producto o el estado | `docs/README.md` y su índice |
| Entender qué hacía el sistema (negocio) | `docs/` + `VerdeOliva/` (legacy, solo referencia de dominio) |
| Qué está roto y cuánto cuesta arreglarlo | `docs/tecnico/deuda-tecnica-y-riesgos.md` (cuando exista) |
| Por qué se decidió algo / qué falta decidir | `docs/` (decisiones) |
| Prioridad del frente frente al resto de la vida de Erik | `../PRIORIDADES.md` y `../AGENDA.md` |

**Jerarquía cuando dos fuentes chocan:** código → skills del tema → `docs/` → legacy (`VerdeOliva/`,
registro histórico, no fuente del sistema nuevo).

## El legacy no es fuente del sistema nuevo

`VerdeOliva/` (WinForms C# + SQL Server) documenta **qué hace el negocio**, no cómo se construye el
nuevo. Se lee para entender entidades, flujos y reportes; **no se copia su arquitectura ni su código**.
Su deuda (stored procedures, tipos `int` para dinero, contraseñas en texto plano en la tabla
`Usuario`) es ejemplo de **qué NO repetir**.

## Mantener `docs/` vivo

- Si una conversación cambia un hecho (se arregla un bug, se toma una decisión, cambia el modelo de
  datos), **se actualiza el archivo de `docs/` que corresponde antes de terminar**, con la fecha.
- Decisión tomada → al doc de decisiones (con el porqué). Bug arreglado → se tacha en el doc de deuda
  con fecha y commit.
- Documento nuevo → en la carpeta del tema, en kebab-case, con «Última revisión: AAAA-MM-DD» arriba,
  y se suma al índice de `docs/README.md`. **Nunca** documentación suelta en la raíz.
- Las rutas de código en los docs se citan como `archivo:línea`; si el código se movió, se
  re-verifican antes de citarlas.

## Datos de terceros vencen

Pricing de Railway, Neon/Postgres, Vercel; tipo de cambio; escala de monotributo: **siempre con
fuente y fecha de consulta**. Un dato sin fecha no se usa para fijar un costo. Si no está:
**«falta el dato»** — nunca se completa de memoria.
