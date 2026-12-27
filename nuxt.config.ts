import { contato, descricao, siteUrl } from "./app/utils/perfil";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  srcDir: "app/",
  css: ["katex/dist/katex.min.css", "~/styles/main.scss"],
  modules: ["@nuxt/image", "@nuxtjs/seo"],
  site: {
    url: siteUrl,
    name: "Samuel Conradt",
    defaultLocale: "pt-BR",
  },
  schemaOrg: {
    identity: {
      type: "Person",
      name: "Samuel Conradt",
      alternateName: "Samuel Conradt do Amaral",
      description: descricao,
      url: siteUrl,
      image: `${siteUrl}/images/foto-perfil.jpg`,
      jobTitle: "Engenheiro de IA e desenvolvedor full stack",
      email: contato.email,
      worksFor: { "@type": "Organization", name: "Redstone Web", url: "https://www.redstoneweb.com.br" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Criciúma",
        addressRegion: "SC",
        addressCountry: "BR",
      },
      knowsAbout: [
        "Agentes de IA",
        "Engenharia de IA",
        "Modelos de linguagem",
        "Sistemas de recomendação",
        "NestJS",
        "Rust",
        "Python",
        "TypeScript",
        "Angular",
        "Vue.js",
        "PostgreSQL",
      ],
      sameAs: [contato.linkedin, contato.github, contato.instagram],
    },
  },
  ogImage: { enabled: false },
  aiReady: { enabled: false },
  skewProtection: { enabled: false },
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
      script: [
        {
          tagPosition: "head",
          tagPriority: "critical",
          innerHTML:
            'try{var d=document.documentElement;if(localStorage.getItem("tema")==="claro")d.dataset.tema="claro";if(location.pathname==="/"&&!location.hash&&!localStorage.getItem("abertura")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.abertura="sim"}catch(e){}',
        },
      ],
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
      title: "Samuel Conradt do Amaral",
      meta: [
        { name: "description", content: descricao },
        { name: "author", content: "Samuel Conradt do Amaral" },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "pt_BR" },
        { property: "og:image", content: `${siteUrl}/images/og-image.jpg` },
        { property: "og:image:alt", content: "Área de trabalho do site de Samuel Conradt, com um boneco 3D dele sobre a água" },
        { name: "twitter:card", content: "summary_large_image" },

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
