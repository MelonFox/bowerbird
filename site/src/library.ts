import MarkdownIt from 'markdown-it';
import { parse } from 'yaml';
import { z } from 'astro/zod';

export const categories = ['布局', '组件', '动效', '图标', '插画', '配色', '排版'] as const;
const schema = z.object({
  title: z.string().trim().min(1),
  type: z.enum(['example', 'resource', 'pattern']),
  categories: z.array(z.enum(categories)).min(1),
  tags: z.array(z.string()).default([]),
  sources: z.object({
    website: z.httpUrl().optional(),
    github: z.httpUrl().regex(/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/).optional(),
    author: z.string().trim().min(1).optional(),
  }).refine(s => s.website || s.github || s.author, '请标明原作来源'),
  cover: z
    .string()
    .regex(/^cover\.(webp|png|jpg)$/)
    .optional(),
});

const files = import.meta.glob<string>('../../references/*/index.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const attachments = import.meta.glob<string>('../../references/*/*.{png,jpg,webp,mp4,webm}', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});
const licenses = import.meta.glob<string>('../../references/*/LICENSE', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

const markdown = new MarkdownIt();
export const entries = Object.entries(files).flatMap(([path, raw]) => {
  const id = path.split('/').at(-2)!;
  const match = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match || !match[2].trim() || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    throw new Error(`请检查 ${path} 的目录名、元数据和正文`);
  }
  const result = schema.safeParse(parse(match[1]));
  if (!result.success) throw new Error(`${path}: ${result.error.message}`);
  const meta = result.data;
  if (!meta.cover) return [];

  function asset(name: string) {
    const key = `../../references/${id}/${decodeURIComponent(name).replace(/^\.\//, '')}`;
    const url = attachments[key] ?? licenses[key];
    if (!url) throw new Error(`${path} 缺少附件或格式不受支持：${name}`);
    return url;
  }

  const tokens = markdown.parse(match[2], {});
  for (const block of tokens) {
    for (const token of block.children ?? []) {
      const attr = token.type === 'image' ? 'src' : 'href';
      const url = token.attrGet(attr);
      if (typeof url !== 'string' || /^(https?:|mailto:|#)/i.test(url)) continue;
      token.attrSet(attr, asset(url));
    }
  }
  return [
    {
      ...meta,
      id,
      cover: asset(meta.cover),
      html: markdown.renderer.render(tokens, markdown.options, {}),
    },
  ];
});
