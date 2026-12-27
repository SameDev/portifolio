<script setup lang="ts">
import type Avatar from "~/components/Avatar.vue";
import type Cena from "~/components/Cena.vue";
import type { ModoJanela } from "~/components/JanelaSolta.vue";

definePageMeta({ layout: "mesa" });

const titulo = "Samuel Conradt | Engenheiro de IA e desenvolvedor full stack";

useSeoMeta({ title: titulo, description: descricao });
useSchemaOrg([
    defineWebPage({ "@type": "ProfilePage", mainEntity: { "@id": `${siteUrl}/#identity` } }),
]);

const { data: recentes } = await useFetch<{ posts: { slug: string; title: string; publishedAt: string }[] }>(
    "/api/blog",
    { query: { limit: 6 }, default: () => ({ posts: [] }) },
);

const formatarData = (iso: string) =>
    new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "America/Sao_Paulo",
    });

interface EstadoJanela {
    aberta: boolean;
    minimizada: boolean;
    modo: ModoJanela;
    x: number;
    y: number;
    z: number;
}

const route = useRoute();
const router = useRouter();
const { tocar, tocarAbertura } = useSom();
const { tema } = useTema();
const { ganhas, desbloquear } = useConquistas();

const estado = reactive(
    Object.fromEntries(
        programas.map(({ id }, i) => [
            id,
            { aberta: false, minimizada: false, modo: "normal", x: 150 + i * 34, y: 22 + i * 26, z: 0 },
        ]),
    ) as Record<IdPrograma, EstadoJanela>,
);

const mesa = ref<HTMLElement | null>(null);
const cena = ref<InstanceType<typeof Cena> | null>(null);
const avatar = ref<InstanceType<typeof Avatar> | null>(null);
const busca = ref<HTMLInputElement | null>(null);
const vistas = ref<IdPrograma[]>([]);
const abertura = ref(false);
const menuAberto = ref(false);
const emPilha = ref(false);
const estreita = ref(false);
const previa = ref<ModoJanela | null>(null);
const termo = ref("");
const hora = ref("");
const data = ref("");
const projetoAtivo = ref(0);
const telaAzul = ref(false);
const bolhas = ref(false);
const avisoDoJogo = ref("");
let codigo: string[] = [];
let ultimoGesto = 0;
let chuva: ReturnType<typeof setInterval> | undefined;
let vigia: ReturnType<typeof setInterval> | undefined;
const abertos = new Set<number>();
const relogios: ReturnType<typeof setTimeout>[] = [];
let topo = 0;

const projeto = computed(() => projetos[projetoAtivo.value]);
const visiveis = computed(() => programas.filter(({ id }) => estado[id].aberta && !estado[id].minimizada));
const naBarra = computed(() => programas.filter(({ id }) => estado[id].aberta));
const ordem = computed(() => [...visiveis.value].sort((a, b) => estado[b.id].z - estado[a.id].z).map(({ id }) => id));
const ativa = computed<IdPrograma | undefined>(() => ordem.value[0]);
const visitadas = computed(() => [true, ...programasDoAnel.map(({ id }) => vistas.value.includes(id))]);
const coberta = computed(() => visiveis.value.some(({ id }) => estreita.value || estado[id].modo === "cheia"));

const isPrograma = (id: string): id is IdPrograma => programas.some((item) => item.id === id);

const focar = (id: IdPrograma) => {
    if (estado[id].z === topo && topo > 0) return;
    topo += 1;
    estado[id].z = topo;
};

const mostrar = (id: IdPrograma) => {
    const janela = estado[id];
    if (!janela.aberta) {
        const largura = Math.min(1000, innerWidth - 190);
        const altura = Math.min(690, innerHeight - 118);
        const indice = naBarra.value.length;
        janela.x = Math.max(110, Math.min(innerWidth - largura - 20, (innerWidth - largura) / 2 + 40 + indice * 32));
        janela.y = Math.max(8, Math.min(innerHeight - altura - 60, 18 + indice * 26));
        janela.modo = "normal";
    }
    janela.aberta = true;
    janela.minimizada = false;
    focar(id);
    if (!vistas.value.includes(id)) vistas.value = [...vistas.value, id];
    if (vistas.value.length === programas.length) desbloquear("programas");
};

const hashDe = (id?: IdPrograma) => (id ? `#${id}` : "");

const sincronizar = (trocar = false) => {
    const hash = hashDe(ativa.value);
    if (route.hash === hash) return;
    void (trocar ? router.replace({ hash }) : router.push({ hash }));
};

const abrir = (id: IdPrograma) => {
    menuAberto.value = false;
    void tocar("ampliar");
    mostrar(id);
    sincronizar();
    void nextTick(() => mesa.value?.querySelector<HTMLElement>(`#janela-${id}`)?.focus({ preventScroll: true }));
};

const abrirProjeto = (indice: number) => {
    projetoAtivo.value = indice;
    abrir("projetos");
};

const minimizar = (id: IdPrograma) => {
    estado[id].minimizada = true;
    sincronizar(true);
};

const fechar = (id: IdPrograma) => {
    estado[id].aberta = false;
    sincronizar(true);
};

const pelaBarra = (id: IdPrograma) => {
    if (id === ativa.value && !emPilha.value) {
        void tocar("restaurar");
        minimizar(id);
        return;
    }
    emPilha.value = false;
    abrir(id);
};

const mudarModo = (id: IdPrograma, modo: ModoJanela) => {
    estado[id].modo = modo;
};

const lerHash = (novo: string, antigo?: string) => {
    const id = novo.slice(1);
    const qualProjeto = projetos.findIndex((item) => item.id === id);
    if (qualProjeto >= 0) {
        projetoAtivo.value = qualProjeto;
        mostrar("projetos");
    } else if (isPrograma(id)) {
        mostrar(id);
    } else {
        const anterior = antigo?.slice(1) ?? "";
        if (isPrograma(anterior) && estado[anterior].aberta) estado[anterior].minimizada = true;
    }
};

