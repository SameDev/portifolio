export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  srcDir: "app/",
  css: ["~/styles/main.scss"],
  modules: ["@nuxt/image", "@nuxtjs/seo"],
  site: {
    url: "https://samuel.redstoneweb.com.br",
    name: "Samuel Conradt",
    defaultLocale: "pt-BR",
  },
  sitemap: {
    sources: ["/api/__sitemap__/urls"],
    exclude: ["/admin/**"],
  },
  routeRules: {
    "/admin/**": { robots: false },
  },
  runtimeConfig: {
    public: {
      buildDate: new Date().toISOString(),
    },
  },
  app: {
    pageTransition: { name: "pagina", mode: "out-in" },
    head: {
      htmlAttrs: {
        lang: "pt-BR",
      },
      titleTemplate: "%s",
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
      title: "Samuel Conradt do Amaral",
      meta: [
        {
          name: "description",
          content:
            "Engenheiro de IA e desenvolvedor full stack em Criciúma, SC. Agentes com ferramentas, limites e testes, e o sistema em volta: API, banco e tela.",
        },
        {
          name: "keywords",
          content:
            "engenheiro de ia, desenvolvedor full stack, agentes de ia, nestjs, rust, python, angular, vue.js, typescript, criciúma, samuel conradt",
        },
        { name: "author", content: "Samuel Conradt do Amaral" },
        { name: "robots", content: "index, follow" },

        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://samuel.redstoneweb.com.br" },
        {
          property: "og:title",
          content:
            "Samuel Conradt | Engenheiro de IA e desenvolvedor full stack",
        },
        {
          property: "og:description",
          content:
            "Engenheiro de IA e desenvolvedor full stack em Criciúma, SC. Agentes com ferramentas, limites e testes, e o sistema em volta: API, banco e tela.",
        },
        {
          property: "og:image",
          content: "https://samuel.redstoneweb.com.br/images/og-image.jpg",
        },
        { property: "og:locale", content: "pt_BR" },

        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:url", content: "https://samuel.redstoneweb.com.br" },
        {
          name: "twitter:title",
          content:
            "Samuel Conradt | Engenheiro de IA e desenvolvedor full stack",
        },
        {
          name: "twitter:description",
          content:
            "Engenheiro de IA e desenvolvedor full stack em Criciúma, SC. Agentes com ferramentas, limites e testes, e o sistema em volta: API, banco e tela.",
        },
        {
          name: "twitter:image",
          content: "https://samuel.redstoneweb.com.br/images/og-image.jpg",
        },

        { name: "theme-color", content: "#04070d" },
        { name: "msapplication-TileColor", content: "#04070d" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-icon-180x180.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/selawik-semilight.woff2",
          crossorigin: "anonymous",
        },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/selawik-regular.woff2",
          crossorigin: "anonymous",
        },
      ],
    },
  },
});
