# Portfólio de Samuel Conradt

Meu site pessoal, em [samuel.redstoneweb.com.br](https://samuel.redstoneweb.com.br). Ele imita a área de trabalho de um computador: as seções abrem em janelas, tem menu Iniciar, três joguinhos e alguns segredos.

![Área de trabalho do site](./public/images/og-image.jpg)

## Como é feito

- Nuxt 4, Vue 3, TypeScript e SCSS.
- A água do papel de parede é um shader em WebGL. O boneco usa three.js, com a animação dos ossos escrita em código.
- O blog fica em PostgreSQL, com Prisma, e tem um painel para escrever os textos.
- `@nuxtjs/seo` gera sitemap, robots e dados estruturados. O `/llms.txt` sai dos mesmos dados do site.

## Rodar na sua máquina

Precisa de Node.js e de um PostgreSQL. Crie um `.env` com `DATABASE_URL` e as outras variáveis que `server/utils` lê.

```bash
npm install
npm run dev
```

O site abre em `http://localhost:3000`. Para gerar a versão de produção, use `npm run build`.

## Onde mexer

- `app/utils/perfil.ts`: projetos, experiência e contato.
- `app/utils/area.ts`: programas da área de trabalho e conquistas.
- `app/pages`: páginas.
- `server`: API do blog, login e `llms.txt`.

Cada push na `master` publica na Vercel.

## Créditos

Os ícones vêm do tema Oxygen, do KDE, sob LGPL.

## Contato

[LinkedIn](https://www.linkedin.com/in/samuel-conradt-b5a77b27a), [GitHub](https://github.com/SameDev) ou conradtsamuel@gmail.com.