const alternarPilha = () => {
    if (!naBarra.value.length) {
        void tocar("negado");
        return;
    }
    menuAberto.value = false;
    emPilha.value = !emPilha.value;
    void tocar("virar");
    if (!emPilha.value) return;
    naBarra.value.forEach(({ id }) => (estado[id].minimizada = false));
    desbloquear("pilha");
};

const trazer = (id: IdPrograma) => {
    emPilha.value = false;
    void tocar("virar", 1.1);
    mostrar(id);
    sincronizar();
};

const mostrarMesa = () => {
    emPilha.value = false;
    const minimizarTudo = visiveis.value.length > 0;
    naBarra.value.forEach(({ id }) => (estado[id].minimizada = minimizarTudo));
    void tocar("restaurar");
    sincronizar(true);
};

const alternarMenu = () => {
    menuAberto.value = !menuAberto.value;
    termo.value = "";
    void tocar(menuAberto.value ? "ampliar" : "restaurar");
    if (menuAberto.value && matchMedia("(hover: hover)").matches) void nextTick(() => busca.value?.focus());
};

const limparMesa = (menos?: IdPrograma) => {
    emPilha.value = false;
    menuAberto.value = false;
    visiveis.value.filter(({ id }) => id !== menos).forEach(({ id }) => (estado[id].minimizada = true));
    sincronizar(true);
};

const jogarBasquete = async () => {
    avisoDoJogo.value = "";
    limparMesa();
    mesa.value?.querySelector(".area")?.scrollTo({ top: 0 });
    await nextTick();
    if (await avatar.value?.jogar()) return;
    avisoDoJogo.value = "O Samuel em 3D ainda não chegou. Tente de novo em alguns segundos.";
    abrir("jogos");
};

const sacudir = (id: IdPrograma) => {
    if (visiveis.value.length < 2) return;
    void tocar("virar", 1.2);
    limparMesa(id);
    desbloquear("sacudida");
};

const crescerCabeca = () => {
    void tocar("ampliar", 0.7);
    if (avatar.value?.alternarCabeca()) desbloquear("cabecao");
};

const chover = () => {
    clearInterval(chuva);
    let gotas = 0;
    chuva = setInterval(() => {
        cena.value?.pingar(Math.random() * innerWidth, innerHeight * (0.68 + Math.random() * 0.26));
        gotas += 1;
        if (gotas % 3 === 0) void tocar("passo", 0.8 + Math.random() * 0.8);
        if (gotas > 34) clearInterval(chuva);
    }, 210);
};

const derrubar = () => {
    telaAzul.value = true;
    void tocar("negado", 0.6);
};

const religar = () => {
    telaAzul.value = false;
    desbloquear("tela-azul");
    void tocar("ligar");
};

const comandos: { termos: string[]; nome: string; rodar: () => void }[] = [
    { termos: ["tela azul", "bsod", "rm -rf /", "format c:"], nome: "samuel.exe", rodar: derrubar },
    { termos: ["cabecao", "konami"], nome: "cabeção.exe", rodar: crescerCabeca },
    { termos: ["chuva", "chover"], nome: "chuva.exe", rodar: chover },
    { termos: ["bolhas", "protetor", "protetor de tela"], nome: "bolhas.scr", rodar: () => (bolhas.value = true) },
    { termos: ["mergulho", "tibum", "pular na agua"], nome: "tibum.exe", rodar: () => avatar.value?.mergulhar() },
    { termos: ["danca", "dancar"], nome: "dança.exe", rodar: () => avatar.value?.dancar() },
    { termos: ["sudo", "admin", "root"], nome: "Permissão negada. O Samuel vai ficar sabendo.", rodar: () => void tocar("negado") },
];

const rodarComando = (rodar: () => void) => {
    limparMesa();
    rodar();
};

const CODIGO = "arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a";

const ouvirCodigo = (tecla: string) => {
    codigo = [...codigo, tecla.toLowerCase()].slice(-10);
    if (codigo.join(" ") !== CODIGO) return;
    codigo = [];
    rodarComando(crescerCabeca);
};

const marcarGesto = () => (ultimoGesto = performance.now());

const vigiarDescanso = () => {
    const parado = performance.now() - ultimoGesto > 75000;
    const livre = !visiveis.value.length && !menuAberto.value && !avatar.value?.emJogo && !abertura.value && !telaAzul.value;
    if (parado && livre && document.hasFocus() && !matchMedia("(prefers-reduced-motion: reduce)").matches) bolhas.value = true;
};

const acordar = () => {
    marcarGesto();
    bolhas.value = false;
};

const semAcento = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const achados = computed(() => {
    const procurado = semAcento(termo.value.trim());
    if (!procurado) return [];
    const comando = comandos.find(({ termos }) => termos.includes(procurado));
    if (comando) return [{ chave: "comando", nome: comando.nome, icone: "como-funciona", abrir: () => rodarComando(comando.rodar) }];
    return [
        ...programas.map((item) => ({ chave: item.id, nome: item.nome, icone: item.id, abrir: () => abrir(item.id) })),
        ...projetos.map((item, i) => ({ chave: item.id, nome: item.titulo, icone: "projetos", abrir: () => abrirProjeto(i) })),
        { chave: "curriculo", nome: "Currículo", icone: "curriculo", abrir: () => void router.push("/curriculo") },
        ...(recentes.value?.posts ?? []).map((post) => ({
            chave: post.slug,
            nome: post.title,
            icone: "blog",
            abrir: () => void router.push(`/blog/${post.slug}`),
        })),
    ].filter(({ nome }) => semAcento(nome).includes(procurado));
});

const escolherProjeto = (indice: number) => {
    projetoAtivo.value = indice;
    abertos.add(indice);
    void tocar("ampliar", 0.95 + indice * 0.05);
    if (abertos.size === projetos.length) desbloquear("caixas");
};

