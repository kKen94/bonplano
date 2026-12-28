import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

// The site, as `npm run build -w client` leaves it.
export default defineConfig({ plugins: [cloudflare()], publicDir: '../client/dist' });
