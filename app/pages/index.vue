<script setup lang="ts">
useHead({
    title: "Samuel Conradt do Amaral - Full Stack Developer & AI Developer",
    meta: [
        {
            name: "description",
            content:
                "Portfólio de Samuel Conradt do Amaral - Desenvolvedor Full Stack especializado em Node.js, NestJS, React, Vue.js e Inteligência Artificial. Veja meus projetos e experiência profissional.",
        },
    ],
    script: [
        {
            type: "application/ld+json",
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "Person",
                        "@id": "https://samuel.redstoneweb.com.br/#person",
                        name: "Samuel Conradt do Amaral",
                        alternateName: "Samuel Conradt",
                        description:
                            "Desenvolvedor Full Stack focado em arquitetura limpa e soluções de alto desempenho",
                        image: "https://samuel.redstoneweb.com.br/images/foto-perfil.jpg",
                        sameAs: [
                            "https://www.linkedin.com/in/samuel-conradt-b5a77b27a",
                            "https://github.com/SameDev",
                        ],
                        jobTitle: "Full Stack Developer & AI Developer",
                        worksFor: {
                            "@type": "Organization",
                            name: "Freelancer",
                        },
                        knowsAbout: [
                            "Node.js",
                            "NestJS",
                            "React",
                            "Vue.js",
                            "TypeScript",
                            "Python",
                            "Artificial Intelligence",
                            "Machine Learning",
                            "PostgreSQL",
                            "Docker",
                            "AWS",
                        ],
                        email: "conradtsamuel@gmail.com",
                        url: "https://samuel.redstoneweb.com.br",
                    },
                    {
                        "@type": "WebSite",
                        "@id": "https://samuel.redstoneweb.com.br/#website",
                        url: "https://samuel.redstoneweb.com.br",
                        name: "Samuel Conradt do Amaral",
                        description:
                            "Portfólio profissional de desenvolvedor Full Stack e AI",
                        inLanguage: "pt-BR",
                        publisher: {
                            "@id": "https://samuel.redstoneweb.com.br/#person",
                        },
                    },
                    {
                        "@type": "WebPage",
                        "@id": "https://samuel.redstoneweb.com.br/#webpage",
                        url: "https://samuel.redstoneweb.com.br",
                        name: "Samuel Conradt do Amaral - Portfólio",
                        description:
                            "Portfólio profissional de Samuel Conradt do Amaral, Full Stack Developer e AI Developer",
                        inLanguage: "pt-BR",
                        isPartOf: {
                            "@id": "https://samuel.redstoneweb.com.br/#website",
                        },
                        about: {
                            "@id": "https://samuel.redstoneweb.com.br/#person",
                        },
                    },
                ],
            }),
        },
    ],
});

useSeoMeta({
    title: "Samuel Conradt do Amaral - Full Stack Developer & AI Developer",
    ogTitle: "Samuel Conradt do Amaral - Full Stack Developer & AI Developer",
    description:
        "Portfólio de Samuel Conradt do Amaral - Desenvolvedor Full Stack especializado em Node.js, NestJS, React, Vue.js e Inteligência Artificial. Veja meus projetos e experiência profissional.",
    ogDescription:
        "Portfólio de Samuel Conradt do Amaral - Desenvolvedor Full Stack especializado em Node.js, NestJS, React, Vue.js e Inteligência Artificial.",
    ogImage: "https://samuel.redstoneweb.com.br/images/og-image.jpg",
    twitterCard: "summary_large_image",
});

