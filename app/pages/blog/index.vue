<script setup lang="ts">
import type { BlogPost } from "~/composables/useBlogPosts";

definePageMeta({ layout: "leitura" });

const route = useRoute();
const router = useRouter();

const page = computed(() => parseInt(route.query.page as string) || 1);
const tag = computed(() => route.query.tag as string);
const category = computed(() => route.query.category as string);
const search = computed(() => route.query.search as string);

const { data, pending, error } = await useFetch("/api/blog", {
    query: { page, tag, category, search, limit: 10 },
    watch: [page, tag, category, search],
});

const posts = computed(
    () => (data.value?.posts as unknown as BlogPost[]) || [],
);
const pagination = computed(() => data.value?.pagination);

const destaque = computed(() => (page.value === 1 ? posts.value[0] : undefined));
const sumario = computed(() =>
    page.value === 1 ? posts.value.slice(1) : posts.value,
);

const filtro = computed(() => {
    if (search.value) return `Busca: ${search.value}`;
    if (tag.value) return `Tag: ${tag.value}`;
    if (category.value) return `Categoria: ${category.value}`;
    return "";
});

const formatarData = (iso: string) =>
    new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });

const linkDoPost = (post: BlogPost) => {
    const date = new Date(post.publishedAt);
    const ano = date.getFullYear();
    const mes = String(date.getMonth() + 1).padStart(2, "0");
    const dia = String(date.getDate()).padStart(2, "0");
    return `/blog/${ano}/${mes}/${dia}/${post.slug}`;
};

const irParaPagina = (nova: number) => {
    router.push({ query: { ...route.query, page: nova } });
};

useSeoMeta({
    title: "Volume — Samuel Conradt do Amaral",
    description:
        "Textos sobre engenharia de software, inteligência artificial e arquitetura, escritos por Samuel Conradt do Amaral.",
});
</script>

<template>
    <div class="plate">
        <div class="plate__frame volume">
            <div class="plate__body">
                <header class="volume__head">
                    <h1 class="plate-title volume__title">Volume</h1>
                    <p class="volume__sub">
                        Engenharia de software, inteligência artificial e
                        arquitetura.
                    </p>
                    <div class="rule volume__rule" />
                </header>

                <p v-if="filtro" class="volume__filtro">
                    <Seal variant="hollow">{{ filtro }}</Seal>
                    <NuxtLink class="action action--quiet" to="/blog">
                        Limpar
                        <Mark name="cross" :size="12" />
                    </NuxtLink>
                </p>

                <p v-if="pending" class="volume__estado">Compondo o volume…</p>

                <p v-else-if="error" class="volume__estado">
                    O volume não pôde ser lido agora. Recarregue a página; se
                    persistir, o serviço de posts está fora do ar.
                </p>

                <p v-else-if="!posts.length" class="volume__estado">
                    Nenhuma prancha corresponde a esse critério.
                </p>

                <template v-else>
                    <article v-if="destaque" class="destaque">
                        <NuxtLink :to="linkDoPost(destaque)" class="destaque__link">
                            <div v-if="destaque.coverImage" class="destaque__capa">
                                <img
                                    :src="destaque.coverImage"
                                    :alt="destaque.title"
                                    loading="eager"
                                    fetchpriority="high"
                                />
                            </div>

                            <div class="destaque__meta">
                                <time :datetime="destaque.publishedAt">
                                    {{ formatarData(destaque.publishedAt) }}
                                </time>
                                <Seal v-if="destaque.category" variant="quiet">
                                    {{ destaque.category }}
                                </Seal>
                            </div>

                            <h2 class="destaque__title">{{ destaque.title }}</h2>

                            <p v-if="destaque.excerpt" class="destaque__excerpt">
                                {{ destaque.excerpt }}
                            </p>
                        </NuxtLink>
                    </article>

                    <ol class="sumario">
                        <li v-for="post in sumario" :key="post.id">
                            <NuxtLink :to="linkDoPost(post)" class="entrada">
                                <time
                                    class="entrada__data"
                                    :datetime="post.publishedAt"
                                >
                                    {{ formatarData(post.publishedAt) }}
                                </time>

                                <div class="entrada__corpo">
                                    <h2 class="entrada__title">{{ post.title }}</h2>
                                    <p v-if="post.excerpt" class="entrada__excerpt">
                                        {{ post.excerpt }}
                                    </p>
                                    <p v-if="post.tags?.length" class="entrada__tags">
                                        <span
                                            v-for="t in post.tags.slice(0, 3)"
                                            :key="t"
                                        >{{ t }}</span>
                                    </p>
                                </div>

                                <Seal
                                    v-if="post.category"
                                    variant="quiet"
                                    class="entrada__cat"
                                >
                                    {{ post.category }}
                                </Seal>
                            </NuxtLink>
                        </li>
                    </ol>

                    <nav
                        v-if="pagination && pagination.totalPages > 1"
                        class="paginacao"
                    >
                        <button
                            class="action"
                            :disabled="page <= 1"
                            @click="irParaPagina(page - 1)"
                        >
                            <Mark name="arrow-left" :size="13" />
                            Anterior
                        </button>

                        <span class="paginacao__pos" data-numeral>
                            Prancha {{ pagination.page }} de
                            {{ pagination.totalPages }}
                        </span>

                        <button
                            class="action"
                            :disabled="page >= pagination.totalPages"
                            @click="irParaPagina(page + 1)"
                        >
                            Seguinte
                            <Mark name="arrow-right" :size="13" />
                        </button>
                    </nav>
                </template>
            </div>

            <Aparato />
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../../styles/mixins/media" as *;
@use "../../styles/mixins/marginalia" as *;

