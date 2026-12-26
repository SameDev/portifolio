import { contato, descricao, experiencias, projetos, siteUrl } from "../../app/utils/perfil";
import prisma from "../utils/prisma";

export default defineEventHandler(async (event) => {
    const posts = await prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, title: true, excerpt: true },
        orderBy: { publishedAt: "desc" },
    });

    setHeader(event, "Content-Type", "text/plain; charset=utf-8");

    return [
        "# Samuel Conradt",
        `> ${descricao}`,
        "## Projetos",
        ...projetos.map(({ titulo, situacao, resumo, stack }) => `- ${titulo}: ${resumo} ${situacao} Tecnologias: ${stack}.`),
        "## Experiência",
        ...experiencias.map(({ period, role, entries }) => `- ${role}, ${period}. ${entries.join(" ")}`),
        "## Blog",
        ...posts.map(({ slug, title, excerpt }) => `- [${title}](${siteUrl}/blog/${slug})${excerpt ? `: ${excerpt}` : ""}`),
        "## Páginas e contato",
        `- [Currículo](${siteUrl}/curriculo)`,
        `- [GitHub](${contato.github})`,
        `- [LinkedIn](${contato.linkedin})`,
        `- E-mail: ${contato.email}`,
        "- Projetos para empresas: [Redstone Web](https://www.redstoneweb.com.br)",
        "",
    ].join("\n").replace(/\n(## .*)\n/g, "\n\n$1\n\n");
});