const terminarAbertura = () => {
    relogios.splice(0).forEach(clearTimeout);
    abertura.value = false;
    delete document.documentElement.dataset.abertura;
    try {
        localStorage.setItem("abertura", "vista");
    } catch {
        return;
    }
};

const ligar = () => {
    abertura.value = true;
    relogios.push(setTimeout(terminarAbertura, 2100));
};

const reverAbertura = () => {
    menuAberto.value = false;
    document.documentElement.dataset.abertura = "sim";
    tocarAbertura();
    avatar.value?.recomecar();
    ligar();
};

const aoTeclar = (evento: KeyboardEvent) => {
    if (abertura.value) {
        terminarAbertura();
        return;
    }
    ouvirCodigo(evento.key);
    if (evento.key !== "Escape") return;
    menuAberto.value = false;
    emPilha.value = false;
};

const aoApertar = (evento: PointerEvent) => {
    if (evento.target instanceof Element && !evento.target.closest(".menu, .tarefas__iniciar")) menuAberto.value = false;
};

const medir = () => {
    estreita.value = innerWidth <= 1024;
    programas.forEach(({ id }) => {
        estado[id].x = Math.min(estado[id].x, Math.max(0, innerWidth - 200));
        estado[id].y = Math.min(estado[id].y, Math.max(0, innerHeight - 120));
    });
};

const marcarHora = () => {
    const agora = new Date();
    hora.value = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    data.value = agora.toLocaleDateString("pt-BR");
};
let relogioHora: ReturnType<typeof setInterval> | undefined;

watch(
    () => route.hash,
    (novo, antigo) => {
        if (route.path === "/" && novo !== hashDe(ativa.value)) lerHash(novo, antigo);
    },
);

onMounted(() => {
    medir();
    marcarHora();
    relogioHora = setInterval(marcarHora, 10000);
    lerHash(route.hash);
    if (document.documentElement.dataset.abertura) ligar();
    marcarGesto();
    vigia = setInterval(vigiarDescanso, 5000);
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((nome) => addEventListener(nome, marcarGesto, { passive: true }));
    addEventListener("keydown", aoTeclar);
    addEventListener("pointerdown", aoApertar);
    addEventListener("resize", medir);
});

onBeforeUnmount(() => {
    relogios.forEach(clearTimeout);
    clearInterval(relogioHora);
    clearInterval(vigia);
    clearInterval(chuva);
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((nome) => removeEventListener(nome, marcarGesto));
    delete document.documentElement.dataset.abertura;
    removeEventListener("keydown", aoTeclar);
    removeEventListener("pointerdown", aoApertar);
    removeEventListener("resize", medir);
});
</script>

