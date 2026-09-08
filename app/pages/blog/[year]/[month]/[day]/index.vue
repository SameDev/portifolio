<script setup lang="ts">
import type { BlogPost } from "~/composables/useBlogPosts";

definePageMeta({ layout: "leitura" });

const route = useRoute();

const year = computed(() => route.params.year as string);
const month = computed(() => route.params.month as string);
const day = computed(() => route.params.day as string);

const dataCurta = computed(
    () => `${day.value}.${month.value}.${year.value}`,
);

const { data, pending, error } = await useFetch("/api/blog", {
    query: { year, month, day, limit: 50 },
});

const posts = computed(
    () => (data.value?.posts as unknown as BlogPost[]) || [],
);

const linkDoPost = (post: BlogPost) =>
    `/blog/${year.value}/${month.value}/${day.value}/${post.slug}`;

useSeoMeta({
    title: `Caderno de ${dataCurta.value} — Samuel Conradt do Amaral`,
    robots: "noindex, follow",
});
</script>

<template>
    <div class="plate">
        <div class="plate__frame">
            <Rail ticks>
                <span class="rail__entry rail__plate-no">Caderno</span>
                <span class="rail__entry" data-numeral>{{ dataCurta }}</span>
                <span class="rail__entry" data-numeral>
                    {{ posts.length }} pranchas
                </span>
            </Rail>

            <div class="plate__body">
                <NuxtLink class="caderno__back" to="/blog">
                    <Mark name="arrow-left" :size="13" />
                    Sumário
                </NuxtLink>

                <h1 class="caderno__data" data-numeral>{{ dataCurta }}</h1>
                <p class="caderno__sub">Pranchas compostas nesta data.</p>
                <div class="rule caderno__rule" />

                <p v-if="pending" class="caderno__estado">Lendo o caderno…</p>
                <p v-else-if="error" class="caderno__estado">
                    O caderno não pôde ser lido agora.
                </p>
                <p v-else-if="!posts.length" class="caderno__estado">
                    Nenhuma prancha foi composta nesta data.
                </p>

                <ol v-else class="caderno__lista">
                    <li v-for="post in posts" :key="post.id">
                        <NuxtLink :to="linkDoPost(post)" class="entrada">
                            <h2 class="entrada__title">{{ post.title }}</h2>
                            <p v-if="post.excerpt" class="entrada__excerpt">
                                {{ post.excerpt }}
                            </p>
                        </NuxtLink>
                    </li>
                </ol>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../../../../../styles/mixins/media" as *;
@use "../../../../../styles/mixins/marginalia" as *;

.caderno__back {
    @include marginal-type;

    display: inline-flex;
    align-items: center;
    gap: var(--div);
    min-height: 44px;
    margin-bottom: var(--div-2);

    &:hover,
    &:focus-visible {
        color: var(--ink);
    }
}

.caderno__data {
    font-family: var(--face-display);
    font-stretch: 68%;
    font-weight: 800;
    font-size: clamp(3rem, 12vw, 8rem);
    line-height: var(--lh-tight);
    letter-spacing: var(--track-monument);
    color: var(--ink);
}

.caderno__sub {
    font-family: var(--face-read);
    font-size: var(--t-lead);
    color: var(--stone);
    margin-top: var(--div);
}

.caderno__rule {
    margin-block: var(--div-3) var(--div-4);
}

.caderno__estado {
    @include marginal-type;

    padding-block: var(--div-6);
    text-transform: none;
    letter-spacing: 0.02em;
    font-size: var(--t-body);
    font-family: var(--face-read);
}

.entrada {
    display: block;
    padding-block: var(--div-4);
    border-top: var(--hair) solid var(--rule);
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
</style>
