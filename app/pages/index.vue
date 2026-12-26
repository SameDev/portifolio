<script setup lang="ts">
const siteUrl = "https://samuel.redstoneweb.com.br";
const titulo = "Samuel Conradt | Engenheiro de IA e desenvolvedor full stack";
const descricao =
    "Engenheiro de IA e desenvolvedor full stack em Criciúma, SC. Agentes com ferramentas, limites e testes, e o sistema em volta: NestJS, Rust, Python, Angular, Vue e PostgreSQL.";

useSeoMeta({
    title: titulo,
    ogTitle: titulo,
    description: descricao,
    ogDescription: descricao,
    ogImage: `${siteUrl}/images/og-image.jpg`,
    twitterCard: "summary_large_image",
});

useHead({
    script: [
        {
            type: "application/ld+json",
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "Person",
                        "@id": `${siteUrl}/#person`,
                        name: "Samuel Conradt do Amaral",
                        alternateName: "Samuel Conradt",
                        description: descricao,
                        image: `${siteUrl}/images/foto-perfil.jpg`,
                        jobTitle: "Engenheiro de IA e desenvolvedor full stack",
                        worksFor: {
                            "@type": "Organization",
                            name: "Redstone Web",
                            url: "https://www.redstoneweb.com.br",
                        },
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
                        sameAs: [
                            "https://www.linkedin.com/in/samuel-conradt-b5a77b27a",
                            "https://github.com/SameDev",
                        ],
                        email: "conradtsamuel@gmail.com",
                        url: siteUrl,
                    },
                    {
                        "@type": "WebSite",
                        "@id": `${siteUrl}/#website`,
                        url: siteUrl,
                        name: "Samuel Conradt",
                        inLanguage: "pt-BR",
                        publisher: { "@id": `${siteUrl}/#person` },
                    },
                    {
                        "@type": "ProfilePage",
                        "@id": `${siteUrl}/#webpage`,
                        url: siteUrl,
                        name: titulo,
                        inLanguage: "pt-BR",
                        isPartOf: { "@id": `${siteUrl}/#website` },
                        mainEntity: { "@id": `${siteUrl}/#person` },
                    },
                ],
            }),
        },
    ],
});

const projetos = [
    {
        id: "tattoo-smart",
        titulo: "Tattoo Smart",
        situacao: "Produto da Arromba, desenvolvido por mim pela Redstone Web.",
        resumo:
            "O tatuador manda texto ou áudio no WhatsApp e o agente cuida de vendas, despesas, agenda e clientes do estúdio.",
        pontos: [
            "41 ferramentas com entrada validada. O modelo propõe, o código decide se grava.",
            "Valor alto pede confirmação, pedido repetido é barrado e erro pode ser desfeito.",
            "49 frases do jeito que tatuador fala, com gíria e valor por extenso, testam o modelo quando o prompt muda.",
            "Se um provedor de IA cai, outro assume a conversa.",
        ],
        stack: "NestJS, TypeScript, PostgreSQL, MongoDB, API do WhatsApp, Gemini, OpenAI e Claude",
    },
    {
        id: "lumard",
        titulo: "Lumard",
        situacao: "Projeto pessoal, código fechado.",
        resumo:
            "Assistente que roda no meu computador, atende por voz e controla projetos, arquivos, música e servidores.",
        pontos: [
            "Núcleo em Rust com mais de 700 testes. Conversa e memória ficam num SQLite local.",
            "Roda modelo local pelo Ollama ou usa GPT, Claude e Gemini, conforme o pedido.",
            "Ouve a palavra de ativação e transcreve com Whisper. Comando simples nem passa pelo modelo.",
            "Cada chamada de ferramenta fica registrada com modelo, duração e resultado.",
        ],
        stack: "Rust, Axum, SQLite, Vue, Tauri, Ollama e Whisper",
    },
    {
        id: "timbra",
        imagem: "/images/timbra.webp",
        titulo: "Timbra",
        situacao: "Nasceu como Starting Music, meu trabalho de conclusão de curso em 2024.",
        resumo:
            "Streaming com recomendação voltada a artistas independentes. Hoje está sendo reescrito do zero.",
        pontos: [
            "A primeira versão recomenda por similaridade entre músicas, com Word2Vec em Python.",
            "Arquitetura e algoritmo estão documentados no TCC, em coautoria com Murillo Albino.",
            "A versão nova separa produto, em Rust, de inteligência, em Python, com contratos entre os dois.",
        ],
        stack: "Python, Scikit-Learn, Flask, Node.js, Nuxt, Rust e Angular",
        link: { href: "https://www.startingmusic.com.br/", texto: "Abrir o site" },
        segundoLink: {
            href: "/StartingMusic_TCC_SAMUEL_CONRADT_DO_AMARAL_E_MURILLO_ALBINO.pdf",
            texto: "Ler o TCC",
        },
    },
    {
        id: "lunare",
        imagem: "/images/lunare.webp",
        titulo: "Lunare",
        situacao: "Código aberto, licença MIT.",
        resumo:
            "Servidor de biblioteca de música para quem tem o próprio servidor em casa: organiza, toca, etiqueta e monta playlists.",
        pontos: [
            "Sobe com Docker, com imagens prontas publicadas.",
            "API em NestJS e interface em React no mesmo repositório.",
        ],
        stack: "NestJS, React, TypeScript, PostgreSQL, Redis e Docker",
        link: { href: "https://github.com/SameDev/lunare", texto: "Ver o código" },
    },
];