const catalogo = [
    {
        serial: "PROJ. 001",
        kind: "OBRA" as const,
        title: "Starting Music",
        description:
            "Plataforma de streaming de música com algoritmo de recomendação em Python (Scikit-Learn/Flask) voltado à descoberta de artistas independentes.",
        materials: "Node.js · Nuxt · TypeScript · Python · Pandas · Scikit-Learn · Flask",
        dating: "2024",
        link: "https://startingmusic.com.br",
        state: "No ar",
    },
    {
        serial: "PROJ. 002",
        kind: "PAPER" as const,
        title: "Starting Music: streaming e recomendação",
        description:
            "Trabalho de conclusão de curso documentando a arquitetura do sistema e a modelagem do algoritmo de recomendação. Coautoria com Murillo Albino.",
        materials: "Machine Learning · Sistemas de recomendação",
        dating: "2024",
        link: "/StartingMusic_TCC_SAMUEL_CONRADT_DO_AMARAL_E_MURILLO_ALBINO.pdf",
    },
    {
        serial: "PROJ. 003",
        kind: "EXPERIMENTO" as const,
        title: "VonIA",
        description:
            "Assistente em Python/PyTorch treinado para responder dúvidas conceituais e resolver exercícios de Ciência da Computação.",
        materials: "Python · Pandas · Scikit-Learn · PyTorch",
        dating: "2024",
        link: "https://github.com/SameDev/VonIA",
    },
    {
        serial: "PROJ. 004",
        kind: "OBRA" as const,
        title: "GymCalc",
        description:
            "API em NestJS e PostgreSQL para cálculo de necessidades calóricas, prescrição de treinos e histórico de evolução de alunos.",
        materials: "NestJS · TypeScript · PostgreSQL",
        dating: "2024",
        link: "https://github.com/SameDev/gym-calc",
    },
    {
        serial: "PROJ. 005",
        kind: "OBRA" as const,
        title: "TuneSound",
        description:
            "E-commerce de instrumentos musicais construído com HTML, CSS e JavaScript para a disciplina de Desenvolvimento Web I no IFC.",
        materials: "HTML · CSS · JavaScript",
        dating: "2023",
        link: "https://github.com/SameDev/TuneSound",
    },
];

const registro = [
    {
        period: "Fev 2025 — Presente",
        role: "Desenvolvedor Full Stack",
        current: true,
        entries: [
            "Desenvolvimento de serviços em NestJS, Angular e PostgreSQL para plataforma médica.",
            "Implementação de videochamadas em tempo real via WebRTC e disparos automatizados pela WhatsApp API.",
            "Auditoria de código e mitigação de mais de 40 vulnerabilidades críticas (incluindo SQL Injection e falhas de autenticação).",
            "Padronização do fluxo de desenvolvimento e condução de code reviews na equipe.",
        ],
        stack: "NestJS, Angular, PostgreSQL, Docker, MongoDB e Ionic",
    },
    {
        period: "Nov 2023 — Jan 2025",
        role: "Desenvolvedor Full Stack Autônomo",
        entries: [
            "Desenvolvimento full stack de aplicações web e mobile utilizando Next.js, React, NestJS e PostgreSQL.",
            "Modelagem de banco de dados, escrita de APIs REST e publicação de serviços em ambiente Docker.",
            "Otimização de performance de renderização e configuração de rotinas de backup e segurança.",
        ],
        stack: "Next.js, React, NestJS, TypeScript, PostgreSQL, MongoDB, PHP, Python e Docker",
    },
];

const { data: recentes } = await useFetch<{ posts: { slug: string; title: string; excerpt: string | null; publishedAt: string; category: string | null }[] }>(
    "/api/blog",
    { query: { limit: 3 }, default: () => ({ posts: [] }) },
);

const formatarData = (iso: string) =>
    new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
</script>

