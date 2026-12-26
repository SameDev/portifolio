export const programas = [
    { id: "projetos", nome: "Projetos", cor: "#54bd2f" },
    { id: "como-funciona", nome: "Agente", cor: "#f09a1f" },
    { id: "experiencia", nome: "Experiência", cor: "#14aeb4" },
    { id: "blog", nome: "Blog", cor: "#7f93b8" },
    { id: "contato", nome: "Contato", cor: "#e8553f" },
    { id: "jogos", nome: "Jogos", cor: "#9a6bff" },
] as const;

export const programasDoAnel = programas.filter(({ id }) => id !== "jogos");

export const coresDoAnel = ["#2f8fee", ...programasDoAnel.map(({ cor }) => cor)];

export type IdPrograma = (typeof programas)[number]["id"];

interface Conquista {
    id: string;
    nome: string;
    texto: string;
    segredo?: boolean;
}

export const conquistas = [
    { id: "programas", nome: "Abriu tudo", texto: "Passou por todos os programas." },
    { id: "limite", nome: "Barrou uma venda de R$ 4.000", texto: "Viu o código segurar um valor alto." },
    { id: "negado", nome: "Aqui não", texto: "Tentou ler o /etc/shadow e o código recusou." },
    { id: "caixas", nome: "Prateleira inteira", texto: "Abriu os quatro projetos." },
    { id: "tema", nome: "Virou o dia", texto: "Trocou o tema do computador." },
    { id: "agua", nome: "Pedra na água", texto: "Mexeu na água do papel de parede." },
    { id: "oi", nome: "Oi, Samuel", texto: "Cumprimentou o boneco da área de trabalho." },
    { id: "pilha", nome: "Janelas em pilha", texto: "Alternou as janelas em 3D." },
    { id: "cestinha", nome: "Cestinha", texto: "Fez 30 pontos numa partida de basquete." },
    { id: "porteiro", nome: "Ninguém passa", texto: "Acertou 15 decisões numa partida de Porteiro." },
    { id: "minas", nome: "Pisou leve", texto: "Limpou o campo minado." },
    { id: "cabecao", nome: "Modo cabeção", texto: "Lembrou de um código antigo.", segredo: true },
    { id: "mergulho", nome: "Tibum", texto: "Insistiu tanto que ele pulou na água.", segredo: true },
    { id: "tela-azul", nome: "Tela azul", texto: "Derrubou o computador de mentira.", segredo: true },
    { id: "sacudida", nome: "Chacoalhou", texto: "Sacudiu uma janela e espantou as outras.", segredo: true },
] as const satisfies readonly Conquista[];

export type IdConquista = (typeof conquistas)[number]["id"];
