# Hampi Sanctuary

Sitio web de Hampi Sanctuary, una comunidad de retiro intencional. Es una página estática en inglés
hecha con Next.js, cuyo contenido (textos y fotos) se edita desde un panel de Sanity sin tocar el
código.

> **Documentación completa:** [`docs/hampi-sanctuary-documentacion.pdf`](docs/hampi-sanctuary-documentacion.pdf)
> explica cómo funciona todo, con una guía para quien edita el contenido y otra para desarrolladores.

## Cómo funciona

```
Editor cambia algo en /studio → Publicar → Sanity avisa por webhook
→ Vercel recibe el Deploy Hook y construye el sitio → la web ya muestra el cambio (2 a 4 min)
```

- No hay servidor ni base de datos propios: el sitio se construye como páginas estáticas.
- El contenido vive en [Sanity](https://www.sanity.io). El Studio está embebido en el propio sitio, en `/studio`.
- Antes de cada build, `scripts/sync-content.mjs` descarga el contenido publicado y lo guarda en
  `src/content/site-content.json` (textos) y `src/content/site-images.json` (fotos).
- Esos JSON también están en Git. Si Sanity no responde durante un build, se usa lo que ya estaba
  guardado y el sitio se construye igual.

## Puesta en marcha

Requiere Node 22 o superior y pnpm 8.15.4.

```bash
pnpm install
pnpm dev        # http://localhost:3000  ·  Studio en http://localhost:3000/studio
```

| Comando              | Qué hace                                                            |
| -------------------- | ------------------------------------------------------------------- |
| `pnpm dev`           | Servidor de desarrollo.                                             |
| `pnpm build`         | Sincroniza el contenido de Sanity y construye el sitio.             |
| `pnpm start`         | Sirve el build ya hecho.                                            |
| `pnpm sync:content`  | Solo descarga el contenido de Sanity a los JSON, sin construir.     |
| `pnpm lint`          | ESLint.                                                             |
| `pnpm docs:pdf`      | Regenera el PDF de documentación (`--shots` refresca las capturas). |

> Esta versión de Next.js (16) tiene cambios respecto a las anteriores. Consulta
> `node_modules/next/dist/docs/` antes de escribir código; ver `AGENTS.md`.

## Variables de entorno

Copia `.env.example` a `.env.local` si necesitas cambiarlas. Ninguna es secreta.

| Variable                         | Uso                                                                  |
| -------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | Dirección pública con `https://`. Se usa para SEO, sitemap y datos estructurados. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`  | Proyecto de Sanity (por defecto `osagmjbj`).                         |
| `NEXT_PUBLIC_SANITY_DATASET`     | Dataset de Sanity (por defecto `production`).                        |

No subas tokens de Sanity ni la URL del Deploy Hook de Vercel al repositorio.

## Estructura

```
src/app/            páginas: portada, /documentary, /conversation y /studio
src/components/     una pieza por sección de la página
src/content/        JSON generado desde Sanity (textos y fotos)
src/lib/            copy.ts y media.ts leen esos JSON; seo.ts define la URL pública
src/sanity/         campos y secciones del Studio, y su pantalla de ayuda
sanity.config.ts    menú y reglas del Studio
scripts/            sincronización, auditorías con Playwright y utilidades
docs/               documentación (PDF y su fuente HTML)
```

## Contenido en Sanity

El menú del Studio sigue el orden de la página: 9 secciones y 2 documentos de ajustes, cada uno con
su texto y sus fotos juntos. Para añadir o cambiar un campo:

1. Edítalo en `src/sanity/schemaTypes/sections.ts`.
2. Mapéalo en `scripts/sync-content.mjs` y añade su valor inicial en `src/content/site-content.json`.
3. Úsalo desde el componente a través de `src/lib/copy.ts`.
4. Valida con `npx sanity schema validate` y `pnpm build`.

Si añades un documento nuevo, agrega su tipo al filtro del webhook de Sanity.

## Despliegue

- Vercel despliega solo cada vez que se hace push a `main`.
- Un webhook de Sanity llama al Deploy Hook de Vercel cada vez que se publica contenido.
- El dominio de producción debe estar en el CORS de Sanity y en `NEXT_PUBLIC_SITE_URL`.

Los detalles de configuración, el filtro del webhook y la solución de problemas están en el PDF.

## Documentación

El PDF se genera desde [`docs/documentacion.html`](docs/documentacion.html). Edita ese archivo y
ejecuta `pnpm docs:pdf` para actualizarlo. Para refrescar las capturas de pantalla, levanta el sitio
(`pnpm dev` o `pnpm start`) y ejecuta `pnpm docs:pdf --shots`.