.volume {
    grid-template-columns: minmax(0, 1fr) 240px;

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
    }
}

.volume__head {
    margin-bottom: var(--div-6);
}

.volume__title {
    font-size: clamp(2.5rem, 7vw, 5rem);
    font-stretch: 70%;
}

.volume__sub {
    font-family: var(--face-read);
    font-size: var(--t-lead);
    color: var(--stone);
    margin-top: var(--div);
}

.volume__rule {
    margin-top: var(--div-3);
}

.volume__filtro {
    display: flex;
    align-items: center;
    gap: var(--div-2);
    margin-bottom: var(--div-4);
}

.volume__estado {
    @include marginal-type;

    padding-block: var(--div-6);
    text-transform: none;
    letter-spacing: 0.02em;
    font-size: var(--t-body);
    font-family: var(--face-read);
}

.destaque {
    border-top: var(--hair-heavy) solid var(--ink);
    padding-top: var(--div-3);
    margin-bottom: var(--div-6);
}

.destaque__capa {
    margin-bottom: var(--div-3);
    border: var(--hair) solid var(--rule-strong);

    img {
        width: 100%;
        aspect-ratio: 21 / 9;
        object-fit: cover;
        filter: grayscale(1) contrast(1.3) brightness(0.96);
    }

    @include upto-mobile {
        img {
            aspect-ratio: 3 / 2;
        }
    }
}

.destaque__meta {
    @include marginal-type;

    display: flex;
    align-items: center;
    gap: var(--div-2);
    margin-bottom: var(--div-2);
}

.destaque__title {
    font-family: var(--face-display);
    font-stretch: 74%;
    font-weight: 700;
    font-size: clamp(1.9rem, 4vw, 3.2rem);
    line-height: var(--lh-heading);
    letter-spacing: var(--track-display);
    text-transform: uppercase;
    color: var(--ink);
}

.destaque__excerpt {
    font-family: var(--face-read);
    font-size: var(--t-read);
    line-height: var(--lh-read);
    color: var(--stone);
    max-width: 68ch;
    margin-top: var(--div-2);
}

.destaque__link:hover .destaque__title,
.destaque__link:focus-visible .destaque__title {
    color: var(--seal-text);
}

.entrada {
    display: grid;
    grid-template-columns: 12ch minmax(0, 1fr) auto;
    align-items: start;
    gap: var(--div-3);
    padding-block: var(--div-4);
    border-top: var(--hair) solid var(--rule);

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--div);
    }
}

.entrada__data {
    @include marginal-type;

    padding-top: 6px;
}

.entrada__title {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-h4);
    line-height: var(--lh-heading);
    letter-spacing: var(--track-display);
    text-transform: uppercase;
    color: var(--ink);
    transition: color var(--t-swap) ease;
}

.entrada:hover .entrada__title,
.entrada:focus-visible .entrada__title {
    color: var(--seal-text);
}

.entrada__excerpt {
    font-family: var(--face-read);
    font-size: var(--t-body);
    line-height: var(--lh-body);
    color: var(--stone);
    max-width: 66ch;
    margin-top: var(--div);
}

.entrada__tags {
    @include marginal-type;

    display: flex;
    flex-wrap: wrap;
    gap: var(--div-2);
    margin-top: var(--div-2);
}

.entrada__cat {
    align-self: start;

    @include upto-mobile {
        justify-self: start;
        margin-top: var(--div);
    }
}

.paginacao {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div-2);
    margin-top: var(--div-6);
    padding-top: var(--div-3);
    border-top: var(--hair) solid var(--rule);

    button:disabled {
        color: var(--stone);
        border-color: var(--rule);
        cursor: not-allowed;

        &:hover {
            background: transparent;
            color: var(--stone);
        }
    }
}

.paginacao__pos {
    @include marginal-type;
}
</style>