<template>
    <div ref="mesa" class="mesa" :class="{ 'is-pilha': emPilha }">
        <ClientOnly>
            <Cena
                ref="cena"
                :rodando="!coberta || abertura"
                :abertura="abertura"
                :visitadas="visitadas"
                :claro="tema === 'claro'"
                @gota="!avatar?.emJogo && desbloquear('agua')"
            />
        </ClientOnly>

        <div class="area" :class="{ 'is-quadra': avatar?.emJogo }" :inert="coberta || emPilha">
            <Avatar
                ref="avatar"
                :rodando="!coberta && !abertura"
                :calmo="visiveis.length > 0"
                :claro="tema === 'claro'"
                :festa="ganhas.length"
                @pisar="(x, y) => cena?.pingar(x, y)"
                @cumprimento="desbloquear('oi')"
                @cansou="desbloquear('mergulho')"
            />
            <div class="area__texto">
                <h1>Engenheiro de IA e desenvolvedor full stack</h1>
                <p>
                    Sou Samuel Conradt. Faço agentes de IA que registram venda, marcam horário e
                    mexem em arquivo, mas só até onde eu deixo. A API, o banco e a tela também são comigo.
                </p>
                <div class="area__acoes">
                    <button type="button" class="action action--seal" data-som="nenhum" @click="abrir('projetos')">
                        Ver projetos
                    </button>
                    <NuxtLink class="action" to="/curriculo">Ver currículo</NuxtLink>
                </div>
            </div>

            <nav class="icones" aria-label="Área de trabalho">
                <a
                    v-for="item in programas"
                    :key="item.id"
                    :href="`/#${item.id}`"
                    data-som="nenhum"
                    @click.prevent="abrir(item.id)"
                >
                    <img :src="`/images/icones/${item.id}.webp`" width="96" height="96" alt="" />
                    <span>{{ item.nome }}</span>
                </a>
                <NuxtLink to="/curriculo">
                    <img src="/images/icones/curriculo.webp" width="96" height="96" alt="" />
                    <span>Currículo</span>
                </NuxtLink>
            </nav>

            <div class="cartao">
                <img src="/images/samuel.webp" width="720" height="720" alt="Samuel Conradt" decoding="async" />
                <dl class="cartao__numeros">
                    <div><dt>testes no Lumard</dt><dd>700+</dd></div>
                    <div><dt>ferramentas no Tattoo Smart</dt><dd>41</dd></div>
                    <div><dt>falhas críticas corrigidas</dt><dd>40+</dd></div>
                </dl>
                <details class="cartao__conquistas">
                    <summary data-luz>
                        <span class="cartao__barra" aria-hidden="true">
                            <i :style="{ transform: `scaleX(${ganhas.length / conquistas.length})` }" />
                        </span>
                        {{ ganhas.length }} de {{ conquistas.length }} conquistas
                    </summary>
                    <ul>
                        <li v-for="item in conquistas" :key="item.id" :class="{ 'is-ganha': ganhas.includes(item.id) }">
                            <strong>{{ "segredo" in item && !ganhas.includes(item.id) ? "Conquista secreta" : item.nome }}</strong>
                            <span>{{ "segredo" in item && !ganhas.includes(item.id) ? "Essa você descobre mexendo." : item.texto }}</span>
                        </li>
                    </ul>
                </details>
            </div>
        </div>

        <div class="janelas" :class="{ 'is-pilha': emPilha }" @click.self="emPilha = false">
            <div class="previa" :class="previa && `is-${previa}`" aria-hidden="true" />
            <Transition v-for="item in programas" :key="item.id" name="abrir">
                <JanelaSolta
                    v-show="estado[item.id].aberta && !estado[item.id].minimizada"
                    :id="item.id"
                    :titulo="item.nome"
                    :ativa="item.id === ativa"
                    :modo="estado[item.id].modo"
                    :x="estado[item.id].x"
                    :y="estado[item.id].y"
                    :class="{ 'is-indo': estado[item.id].minimizada }"
                    :style="{ zIndex: estado[item.id].z, '--p': Math.max(0, ordem.indexOf(item.id)), '--cor': item.cor }"
                    @focar="!emPilha && focar(item.id)"
                    @minimizar="minimizar(item.id)"
                    @fechar="fechar(item.id)"
                    @modo="mudarModo(item.id, $event)"
                    @mover="(x, y) => Object.assign(estado[item.id], { x, y })"
                    @previa="previa = $event"
                    @sacudir="sacudir(item.id)"
                    @click.capture="(evento: MouseEvent) => emPilha && (evento.stopPropagation(), evento.preventDefault(), trazer(item.id))"
                >
                    <div v-if="item.id === 'projetos'" class="folha">
                        <h2 class="visually-hidden">Projetos</h2>
                        <div class="prateleira" role="group" aria-label="Escolha um projeto">
                            <Caixa
                                v-for="(jogo, posicao) in projetos"
                                :id="jogo.id"
                                :key="jogo.id"
                                :titulo="jogo.titulo"
                                :genero="jogo.genero"
                                :escolhida="posicao === projetoAtivo"
                                @click="escolherProjeto(posicao)"
                            />
                        </div>
                        <Ficha v-for="jogo in projetos" v-show="jogo.id === projeto?.id" :key="jogo.id" v-bind="jogo" />
                        <h3 class="folha__sub">Outros repositórios</h3>
                        <ul class="lista">
                            <li v-for="repo in outrosRepositorios" :key="repo.nome">
                                <a :href="repo.href" target="_blank" rel="noopener" data-luz>
                                    <strong>{{ repo.nome }}</strong>
                                    <span>{{ repo.texto }}</span>
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div v-else-if="item.id === 'como-funciona'" class="folha">
                        <h2 class="plate-title">Como eu monto um agente de IA</h2>
                        <p class="plate-lead">
                            O modelo sugere o que fazer e o código decide se faz. Escolha uma mensagem
                            e veja o caminho até a resposta.
                        </p>
                        <Decisao />
                        <p class="folha__nota">Resumi o fluxo a partir do código dos dois projetos. Os dados são de exemplo.</p>
                    </div>

                    <div v-else-if="item.id === 'experiencia'" class="folha">
                        <h2 class="plate-title">Experiência</h2>
                        <p class="plate-lead">Curso Ciência da Computação e toco a Redstone Web, em Criciúma.</p>
                        <div class="folha__registros">
                            <Registro v-for="cargo in experiencias" :key="cargo.period" v-bind="cargo" />
                        </div>
                        <NuxtLink class="action" to="/curriculo">Ver currículo</NuxtLink>
                    </div>

                    <div v-else-if="item.id === 'blog'" class="folha">
                        <h2 class="plate-title">Blog</h2>
                        <ul v-if="recentes?.posts?.length" class="lista lista--textos">
                            <li v-for="post in recentes.posts" :key="post.slug">
                                <NuxtLink :to="`/blog/${post.slug}`" data-luz>
                                    <strong>{{ post.title }}</strong>
                                    <time :datetime="post.publishedAt">{{ formatarData(post.publishedAt) }}</time>
                                </NuxtLink>
                            </li>
                        </ul>
                        <NuxtLink class="action" to="/blog">Ver todos os textos</NuxtLink>
                    </div>

                    <div v-else-if="item.id === 'jogos'" class="folha">
                        <Jogos :aviso="avisoDoJogo" :visivel="visiveis.some(({ id }) => id === 'jogos')" @basquete="jogarBasquete" />
                    </div>

                    <div v-else class="folha folha--centro">
                        <Contato :visivel="ativa === 'contato'" />
                    </div>
                </JanelaSolta>
            </Transition>
        </div>

        <Transition name="menu">
            <div v-if="menuAberto" id="menu-iniciar" class="menu" role="dialog" aria-label="Menu Iniciar">
                <div class="menu__programas">
                    <ul>
                        <template v-if="termo.trim()">
                            <li v-for="item in achados" :key="item.chave">
                                <button type="button" data-luz data-som="nenhum" @click="item.abrir()">
                                    <img :src="`/images/icones/${item.icone}.webp`" width="96" height="96" alt="" />
                                    {{ item.nome }}
                                </button>
                            </li>
                            <li v-if="!achados.length" class="menu__vazio">Não achei nada com "{{ termo.trim() }}".</li>
                        </template>
                        <template v-else>
                            <li v-for="item in programas" :key="item.id">
                                <button type="button" data-luz data-som="nenhum" @click="abrir(item.id)">
                                    <img :src="`/images/icones/${item.id}.webp`" width="96" height="96" alt="" />
                                    {{ item.nome }}
                                </button>
                            </li>
                            <li>
                                <NuxtLink to="/curriculo" data-luz>
                                    <img src="/images/icones/curriculo.webp" width="96" height="96" alt="" />
                                    Currículo
                                </NuxtLink>
                            </li>
                        </template>
                    </ul>
                    <input
                        ref="busca"
                        v-model="termo"
                        type="search"
                        aria-label="Pesquisar projetos e textos"
                        placeholder="Pesquisar"
                        autocomplete="off"
                        @keydown.enter="achados[0]?.abrir()"
                    />
                </div>
                <div class="menu__pessoa">
                    <img src="/images/samuel.webp" width="720" height="720" alt="" />
                    <strong>Samuel Conradt</strong>
                    <a :href="contato.github" target="_blank" rel="noopener" data-luz>GitHub</a>
                    <a :href="contato.linkedin" target="_blank" rel="noopener" data-luz>LinkedIn</a>
                    <a :href="`mailto:${contato.email}`" data-luz>Mandar e-mail</a>
                    <a href="https://www.redstoneweb.com.br/" target="_blank" rel="noopener" data-luz>Redstone Web</a>
                    <button type="button" data-luz data-som="nenhum" @click="reverAbertura">Reiniciar</button>
                </div>
            </div>
        </Transition>

        <div class="tarefas" role="toolbar" aria-label="Barra de tarefas">
            <button
                type="button"
                class="tarefas__iniciar"
                aria-label="Menu Iniciar"
                aria-controls="menu-iniciar"
                :aria-expanded="menuAberto"
                data-som="nenhum"
                @click="alternarMenu"
            >
                <span aria-hidden="true" />
            </button>
            <button type="button" class="tarefas__pilha" aria-label="Alternar janelas em 3D" title="Alternar janelas em 3D" :aria-pressed="emPilha" data-luz data-som="nenhum" @click="alternarPilha">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500l9 2.500v9l-9-3zM7 8V5.500l9 2.500v9l-4-1.200M11.500 6.500V3l9 2.500v9l-4.500-1.300" /></svg>
            </button>
            <div class="tarefas__abertas">
                <button
                    v-for="item in naBarra"
                    :key="item.id"
                    type="button"
                    :class="{ 'is-ativa': item.id === ativa }"
                    :aria-pressed="item.id === ativa"
                    data-luz
                    data-som="nenhum"
                    @click="pelaBarra(item.id)"
                >
                    <img :src="`/images/icones/${item.id}.webp`" width="96" height="96" alt="" />
                    <span>{{ item.nome }}</span>
                </button>
            </div>
            <BotoesSistema />
            <p class="tarefas__hora" aria-hidden="true">
                <span>{{ hora }}</span>
                <span>{{ data }}</span>
            </p>
            <button type="button" class="tarefas__mesa" aria-label="Mostrar área de trabalho" title="Mostrar área de trabalho" data-som="nenhum" @click="mostrarMesa" />
        </div>

        <div class="abertura" @click="terminarAbertura">
            <p>Samuel Conradt</p>
            <button type="button" data-som="nenhum" :tabindex="abertura ? 0 : -1">Pular</button>
        </div>
        <Bolhas v-if="bolhas" @acordar="acordar" />
        <TelaAzul v-if="telaAzul" @fechar="religar" />
        <Aviso />
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/glass" as *;

