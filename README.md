# Solicitud de presupuesto BeTuned

Wizard dinámico para preparar solicitudes de presupuesto de producción técnica de eventos. Está construido con React, Vite, TypeScript, Tailwind CSS, Framer Motion, React Hook Form y Zod.

## Arranque

```bash
pnpm install
pnpm dev
```

## Diseño

Los tokens principales están al inicio de `src/styles.css` y mapeados en `tailwind.config.ts`:

- `--color-bg`
- `--color-surface`
- `--color-text`
- `--color-accent`
- `--font-heading`
- `--font-body`
- `--radius`

El modo oscuro redefine los mismos tokens en `:root[data-theme="dark"]`.

## Configuración del formulario

Las categorías, servicios y preguntas están en `src/config/questions.ts`. Se pueden editar sin tocar los componentes del wizard.

Los pasos de detalle se generan dinámicamente a partir de los servicios seleccionados. El servicio Neón solo aparece para eventos Club.

## Datos y Supabase

La aplicación funciona completamente con datos mock y `localStorage`. La capa de acceso está aislada en `src/services/supabase.ts` y expone:

- `getCurrentUser`
- `saveDraft`
- `loadDraft`
- `getPortfolioMediaByVenue`
- `submitRequest`

Para conectar Supabase, crea el proyecto, ejecuta el SQL de [SUPABASE_SETUP.md](./SUPABASE_SETUP.md), añade las variables de entorno y sustituye el cuerpo de las funciones mock manteniendo sus firmas.

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Accesibilidad y responsive

- Mobile-first desde 360 px.
- Zonas táctiles de al menos 44 px.
- Navegación por teclado y estados de foco visibles.
- Contraste AA y soporte para `prefers-reduced-motion`.
- Resumen lateral en escritorio y hoja inferior en móvil.
