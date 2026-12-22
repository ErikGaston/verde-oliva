# PRIORIDAD.md — la lista única de trabajo

`PRIORIDAD.md` (raíz del proyecto) es **la** lista de qué se hace y en qué orden. No hay otra. Si
todavía no existe, se crea la primera vez que haga falta ordenar trabajo.

**Pueden correr varias sesiones de Verde Oliva a la vez.** Para que no improvisen cada una por su
lado ni se pisen, el "qué sigue" sale **solo** de este archivo, empezando por su bloque **"▶ Empezá
por acá"** (arriba de todo). Nunca deducir el próximo paso del código ni de otro doc.

## Al empezar una sesión de trabajo en el proyecto
- **Leer primero el bloque "▶ Empezá por acá"** de `PRIORIDAD.md`: dice el estado actual, qué está en
  curso (🟡) y el próximo paso. Recién después, el resto del archivo.
- Si Erik pide algo que no está, ubicarlo en la sección que corresponde y decir qué desplaza (una vez,
  sin frenar si lo ratifica).
- Si la «Última revisión» tiene más de 2 semanas, decirlo.
- **Antes de tomar un ticket, marcarlo 🟡 con la referencia de la sesión** (ej. `🟡 [5b6865]`) y
  guardar el archivo. Si ya está 🟡 de otra sesión, tomar otro: no trabajar dos sesiones el mismo ticket.

## Antes de terminar una sesión
- **`commit` + `push` de todo lo que se tocó.** No dejar cambios sin commitear: la próxima sesión los
  encuentra huérfanos y no sabe de quién son ni si pisarlos. (Commits solo cuando Erik lo pide —
  ver `02-codigo.md`; si no los pidió, avisarle que quedan cambios y no commitear.)
- Tarea terminada → pasa a **✅ Hecho** con fecha y dónde quedó, y **se actualiza el bloque "▶ Empezá
  por acá"** (estado + próximo paso).
- Tarea nueva → a su sección, con ID, esfuerzo, dependencias y fuente.
- Cambio de orden → fila en el **Registro de cambios de prioridad** con el porqué.
- Actualizar «Última revisión».
- Si algo afecta al frente en la vida de Erik (fecha, decisión, horas), reflejarlo también en
  `../PRIORIDADES.md` o `../AGENDA.md`.

## Orden
Esta es una **herramienta interna de un local**, no un frente de ingreso directo. En el espacio de
trabajo de Erik, Verde Oliva compite por tiempo con los habilitadores (título, inglés) y los caminos
de ingreso (empleo, Estetica Web). No se le dan horas que le tocan a un frente con fecha externa sin
decirlo en voz alta. Dentro del proyecto: primero lo que destraba el uso real del local, después lo
que mejora la experiencia.