.mesa {
    --pe: 46px;

    position: relative;
    height: 100dvh;
    min-height: 420px;
    overflow: clip;

    @include upto-tablet {
        --pe: calc(54px + env(safe-area-inset-bottom));
    }
}

.area {
    isolation: isolate;
    position: absolute;
    inset: 0 0 var(--pe);
    display: grid;
    grid-template: "icones texto" 1fr "icones cartao" auto / 104px minmax(0, 1fr);
    gap: 20px 40px;
    padding: 18px 24px 24px 14px;
    pointer-events: none;

    a,
    button,
    summary,
    .cartao {
        pointer-events: auto;
    }

    @include upto-tablet {
        display: flex;
        flex-direction: column;
        gap: 22px;
        padding: 38vh 32px 24px;
        overflow: hidden auto;
        background: linear-gradient(180deg, transparent 30%, var(--veu) 50%);
        pointer-events: auto;
    }

    @include upto-mobile {
        padding: 34dvh 16px 18px;
    }
}

.area__texto,
.icones,
.cartao {
    transition: opacity 260ms ease, visibility 0s;

    .is-quadra & {
        opacity: 0;
        visibility: hidden;
        transition: opacity 200ms ease, visibility 0s 200ms;
    }
}

.area.is-quadra {
    overflow: hidden;
    background: none;
}

.area__texto {
    grid-area: texto;
    align-self: center;
    max-width: 580px;

    h1 {
        font-size: clamp(2.125rem, 4.1vw, 3.875rem);
        font-weight: 300;
        line-height: 1.07;
        letter-spacing: var(--track-display);
        text-shadow: var(--sombra-titulo);
        text-wrap: balance;
    }

    p {
        max-width: 44ch;
        margin-top: 18px;
        font-size: 1.1875rem;
        line-height: 1.55;
        color: var(--texto-2);
        text-wrap: pretty;
    }

    @include upto-tablet {
        align-self: auto;
    }

    @include upto-mobile {
        p {
            margin-top: 12px;
            font-size: 1.0625rem;
            line-height: 1.5;
        }
    }
}

.area__acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 24px;

    @include upto-mobile {
        margin-top: 18px;
    }
}

.icones {
    grid-area: icones;
    display: flex;
    flex-flow: column wrap;
    align-content: flex-start;
    gap: 6px;
    min-height: 0;

    a {
        display: grid;
        justify-items: center;
        gap: 4px;
        width: 100px;
        padding: 8px 4px 7px;
        border: var(--hair) solid transparent;
        border-radius: 4px;
        font-size: 0.9375rem;
        line-height: 1.25;
        text-align: center;
        text-shadow: var(--sombra-texto);

        @media (hover: hover) {
            &:hover {
                border-color: rgb(150 205 255 / 0.55);
                background: linear-gradient(180deg, rgb(150 205 255 / 0.28), rgb(90 160 240 / 0.14) 49%, rgb(60 130 220 / 0.24));
                box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.18);
            }
        }

        &:active img {
            transform: scale(0.94);
        }
    }

    img {
        width: 54px;
        height: 54px;
        filter: drop-shadow(0 3px 5px rgb(0 0 0 / 0.45));
        transition: transform 140ms var(--ease-out);
    }

    @media (max-height: 790px) and (min-width: 1025px) {
        gap: 0;

        a {
            padding-block: 5px;
        }

        img {
            width: 42px;
            height: 42px;
        }
    }

    @media (max-height: 670px) and (min-width: 1025px) {
        img {
            width: 32px;
            height: 32px;
        }
    }

    @include upto-tablet {
        display: grid;
        flex: 0 0 auto;
        grid-template-columns: repeat(auto-fit, minmax(82px, 1fr));
        gap: 8px 4px;
        justify-items: center;

        a {
            width: 84px;
        }
    }
}

