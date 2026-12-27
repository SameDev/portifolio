export interface Projeto {
    id: string;
    titulo: string;
    genero: string;
    situacao: string;
    resumo: string;
    pontos: string[];
    stack: string;
    imagem?: string;
    link?: { href: string; texto: string };
    segundoLink?: { href: string; texto: string };
}

export const contato = {
    email: "conradtsamuel@gmail.com",
    linkedin: "https://www.linkedin.com/in/samuel-conradt-b5a77b27a",
    github: "https://github.com/SameDev",
    instagram: "https://www.instagram.com/13samuelconradt/",
};

export const projetos: Projeto[] = [
    {
        id: "tattoo-smart",
        titulo: "Tattoo Smart",
        genero: "Agente no WhatsApp",
        situacao: "Produto da Arromba, desenvolvido por mim pela Redstone Web.",
        resumo:
            "O tatuador manda texto ou áudio no WhatsApp e o agente registra venda, despesa, horário e cliente do estúdio.",
        pontos: [
            "São 41 ferramentas. O modelo sugere qual usar e o código confere os dados antes de gravar.",
            "Se o valor é alto, ele pergunta antes. Se o pedido veio repetido, barra. E dá para desfazer um registro errado.",
            "Quando mudo o prompt, testo com 49 frases do jeito que tatuador fala, com gíria e valor por extenso.",
            "Se um provedor de IA cai, outro assume a conversa.",
        ],
        stack: "NestJS, TypeScript, PostgreSQL, MongoDB, API do WhatsApp, Gemini, OpenAI e Claude",
    },
    {
        id: "lumard",
        titulo: "Lumard",
        genero: "Assistente local",
        situacao: "Código aberto, licença MIT.",
        resumo:
            "Assistente que roda no próprio computador, no Linux. Falo com ele por voz para mexer em projetos, arquivos, música e servidores.",
        pontos: [
            "É feito em Rust, com mais de 700 testes. As conversas e a memória ficam num SQLite na própria máquina.",
            "Dependendo do pedido, usa um modelo local pelo Ollama ou chama GPT, Claude e Gemini.",
            "Acorda com uma palavra e transcreve a fala com Whisper. Comando simples nem passa pelo modelo.",
            "Toda chamada de ferramenta fica anotada: qual modelo pediu, quanto demorou e no que deu.",
        ],
        stack: "Rust, Axum, SQLite, Vue, Tauri, Ollama e Whisper",
        link: { href: "https://github.com/SameDev/lumard-open", texto: "Ver o código" },
    },
    {
        id: "timbra",
        imagem: "/images/timbra.webp",
        titulo: "Timbra",
        genero: "Streaming de música",
        situacao: "Nasceu como Starting Music, meu trabalho de conclusão de curso em 2024.",
        resumo:
            "Streaming de música com recomendação voltada a artistas independentes. Estou reescrevendo do zero.",
        pontos: [
            "A primeira versão recomenda músicas parecidas entre si, com Word2Vec em Python.",
            "O TCC, que escrevi com Murillo Albino, explica a arquitetura e o algoritmo.",
            "Na versão nova, o produto fica em Rust e a parte de IA em Python, com contratos entre os dois.",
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
        genero: "Biblioteca de música",
        situacao: "Código aberto, licença MIT.",
        resumo:
            "Biblioteca de música para quem tem servidor em casa: organiza, toca, etiqueta e monta playlists.",
        pontos: [
            "Sobe com Docker, e as imagens já estão publicadas.",
            "API em NestJS e interface em React no mesmo repositório.",
        ],
        stack: "NestJS, React, TypeScript, PostgreSQL, Redis e Docker",
        link: { href: "https://github.com/SameDev/lunare", texto: "Ver o código" },
    },
];

export const outrosRepositorios = [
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

export const experiencias = [
    {
        period: "Fev 2025 até hoje",
        role: "Desenvolvedor full stack",
        entries: [
            "Desenvolvo uma plataforma médica com NestJS, Angular e PostgreSQL.",
            "Trabalhei na videochamada em tempo real, com WebRTC, e nas mensagens automáticas pela API do WhatsApp.",
            "Corrigi mais de 40 vulnerabilidades críticas, entre elas SQL Injection e falhas de autenticação.",
            "Padronizei o fluxo de desenvolvimento e a revisão de código da equipe.",
        ],
        stack: "NestJS, Angular, PostgreSQL, Docker, MongoDB e Ionic",
    },
    {
        period: "Nov 2023 a jan 2025",
        role: "Desenvolvedor full stack autônomo",
        entries: [
            "Fiz aplicações web e mobile com Next.js, React, NestJS e PostgreSQL.",
            "Modelei os bancos, escrevi as APIs REST e publiquei com Docker.",
            "Também cuidei de desempenho, rotina de backup e segurança.",
        ],
        stack: "Next.js, React, NestJS, TypeScript, PostgreSQL, MongoDB, PHP, Python e Docker",
    },
];

export const siteUrl = "https://samuel.redstoneweb.com.br";

export const descricao =
    "Samuel Conradt é engenheiro de IA e desenvolvedor full stack em Criciúma, SC. Faz agentes de IA, APIs e sistemas web com NestJS, Rust, Python, Angular e Vue.";
