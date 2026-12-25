import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

const references = fileURLToPath(new URL('../references/', import.meta.url));

export default defineConfig({
  base: '/bowerbird/',
  devToolbar: { enabled: false },
  vite: {
    server: { fs: { allow: ['.', references] } },
    plugins: [
      {
        name: 'watch-references',
        configureServer(server) {
          // 素材目录在 Vite 项目外，新建条目也需要触发 glob 更新。
          server.watcher.add(references);
        },
      },
    ],
  },
});
