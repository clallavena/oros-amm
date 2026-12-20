// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import node from "@astrojs/node";

import sitemap from "@astrojs/sitemap";

import mdx from "@astrojs/mdx";

// https://astro.build/config
export default defineConfig({
  site: 'https://www.orosens.fr',
  trailingSlash: 'never',
  // Anciennes fiches génériques, fusionnées dans sortie-en-montagne.
  redirects: {
    '/sorties/randonnee/balade-decouverte': '/sorties/randonnee/sortie-en-montagne',
    '/sorties/randonnee/immersion-nature': '/sorties/randonnee/sortie-en-montagne',
    '/sorties/randonnee/sortie-personnalisee': '/sorties/randonnee/sortie-en-montagne',
  },
  fonts: [{
    provider: fontProviders.fontsource(),
    name: "Epilogue",
    cssVariable: "--font-epilogue",
    weights: ["600 700"],
    styles: ["normal"],
    fallbacks: ["sans-serif"],
  }, {
    provider: fontProviders.fontsource(),
    name: "Inter",
    cssVariable: "--font-inter",
    weights: ["400 700"],
    styles: ["normal", "italic"],
    fallbacks: ["sans-serif"],
  }],
  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [sitemap(), mdx()],

  adapter: node({
    mode: "standalone"
  }),
  env: {
    schema: {
      BREVO_API_KEY: envField.string({ context: "server", access: "secret" }),
    },
  },
  security: {
    allowedDomains: [
      { hostname: 'orosens.fr', protocol: 'https' },
      { hostname: 'www.orosens.fr', protocol: 'https' },
    ],
  },
});