<template>
    <article>
        <section id="inicio" class="plate frontispicio">
            <div class="plate__frame">
                <Rail ticks>
                    <span class="rail__entry rail__plate-no" data-numeral>PL. 00</span>
                    <span class="rail__entry">Início</span>
                    <span class="rail__entry">Full Stack · IA</span>
                    <span class="rail__entry rail__entry--stack">
                        Ciência da Computação
                    </span>
                    <span class="rail__entry" data-numeral>
                        {{ catalogo.length }} obras no catálogo
                    </span>
                </Rail>

                <div class="plate__body frontispicio__body">
                    <div class="frontispicio__plate">
                        <img
                            src="/images/busto.png"
                            width="1024"
                            height="1024"
                            alt="Retrato de Samuel Conradt do Amaral"
                            fetchpriority="high"
                            decoding="async"
                        />
                    </div>

                    <h1 class="monument frontispicio__name">
                        Samuel<br />Conradt<br />do Amaral
                    </h1>

                    <p class="frontispicio__assercao">
                        Desenvolvedor Full Stack focado em arquitetura limpa e
                        soluções de alto desempenho. Com experiência sólida em
                        Node.js, NestJS e React, atuo no desenvolvimento de
                        plataformas complexas, desde sistemas de telemedicina até
                        aplicações com integração de IA.
                    </p>

                    <dl class="ficha-abertura">
                        <div>
                            <dt>Atuação</dt>
                            <dd>Full Stack desde fev/2025</dd>
                        </div>
                        <div>
                            <dt>Stack</dt>
                            <dd>NestJS · Angular · TypeScript · PostgreSQL · Docker · Python</dd>
                        </div>
                        <div>
                            <dt>Prova</dt>
                            <dd>
                                40+ vulnerabilidades críticas eliminadas em
                                sistema médico, incluindo SQL Injection
                            </dd>
                        </div>
                    </dl>

                    <div class="frontispicio__foot">
                        <Seal stamp>Aberto a propostas</Seal>
                        <a class="frontispicio__enter" href="#o-que-eu-fiz">
                            <span>O que eu fiz</span>
                            <Mark name="arrow-down" :size="13" />
                        </a>
                    </div>
                </div>
            </div>
        </section>

        <section class="plate plate--tight">
            <div class="plate__frame">
                <Rail ticks>
                    <span class="rail__entry rail__plate-no" data-numeral>PL. 00</span>
                    <span class="rail__entry">Sobre mim</span>
                </Rail>

                <div class="plate__body">
                    <div class="prose sobre">
                        <p>
                            <span class="capitular">D</span>esenvolvedor
                            Full Stack focado em arquitetura limpa e soluções
                            de alto desempenho. Com experiência sólida em
                            Node.js, NestJS e React, atuo no desenvolvimento de
                            plataformas complexas, desde sistemas de
                            telemedicina até aplicações com integração de IA.
                            Atualmente cursando Ciência da Computação, sou movido
                            pelo desafio de transformar requisitos de negócio em
                            software seguro, eficiente e escalável.
                        </p>
                        <p>
                            Foco em criar soluções que não apenas funcionam, mas
                            que escalam e geram valor real para empresas e
                            usuários finais.
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <section id="o-que-eu-fiz" class="plate">
            <div class="plate__frame">
                <Rail ticks>
                    <span class="rail__entry rail__plate-no" data-numeral>PL. 01</span>
                    <span class="rail__entry">O que eu fiz</span>
                    <span class="rail__entry" data-numeral>
                        {{ catalogo.length }} entradas
                    </span>
                </Rail>

                <div class="plate__body">
                    <h2 class="plate-title">O que eu fiz</h2>
                    <div class="rule verbete__rule" />

                    <Ficha
                        v-for="item in catalogo"
                        :key="item.serial"
                        v-bind="item"
                    />
                </div>
            </div>
        </section>

        <section id="experiencia" class="plate">
            <div class="plate__frame">
                <Rail ticks>
                    <span class="rail__entry rail__plate-no" data-numeral>PL. 02</span>
                    <span class="rail__entry">Experiência</span>
                </Rail>

                <div class="plate__body">
                    <h2 class="plate-title">Experiência</h2>
                    <div class="rule verbete__rule" />

                    <Registro
                        v-for="item in registro"
                        :key="item.period"
                        v-bind="item"
                    />
                </div>
            </div>
        </section>

        <section
            v-if="recentes?.posts?.length"
            id="blog"
            class="plate"
        >
            <div class="plate__frame">
                <Rail ticks>
                    <span class="rail__entry rail__plate-no" data-numeral>PL. 03</span>
                    <span class="rail__entry">Blog</span>
                </Rail>

                <div class="plate__body">
                    <h2 class="plate-title">Do blog</h2>
                    <div class="rule verbete__rule" />

                    <ul class="pranchas">
                        <li v-for="post in recentes.posts" :key="post.slug">
                            <NuxtLink
                                class="prancha"
                                :to="`/blog/${post.slug}`"
                            >
                                <time
                                    class="prancha__date"
                                    :datetime="post.publishedAt"
                                >
                                    {{ formatarData(post.publishedAt) }}
                                </time>
                                <span class="prancha__title">
                                    {{ post.title }}
                                </span>
                                <span v-if="post.excerpt" class="prancha__excerpt">
                                    {{ post.excerpt }}
                                </span>
                                <Mark name="arrow-right" :size="13" />
                            </NuxtLink>
                        </li>
                    </ul>

                    <NuxtLink class="action pranchas__all" to="/blog">
                        Ver todos os textos
                        <Mark name="arrow-right" :size="13" />
                    </NuxtLink>
                </div>
            </div>
        </section>
    </article>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;
