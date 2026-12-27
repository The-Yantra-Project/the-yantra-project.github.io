import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    tagline: z.string(),
    category: z.string(),
    stack: z.array(z.string()),
    platform: z.string(),
    highlights: z.array(z.string()),
    license: z.string().optional(),
    repo: z.string().url().optional(),
    order: z.number(),
  }),
});

export const collections = { projects };