.cartao {
    @include glass;

    flex: 0 0 auto;
    grid-area: cartao;
    position: relative;
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr) auto;
    align-items: center;
    gap: 18px;
    max-width: clamp(480px, calc(93vw - 31.6vh - 225px), 660px);
    padding: 10px;
    background: var(--cartao);

    > img {
        width: 64px;
        height: 64px;
        border-radius: 6px;
        box-shadow: 0 0 0 1px rgb(255 255 255 / 0.4), 0 4px 12px rgb(0 0 0 / 0.4);
    }

    @include upto-tablet {
        max-width: none;
        gap: 12px 14px;
        grid-template-columns: 64px minmax(0, 1fr);
    }
}

.cartao__numeros {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;

    div {
        display: flex;
        flex-direction: column-reverse;
        justify-content: flex-end;
    }

    dt {
        font-size: 0.8125rem;
        line-height: 1.3;
        color: var(--texto-2);
    }

    dd {
        font-size: 1.5rem;
        font-weight: 300;
        line-height: 1.15;
        font-variant-numeric: tabular-nums;
    }

    @include upto-mobile {
        gap: 8px;
    }
}

.cartao__conquistas {
    font-size: 0.9375rem;

    summary {
        display: grid;
        gap: 7px;
        min-width: 168px;
        padding: 10px 12px;
        border-radius: var(--radius-small);
        cursor: pointer;
        list-style: none;

        &::-webkit-details-marker {
            display: none;
        }
    }

    ul {
        display: grid;
        gap: 10px;
    }

    li {
        display: grid;
        padding-left: 28px;
        line-height: 1.4;
        color: var(--stone);
        position: relative;

        &::before {
            content: "";
            position: absolute;
            top: 3px;
            left: 0;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            border: var(--hair) solid var(--rule-strong);
        }

        &.is-ganha {
            color: var(--texto-2);

            strong {
                color: var(--ink);
            }

            &::before {
                border-color: transparent;
                background: linear-gradient(180deg, #b6f07c, #54bd2f 48%, #2c8312 52%, #5fce36);
                box-shadow: 0 0 9px rgb(111 224 74 / 0.8);
            }
        }
    }

    &[open]::details-content {
        display: block;
    }

    > ul,
    > .action {
        position: relative;
        z-index: 1;
    }

    @include desktop {
        &[open] > ul {
            position: absolute;
            right: 0;
            bottom: calc(100% + 10px);
            width: 360px;
            max-height: calc(100dvh - 190px);
            overflow: auto;
            padding: 20px;
            border: var(--hair) solid var(--rule-strong);
            border-radius: var(--radius);
            background: var(--menu);
            box-shadow: var(--glass-shadow);
        }

        &[open] > .action {
            position: absolute;
            right: 20px;
            bottom: calc(100% + 16px);
        }
    }

    @include upto-tablet {
        grid-column: 1 / -1;

        summary {
            padding: 10px 0;
        }
    }
}

.cartao__barra {
    display: block;
    height: 9px;
    overflow: hidden;
    border-radius: 9px;
    background: rgb(0 0 0 / 0.4);
    box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.6), 0 1px 0 rgb(255 255 255 / 0.2);

    i {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(180deg, #c3f58e, #5fce36 48%, #37981a 52%, #6fe04a);
        transform-origin: left;
        transition: transform 600ms var(--ease-out);
    }
}


.janelas {
    isolation: isolate;
    position: absolute;
    inset: 0 0 var(--pe);
    pointer-events: none;

    > .solta {
        pointer-events: auto;
    }

    &.is-pilha {
        z-index: 1;
        background: rgb(2 6 14 / 0.5);
        pointer-events: auto;

        > .solta {
            width: min(860px, 74vw) !important;
            height: min(560px, 66vh) !important;
            padding: 0 7px 7px;
            border-radius: 9px;
            cursor: pointer;
            backdrop-filter: none;
            background: var(--moldura-cheia);
            transform: translate3d(calc(56vw - 50%), calc(56vh - 50%), 0) perspective(1500px) rotateY(24deg)
                translate3d(calc(var(--p) * -92px), calc(var(--p) * -52px), calc(var(--p) * -190px));

            @include upto-mobile {
                transform: translate3d(calc(54vw - 50%), calc(54vh - 50%), 0) perspective(1100px) rotateY(18deg)
                    translate3d(calc(var(--p) * -22px), calc(var(--p) * -58px), calc(var(--p) * -150px));
            }
        }
    }
}

.solta {
    @include motion-ok {
        transition: transform 420ms var(--ease-out), box-shadow 200ms ease;

        &.is-arrastando {
            transition: none;
        }
    }
}

.is-pilha .solta :deep(.solta__conteudo) {
    pointer-events: none;
    overflow: hidden;
}

.abrir-enter-active {
    transition: opacity 200ms ease, scale 280ms var(--ease-out), translate 280ms var(--ease-out);
}

.abrir-leave-active {
    transition: opacity 180ms ease, scale 220ms ease, translate 220ms ease;
    pointer-events: none;
}

.abrir-enter-from,
.abrir-leave-to {
    opacity: 0;

    @include motion-ok {
        scale: 0.94;

        &.is-indo {
            scale: 0.4;
            translate: 0 50vh;
        }
    }
}

.previa {
    position: absolute;
    inset: 10px;
    border: var(--hair) solid rgb(190 225 255 / 0.6);
    border-radius: 9px;
    background: rgb(120 185 255 / 0.2);
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2);
    opacity: 0;
    transition: opacity 160ms ease;

    &.is-cheia,
    &.is-esquerda,
    &.is-direita {
        opacity: 1;
    }

    &.is-esquerda {
        right: calc(50% + 5px);
    }

    &.is-direita {
        left: calc(50% + 5px);
    }
}