@use "../styles/mixins/rule" as *;

.frontispicio {
    padding-top: var(--div-12);
}

.frontispicio__body {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 440px);
    grid-template-areas:
        "name  plate"
        "asser plate"
        "ficha plate"
        "foot  plate";
    align-items: start;
    column-gap: var(--div-6);

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "plate" "name" "asser" "ficha" "foot";
        row-gap: var(--div-3);
    }
}

.frontispicio__plate {
    @include registration-marks(14px, -7px);

    grid-area: plate;
    position: relative;
    z-index: 1;
    border: var(--hair) solid var(--rule-strong);
    align-self: start;
    max-width: 440px;
    width: 100%;
    justify-self: end;

    img {
        display: block;
        width: 100%;
        height: auto;
    }

    @include upto-mobile {
        max-width: 100%;
        justify-self: stretch;
    }
}

.frontispicio__name {
    grid-area: name;
    position: relative;
    z-index: 2;
    padding-bottom: var(--div-2);
    font-size: clamp(2rem, 5vw, 4.8rem);
    font-stretch: 78%;
    line-height: var(--lh-tight);
}

.frontispicio__assercao {
    grid-area: asser;
    position: relative;
    z-index: 2;
    max-width: 46ch;
    margin-top: var(--div-3);
    font-family: var(--face-read);
    font-size: var(--t-lead);
    line-height: var(--lh-read);
    color: var(--ink);

    @include upto-mobile {
        margin-top: 0;
    }
}

.ficha-abertura {
    grid-area: ficha;
    position: relative;
    z-index: 2;
    max-width: 52ch;
    margin-top: var(--div-4);

    > div {
        display: grid;
        grid-template-columns: 11ch minmax(0, 1fr);
        gap: var(--div-2);
        padding-block: var(--div-2);
        border-top: var(--hair) solid var(--rule);

        @include upto-mobile {
            grid-template-columns: minmax(0, 1fr);
            gap: 2px;
        }
    }

    dt {
        @include marginal-type;

        padding-top: 3px;
    }

    dd {
        font-family: var(--face-mono);
        font-size: var(--t-label);
        line-height: 1.6;
        color: var(--ink);
    }

    @include upto-mobile {
        margin-top: 0;
    }
}

.frontispicio__foot {
    grid-area: foot;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--div-3);
    margin-top: var(--div-6);
    position: relative;
    z-index: 2;

    @include upto-mobile {
        margin-top: var(--div-2);
    }
}

.frontispicio__enter {
    @include marginal-type;

    display: inline-flex;
    align-items: center;
    gap: var(--div);
    min-height: 44px;
    color: var(--stone);
    transition: color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        color: var(--ink);
    }
}

.verbete__rule {
    margin-block: var(--div-3) var(--div-6);
}

.verbete {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: var(--div-6);

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--div-4);
    }
}

.verbete__ficha {
    align-self: start;
    border-left: var(--hair) solid var(--rule);
    padding-left: var(--div-3);

    @include upto-tablet {
        border-left: none;
        border-top: var(--hair) solid var(--rule);
        padding-left: 0;
        padding-top: var(--div-2);
    }

    > div + div {
        margin-top: var(--div-3);
    }

    dt {
        @include marginal-type;

        margin-bottom: 4px;
    }

    dd {
        font-family: var(--face-mono);
        font-size: var(--t-label);
        line-height: 1.6;
        color: var(--ink);
    }
}

.prancha {
    display: grid;
    grid-template-columns: 12ch minmax(0, 1fr) auto;
    align-items: baseline;
    gap: var(--div-3);
    padding-block: var(--div-3);
    border-top: var(--hair) solid var(--rule);
    color: var(--stone);
    transition: color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        color: var(--ink);
    }

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--div);
    }
}

.prancha__date {
    @include marginal-type;
}

.prancha__title {
    font-family: var(--face-display);
    font-stretch: 80%;
    font-weight: 700;
    font-size: var(--t-h4);
    line-height: var(--lh-heading);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
    color: var(--ink);
}

.prancha__excerpt {
    display: none;
}

.pranchas__all {
    margin-top: var(--div-4);
}
</style>