const outros = [
    {
        nome: "StartingMusicAI",
        texto: "O recomendador com Word2Vec da primeira versão do Timbra.",
        href: "https://github.com/SameDev/StartingMusicAI",
    },
    {
        nome: "VonIA",
        texto: "Primeiro experimento com modelo de linguagem: GPT-2 e um conjunto próprio de perguntas de computação.",
        href: "https://github.com/SameDev/VonIA",
    },
    {
        nome: "GymCalc",
        texto: "API em NestJS e PostgreSQL para calorias, treinos e evolução de alunos.",
        href: "https://github.com/SameDev/gym-calc",
    },
    {
        nome: "TuneSound",
        texto: "Loja de instrumentos em HTML, CSS e JavaScript, feita na faculdade em 2023.",
        href: "https://github.com/SameDev/TuneSound",
    },
];

const registro = [
    {
        period: "Fev 2025 até hoje",
        role: "Desenvolvedor full stack",
        entries: [
            "Serviços em NestJS, Angular e PostgreSQL para uma plataforma médica.",
            "Videochamada em tempo real com WebRTC e mensagens automáticas pela API do WhatsApp.",
            "Mais de 40 vulnerabilidades críticas corrigidas, entre elas SQL Injection e falhas de autenticação.",
            "Padronização do fluxo de desenvolvimento e revisão de código da equipe.",
        ],
        stack: "NestJS, Angular, PostgreSQL, Docker, MongoDB e Ionic",
    },
    {
        period: "Nov 2023 a jan 2025",
        role: "Desenvolvedor full stack autônomo",
        entries: [
            "Aplicações web e mobile com Next.js, React, NestJS e PostgreSQL.",
            "Modelagem de banco, APIs REST e publicação com Docker.",
            "Melhoria de desempenho, rotinas de backup e segurança.",
        ],
        stack: "Next.js, React, NestJS, TypeScript, PostgreSQL, MongoDB, PHP, Python e Docker",
    },
];

const { data: recentes } = await useFetch<{ posts: { slug: string; title: string; publishedAt: string }[] }>(
    "/api/blog",
    { query: { limit: 3 }, default: () => ({ posts: [] }) },
);

const formatarData = (iso: string) =>
    new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "America/Sao_Paulo",
    });
</script>

<template>
    <div>
        <section id="inicio" class="abertura">
            <div class="plate__frame abertura__frame">
                <div class="abertura__texto">
                    <h1 class="abertura__titulo">
                        Engenheiro de IA e desenvolvedor full stack
                    </h1>
                    <p class="abertura__lead">
                        Sou Samuel Conradt. Construo agentes que executam tarefas
                        com limite, teste e registro, e o sistema em volta deles:
                        API, banco e tela.
                    </p>
                    <div class="abertura__acoes">
                        <a class="action action--seal" href="#projetos">Ver projetos</a>
                        <a class="action" href="https://github.com/SameDev" target="_blank" rel="noopener">
                            GitHub
                        </a>
                    </div>
                </div>
                <PilhaJanelas class="abertura__pilha" />
            </div>
        </section>

        <section id="como-funciona" class="plate ancora">
            <div class="plate__frame">
                <h2 class="plate-title">O modelo propõe, o código decide</h2>
                <p class="plate-lead">
                    É assim que eu monto um agente. Escolha uma mensagem e veja o
                    que acontece entre o pedido e a resposta.
                </p>
                <Decisao />
                <p class="nota">
                    Fluxo resumido do código dos dois projetos, com dados de exemplo.
                </p>
            </div>
        </section>

        <section id="projetos" class="plate ancora">
            <div class="plate__frame">
                <h2 class="plate-title">Projetos</h2>
                <div class="painel">
                    <Ficha v-for="item in projetos" :key="item.id" v-bind="item" />
                </div>

                <h3 class="outros__titulo">Outros repositórios</h3>
                <ul class="outros">
                    <li v-for="item in outros" :key="item.nome">
                        <a :href="item.href" target="_blank" rel="noopener" data-luz>
                            <span class="outros__nome">{{ item.nome }}</span>
                            <span class="outros__texto">{{ item.texto }}</span>
                            <Mark name="arrow-right" :size="14" />
                        </a>
                    </li>
                </ul>
            </div>
        </section>

        <section id="experiencia" class="plate ancora">
            <div class="plate__frame experiencia">
                <div class="experiencia__perfil">
                    <h2 class="plate-title">Experiência</h2>
                    <img
                        class="experiencia__foto"
                        src="/images/samuel.webp"
                        width="720"
                        height="720"
                        alt="Samuel Conradt"
                        loading="lazy"
                        decoding="async"
                    />
                    <p class="experiencia__texto">
                        Curso Ciência da Computação e toco a Redstone Web, em
                        Criciúma.
                    </p>
                </div>
                <div>
                    <Registro v-for="item in registro" :key="item.period" v-bind="item" />
                </div>
            </div>
        </section>

        <section v-if="recentes?.posts?.length" id="blog" class="plate ancora">
            <div class="plate__frame">
                <h2 class="plate-title">Blog</h2>
                <ul class="textos">
                    <li v-for="post in recentes.posts" :key="post.slug">
                        <NuxtLink :to="`/blog/${post.slug}`" data-luz>
                            <span class="textos__titulo">{{ post.title }}</span>
                            <time :datetime="post.publishedAt">{{ formatarData(post.publishedAt) }}</time>
                        </NuxtLink>
                    </li>
                </ul>
                <NuxtLink class="action" to="/blog">Ver todos os textos</NuxtLink>
            </div>
        </section>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/glass" as *;