.menu {
    position: absolute;
    bottom: calc(var(--pe) + 6px);
    left: 6px;
    z-index: 22;
    display: grid;
    grid-template-columns: 290px 176px;
    gap: 8px;
    padding: 8px;
    border: var(--hair) solid var(--moldura-fio);
    border-radius: 9px;
    background: var(--moldura-cheia);
    box-shadow: var(--glass-edge), 0 24px 60px rgb(0 0 0 / 0.6);
    transform-origin: 20px 100%;

    img {
        width: 34px;
        height: 34px;
    }

    a,
    button {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 46px;
        padding: 5px 10px;
        border: var(--hair) solid transparent;
        border-radius: 4px;
        line-height: 1.3;
        text-align: left;

        @media (hover: hover) {
            &:hover {
                border-color: rgb(120 190 255 / 0.5);
                background: rgb(80 160 255 / 0.16);
            }
        }
    }

    @include upto-mobile {
        right: 6px;
        grid-template-columns: minmax(0, 1fr) 132px;
        gap: 4px;

        a,
        button {
            padding-inline: 8px;
        }
    }
}

.menu__programas {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
    min-height: 372px;
    padding: 6px;
    border: var(--hair) solid var(--moldura-fio);
    border-radius: 5px;
    background: var(--menu);

    ul {
        max-height: 330px;
        overflow: auto;
    }

    input {
        width: 100%;
        min-height: 42px;
        padding: 0 12px;
        border: var(--hair) solid var(--rule-strong);
        border-radius: 4px;
        background: var(--item);
        color: var(--ink);
        font: inherit;
        font-size: 1rem;

        &::placeholder {
            color: var(--stone);
        }
    }
}

.menu__vazio {
    padding: 12px;
    color: var(--stone);
}

.menu__pessoa {
    display: flex;
    flex-direction: column;
    padding-top: 8px;

    img {
        width: 72px;
        height: 72px;
        margin: 0 auto 8px;
        border: 4px solid rgb(190 220 250 / 0.35);
        border-radius: 8px;
        box-shadow: 0 0 0 1px rgb(0 0 0 / 0.5), 0 4px 12px rgb(0 0 0 / 0.4);
    }

    strong {
        margin-bottom: 8px;
        font-weight: 600;
        text-align: center;
    }

    a,
    button {
        min-height: 42px;
        text-shadow: var(--sombra-texto);
    }

    button {
        margin-top: auto;
    }
}

.menu-enter-active {
    transition: opacity 140ms ease, transform 200ms var(--ease-out);
}

.menu-leave-active {
    transition: opacity 110ms ease;
}

.menu-enter-from,
.menu-leave-to {
    opacity: 0;
}

.menu-enter-from {
    @include motion-ok {
        transform: translateY(12px) scale(0.98);
    }
}

.tarefas {
    position: absolute;
    inset: auto 0 0;
    z-index: 24;
    display: flex;
    align-items: center;
    gap: 4px;
    height: var(--pe);
    padding: 0 0 env(safe-area-inset-bottom) 6px;
    border-top: var(--hair) solid var(--barra-fio);
    background: var(--barra);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.24), 0 -4px 18px rgb(0 0 0 / 0.3);

    :deep(.sistema button) {
        width: 38px;
        height: 38px;
    }

    @include upto-tablet {
        :deep(.sistema button) {
            width: 44px;
            height: 44px;
        }
    }
}

