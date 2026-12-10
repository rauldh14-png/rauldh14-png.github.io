import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Blog: un archivo .md por entrada en src/content/blog/.
 * Pon `draft: true` para que no se publique (sí se ve en `npm run dev`).
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

/**
 * Proyectos: un archivo .md por proyecto en src/content/proyectos/.
 * `order` decide el orden (menor = antes). `featured` lo lleva a la portada.
 */
const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    titleEn: z.string().optional(), // versión en inglés (portada /en/ y CV en inglés)
    summaryEn: z.string().optional(),
    code: z.string(), // referencia tipo plano: P-01, P-02…
    year: z.string(),
    status: z.enum(['Terminado', 'En curso', 'Prototipo']),
    role: z.string().default('Autor'),
    tools: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    metrics: z.array(z.object({ k: z.string(), v: z.string() })).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, proyectos };
