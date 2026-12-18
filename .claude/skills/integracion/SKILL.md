---
name: integracion
description: Integrar y entregar CUALQUIER cambio de Verde Oliva con el paso a paso correcto — entender → implementar → validar (tsc/lint/build/tests) → autorevisión → commit con convención → push/PR → verificar el deploy en Railway → smoke test. Usar con /integracion para un fix, un ajuste o cualquier cambio que no amerita el ciclo completo de /feature, o al final de /feature para la entrega. Es el pipeline de entrega; NO reemplaza a /feature (que hace el ciclo completo de una funcionalidad con sus gates).
---

# /integracion — entregar un cambio bien

Pipeline liviano para **integrar y entregar cualquier cambio** con disciplina, sin el ciclo completo
de `/feature`. Se usa para un fix o un ajuste chico, o como la fase de entrega al final de `/feature`.

Para una **funcionalidad nueva o grande**, usá `/feature` (tiene PRD, UX, plan y gates). `/integracion`
asume que el cambio ya está decidido y hay que llevarlo a producción bien.

## Paso a paso

### 1. Entender el cambio
Qué se toca y por qué. Si el cambio es más grande de lo que parece (toca datos, seguridad, varias
pantallas), **frená y pasá a `/feature`**. Decilo.

### 2. Implementar
- Cargá la skill del tema (`nextjs-react`, `datos-drizzle`, `ui-ux`).
- Seguí `.claude/rules/02-codigo.md` y `.claude/rules/03-seguridad-y-produccion.md`.
- Input público validado en el servidor; endpoints admin con `auth()` adentro; dinero en centavos;
  fechas en zona Córdoba.

### 3. Validar (con la salida a la vista)
```bash
npx tsc --noEmit
npm run lint
npm run build
npm test        # si hay tests que cubran lo tocado
```
Si algo falla, se arregla antes de seguir. Nada se commitea con el build roto. Separar errores nuevos
de preexistentes.

### 4. Autorevisión
Releé tu propio diff (`rtk git diff`) con la vara del `tech-lead`: seguridad primero (input público,
sesión en acciones admin, secretos), después corrección (fechas, dinero, errores no manejados),
después estilo. Para cambios no triviales, correr `/code-review` sobre el diff. Arreglá lo que
aparezca.

### 5. Commit con convención
- **Ramas**: `development` (trabajo) y `production` (producción). **No hay `main`.** Se trabaja sobre
  `development` (o una rama de feature que sale de `development`). **Nunca pushear/mergear a
  `production` sin pedido explícito de Erik.**
- Mensaje en español, imperativo, con prefijo: `Feat:`, `Fix:`, `Docs:`, `Refactor:`, `Chore:`,
  `Test:`. Una línea de título + cuerpo si hace falta.
- Si hay cambios sin commitear de otra tarea, avisar antes de mezclar.
- Commits y push **los hace Claude solo cuando Erik lo pide** (igual que en `/feature` Gate 2).

### 6. Push / PR
- `rtk git push` a `development` (o la rama de feature).
- Si el flujo lo usa, abrir PR de la rama de feature hacia `development`.
- **Push/merge a `production` = potencial deploy a producción (Railway)**: solo con OK explícito de
  Erik, y cumpliendo primero el orden de deploy (variables de entorno y migraciones antes que el código).

### 7. Verificar el deploy
Si el push disparó un deploy en Railway, **verificar que terminó OK** y hacer un **smoke test** de lo
que cambió en el entorno real (no solo local). Si rompió, se avisa con el error y se revierte o
arregla; no se deja producción rota.

### 8. Cerrar
- Actualizar `docs/` si cambió un hecho documentado (regla `01-fuentes-y-documentacion.md`).
- Contarle a Erik en una línea qué se integró, en qué rama quedó y el resultado del smoke test.

## Regla de oro
Un cambio no está "entregado" porque compiló local. Está entregado cuando pasó validación, se
revisó, está en la rama correcta y **se verificó andando donde corre de verdad**.