.tarefas__iniciar {
    position: relative;
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    margin-top: -8px;
    border-radius: 50%;

    span {
        position: relative;
        width: 44px;
        height: 44px;
        overflow: hidden;
        border-radius: 50%;
        background: radial-gradient(circle at 50% 108%, #a9ecff 0, #2f8fee 34%, transparent 62%), linear-gradient(180deg, #3b7fc6, #0c3672 50%, #041b40 51%, #0b4a96);
        box-shadow: 0 0 0 1px rgb(0 10 30 / 0.8), 0 0 0 2px rgb(150 205 255 / 0.5), 0 3px 10px rgb(0 0 0 / 0.6), inset 0 0 8px rgb(140 210 255 / 0.55);
        transition: box-shadow 220ms ease, filter 220ms ease;

        &::before {
            content: "";
            position: absolute;
            inset: 2px 7px 54%;
            border-radius: 50%;
            background: linear-gradient(180deg, rgb(255 255 255 / 0.92), rgb(255 255 255 / 0.14));
        }

        &::after {
            content: "";
            position: absolute;
            inset: 11px;
            border: 2.5px solid #fff;
            border-radius: 50%;
            mask: conic-gradient(from 6deg, #000 48deg, transparent 0 60deg, #000 0 108deg, transparent 0 120deg, #000 0 168deg, transparent 0 180deg, #000 0 228deg, transparent 0 240deg, #000 0 288deg, transparent 0 300deg, #000 0 348deg, transparent 0);
            filter: drop-shadow(0 0 3px #7fd0ff);
        }
    }

    &[aria-expanded="true"] span {
        filter: brightness(1.25);
        box-shadow: 0 0 0 1px rgb(0 10 30 / 0.8), 0 0 0 2px #bfe6ff, 0 0 22px #4aa8ff, inset 0 0 10px rgb(180 230 255 / 0.9);
    }

    @media (hover: hover) {
        &:hover span {
            filter: brightness(1.25);
            box-shadow: 0 0 0 1px rgb(0 10 30 / 0.8), 0 0 0 2px #bfe6ff, 0 0 22px #4aa8ff, inset 0 0 10px rgb(180 230 255 / 0.9);
        }
    }
}

.tarefas__pilha {
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    width: 44px;
    height: 38px;
    border-radius: 4px;

    svg {
        width: 22px;
        height: 22px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.4;
        stroke-linejoin: round;
    }
}

.tarefas__abertas {
    display: flex;
    flex: 1 1 auto;
    gap: 4px;
    min-width: 0;

    button {
        --luz-forca: 0.6;

        display: flex;
        align-items: center;
        gap: 9px;
        flex: 0 1 168px;
        min-width: 44px;
        height: 38px;
        padding-inline: 10px;
        overflow: hidden;
        border: var(--hair) solid var(--rule-strong);
        border-radius: 4px;
        background: linear-gradient(180deg, rgb(255 255 255 / 0.18), rgb(255 255 255 / 0.05) 49%, rgb(0 0 0 / 0.12) 50%, rgb(120 180 255 / 0.1));

        &.is-ativa {
            border-color: rgb(150 205 255 / 0.75);
            background: linear-gradient(180deg, rgb(190 225 255 / 0.46), rgb(120 180 245 / 0.26) 49%, rgb(50 120 215 / 0.32) 50%, rgb(110 185 255 / 0.44));
            box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2);
        }
    }

    img {
        width: 26px;
        height: 26px;
    }

    span {
        overflow: hidden;
        font-size: 0.9375rem;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    @include upto-tablet {
        button {
            flex: 0 1 46px;
            min-width: 30px;
            height: 44px;
            justify-content: center;
            padding-inline: 2px;
        }

        span {
            display: none;
        }
    }
}

.tarefas__hora {
    display: grid;
    padding-inline: 8px 12px;
    font-size: 0.8125rem;
    line-height: 1.3;
    text-align: center;
    font-variant-numeric: tabular-nums;

    @include upto-tablet {
        display: none;
    }
}

.tarefas__mesa {
    align-self: stretch;
    flex: 0 0 auto;
    width: 15px;
    border-left: var(--hair) solid var(--rule-strong);
    background: linear-gradient(180deg, rgb(255 255 255 / 0.3), rgb(255 255 255 / 0.06) 49%, rgb(0 0 0 / 0.16) 50%, rgb(140 200 255 / 0.18));

    @media (hover: hover) {
        &:hover {
            background-color: rgb(120 190 255 / 0.4);
        }
    }

    @include upto-tablet {
        display: none;
    }
}

.folha {
    max-width: 1280px;
    padding: 30px 36px 44px;

    @include upto-tablet {
        padding: 28px 32px 40px;
    }

    @include upto-mobile {
        padding: 22px 16px 32px;
    }
}

.folha--centro {
    display: grid;
    align-content: center;
    min-height: 100%;
}

.folha__sub {
    margin-top: var(--div-4);
    font-size: var(--t-h4);
    font-weight: 600;
}

.folha__nota {
    margin-top: var(--div-2);
    font-size: 0.9375rem;
    color: var(--stone);
}

.folha__registros {
    margin-block: var(--div-4);
}

.prateleira {
    --caixa: 158px;

    display: flex;
    gap: 28px;
    padding: 10px 14px 26px;
    margin-inline: -14px;

    @include upto-mobile {
        --caixa: 124px;

        gap: 16px;
        padding: 10px 16px 24px;
        margin-inline: -16px;
        overflow-x: auto;
        scrollbar-width: none;
    }
}

.lista {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: var(--div-2);

    a {
        display: grid;
        align-content: start;
        gap: 2px;
        height: 100%;
        padding: 14px 16px;
        border: var(--hair) solid var(--rule);
        border-radius: var(--radius-small);
        background: var(--item);
        line-height: 1.45;
        transition: border-color var(--t-swap) ease;

        @media (hover: hover) {
            &:hover {
                border-color: var(--rule-strong);
            }
        }
    }

    span,
    time {
        font-size: 0.9375rem;
        color: var(--stone);
    }

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
    }
}

.lista--textos {
    grid-template-columns: minmax(0, 1fr);
    margin-block: var(--div-4) var(--div-3);

    a {
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: baseline;
        gap: 4px 24px;
        padding: 18px 20px;
    }

    strong {
        font-size: 1.25rem;
        font-weight: 400;
        line-height: 1.35;
    }

    @include upto-mobile {
        a {
            grid-template-columns: minmax(0, 1fr);
            padding: 14px 16px;
        }

        strong {
            font-size: 1.125rem;
        }
    }
}

.abertura {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: grid;
    justify-items: center;
    align-content: end;
    gap: 22px;
    padding-bottom: 9vh;
    opacity: 0;
    visibility: hidden;
    transition: opacity 300ms ease, visibility 0s 300ms;

    p {
        font-size: clamp(1.75rem, 4vw, 2.75rem);
        font-weight: 300;
        text-shadow: var(--sombra-texto);
    }

    button {
        min-width: 88px;
        min-height: 44px;
        color: var(--texto-2);
        text-decoration: underline;
        text-underline-offset: 0.3em;
    }
}


.tarefas,
.area {
    @include motion-ok {
        transition: transform 560ms cubic-bezier(0.22, 0.9, 0.24, 1), opacity 420ms ease;
    }
}
</style>

<style lang="scss">
html[data-abertura] {
    .abertura {
        opacity: 1;
        visibility: visible;
        transition: none;

        p {
            animation: nomear 1100ms var(--ease-out) 650ms backwards;
        }
    }

    .mesa .tarefas {
        transform: translateY(130%);
        animation: garantia 1ms 7s forwards;
    }

    .mesa .area,
    .mesa .janelas {
        opacity: 0;
        animation: garantia 1ms 7s forwards;
    }

    .mesa .area {
        transform: translateX(-30px);
        transition: none;
    }
}

@keyframes nomear {
    from {
        opacity: 0;
        transform: translateY(14px);
        letter-spacing: 0.12em;
    }
}

@keyframes garantia {
    to {
        opacity: 1;
        transform: none;
    }
}
</style>
