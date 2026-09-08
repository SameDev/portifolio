export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  srcDir: "app/",
  css: ["~/styles/main.scss"],
  modules: ["@nuxt/image", "@nuxtjs/seo"],
  runtimeConfig: {
    public: {
      buildDate: new Date().toISOString(),
    },
  },
  app: {
    head: {
      htmlAttrs: {
        lang: "pt-BR",
      },
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
      title: "Samuel Conradt do Amaral",
      meta: [
        {
          name: "description",
          content:
            "Desenvolvedor Full Stack especializado em Node.js, NestJS, React e Vue.js. Criando soluções digitais inovadoras com foco em arquitetura limpa, IA e alto desempenho.",
        },
        {
          name: "keywords",
          content:
            "desenvolvedor full stack, node.js, nestjs, react, vue.js, typescript, inteligência artificial, AI developer, desenvolvimento web, arquitetura de software, samuel conradt",
        },
        { name: "author", content: "Samuel Conradt do Amaral" },
        { name: "robots", content: "index, follow" },

        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://samuel.redstoneweb.com.br" },
        {
          property: "og:title",
          content:
            "Samuel Conradt do Amaral - Full Stack Developer & AI Developer",
        },
        {
          property: "og:description",
          content:
            "Desenvolvedor Full Stack especializado em Node.js, NestJS, React e Vue.js. Criando soluções digitais inovadoras com foco em arquitetura limpa, IA e alto desempenho.",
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
            "Samuel Conradt do Amaral - Full Stack Developer & AI Developer",
        },
        {
          name: "twitter:description",
          content:
            "Desenvolvedor Full Stack especializado em Node.js, NestJS, React e Vue.js. Criando soluções digitais inovadoras.",
        },
        {
          name: "twitter:image",
          content: "https://samuel.redstoneweb.com.br/images/og-image.jpg",
        },

        { name: "theme-color", content: "#0b0b0c" },
        { name: "msapplication-TileColor", content: "#0b0b0c" },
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
          href: "/fonts/archivo-latin.woff2",
          crossorigin: "anonymous",
        },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/azeret-mono-latin.woff2",
          crossorigin: "anonymous",
        },
        { rel: "canonical", href: "https://samuel.redstoneweb.com.br" },
      ],
    },
  },
});