.ancora {
    scroll-margin-top: 20px;
}

.abertura {
    overflow: hidden;
}

.abertura__frame {
    display: grid;
    grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
    align-items: center;
    gap: var(--div-6);
    min-height: min(860px, calc(100dvh - 57px));
    padding-block: var(--div-3) var(--div-6);

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--div-3);
        padding-block: var(--div-8);
    }

    @include upto-mobile {
        gap: 0;
        padding-block: var(--div-6) var(--div-4);
    }
}

.abertura__titulo {
    font-size: clamp(2.5rem, 4.5vw, 4.125rem);
    font-weight: 300;
    line-height: 1.07;
    letter-spacing: -0.025em;
    text-wrap: balance;
}

.abertura__titulo,
.abertura__lead,
.abertura__acoes {
    @include motion-ok {
        animation: chegar 900ms var(--ease-out) backwards;
    }
}

.abertura__lead {
    animation-delay: 80ms;
}

.abertura__acoes {
    animation-delay: 150ms;
}

@keyframes chegar {
    from {
        filter: blur(6px);
        transform: translateY(22px);
    }
}

.abertura__lead {
    max-width: 44ch;
    margin-top: var(--div-3);
    font-size: var(--t-lead);
    line-height: 1.5;
    color: #ccd7e6;
    text-wrap: pretty;

    @include upto-mobile {
        margin-top: var(--div-2);
        font-size: 1.1875rem;
    }
}

.abertura__acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: var(--div-4);

    @include upto-mobile {
        margin-top: var(--div-3);
    }
}

.nota {
    margin-top: var(--div-2);
    font-size: 0.9375rem;
    color: var(--stone);
}

.painel {
    @include glass;

    margin-top: var(--div-4);
}

.outros__titulo {
    margin-top: var(--div-8);
    font-size: var(--t-h4);
    font-weight: 600;
}

.outros,
.textos {
    --luz: 260px;
    --luz-forca: 0.14;
}

.outros {
    margin-top: var(--div-2);
    border-bottom: var(--hair) solid var(--rule-strong);

    a {
        display: grid;
        grid-template-columns: 200px minmax(0, 1fr) auto;
        align-items: baseline;
        gap: 2px var(--div-4);
        padding-block: 16px;
        border-top: var(--hair) solid var(--rule-strong);

        @media (hover: hover) {
            &:hover .outros__nome {
                text-decoration: underline;
                text-underline-offset: 0.2em;
            }
        }

        @include upto-mobile {
            grid-template-columns: minmax(0, 1fr) auto;
        }
    }
}

.outros__nome {
    font-weight: 600;
    color: var(--blue-text);
}

.outros__texto {
    color: #c5d0e0;
    line-height: 1.5;

    @include upto-mobile {
        grid-row: 2;
        grid-column: 1 / -1;
    }
}

.experiencia {
    display: grid;
    grid-template-columns: minmax(0, 0.55fr) minmax(0, 1.45fr);
    gap: var(--div-4) var(--div-8);

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
    }
}

.experiencia__foto {
    @include abrir-ao-rolar;

    width: min(100%, 260px);
    height: auto;
    margin-top: var(--div-3);
    border: var(--hair) solid rgb(160 200 245 / 0.4);
    border-radius: var(--radius);
    box-shadow: var(--glass-shadow);

    @include upto-mobile {
        width: 160px;
    }
}

.experiencia__texto {
    max-width: 34ch;
    margin-top: var(--div-2);
    line-height: 1.55;
    color: #c5d0e0;
}

.textos {
    margin-block: var(--div-3) var(--div-4);
    border-bottom: var(--hair) solid var(--rule-strong);

    a {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 4px var(--div-4);
        padding-block: 18px;
        border-top: var(--hair) solid var(--rule-strong);

        @media (hover: hover) {
            &:hover .textos__titulo {
                color: var(--blue-text);
            }
        }

        @include upto-mobile {
            flex-direction: column;
        }
    }

    time {
        flex: 0 0 auto;
        font-size: 0.9375rem;
        color: var(--stone);
    }
}

.textos__titulo {
    font-size: 1.25rem;
    line-height: 1.4;
    text-wrap: pretty;
    transition: color var(--t-swap) ease;
}
</style>
