<script setup lang="ts">
const props = defineProps<{ slug: string }>();

const { renderMarkdown } = useMarkdownContent();

interface Autor {
    id: string;
    name: string;
}

interface PostCompleto {
    id: string;
    title: string;
    slug: string;
    content: string;
    excerpt: string | null;
    coverImage: string | null;
    publishedAt: string;
    updatedAt: string;
    tags: string[];
    category?: string | null;
    author: Autor;
}

const { data, error } = await useFetch<{ success: boolean; post: PostCompleto }>(
    () => `/api/blog/posts/${props.slug}`,
);

const post = computed(() => data.value?.post ?? null);

const corpo = computed(() =>
    post.value ? renderMarkdown(post.value.content) : "",
);

const formatarData = (iso: string) =>
    new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "America/Sao_Paulo",
    });

const minutos = computed(() => {
    if (!post.value) return 0;
    const palavras = post.value.content.trim().split(/\s+/).length;
    return Math.max(1, Math.round(palavras / 220));
});

const comNome = (titulo: string) => (titulo.length > 45 ? titulo : `${titulo} | Samuel Conradt`);

useSeoMeta({
    title: () => (post.value ? comNome(post.value.title) : "Texto não encontrado | Samuel Conradt"),
    description: () => post.value?.excerpt ?? undefined,
    ogType: () => (post.value ? "article" : "website"),
    ogImage: () => post.value?.coverImage ?? `${siteUrl}/images/og-image.jpg`,
    ogImageAlt: () => post.value?.title,
    articlePublishedTime: () => post.value?.publishedAt,
    articleModifiedTime: () => post.value?.updatedAt,
});

if (post.value) {
    const { title, excerpt, coverImage, publishedAt, updatedAt, tags } = post.value;
    useSchemaOrg([
        defineArticle({
            "@type": "BlogPosting",
            headline: title,
            description: excerpt ?? undefined,
            image: coverImage ?? `${siteUrl}/images/og-image.jpg`,
            datePublished: publishedAt,
            dateModified: updatedAt,
            keywords: tags,
            inLanguage: "pt-BR",
            author: { "@id": `${siteUrl}/#identity` },
        }),
        defineBreadcrumb({
            itemListElement: [
                { name: "Início", item: "/" },
                { name: "Blog", item: "/blog" },
                { name: title, item: `/blog/${props.slug}` },
            ],
        }),
    ]);
} else {
    useSeoMeta({ robots: "noindex, follow" });
    const evento = useRequestEvent();
    if (evento) setResponseStatus(evento, error.value?.statusCode ?? 404);
}
</script>

<template>
    <div class="plate">
        <div v-if="error || !post" class="plate__frame">
            <div class="plate__body">
                <h1 class="plate-title">Texto não encontrado</h1>
                <p class="ausente">
                    Ele não existe ou saiu do ar. Os outros estão no blog.
                </p>
                <NuxtLink class="action" to="/blog">
                    <Mark name="arrow-left" :size="13" />
                    Voltar ao blog
                </NuxtLink>
            </div>
        </div>

        <article v-else class="plate__frame post">
            <div class="plate__body">
                <NuxtLink class="post__back" to="/blog">
                    <Mark name="arrow-left" :size="13" />
                    Blog
                </NuxtLink>

                <h1 class="post__title">{{ post.title }}</h1>

                <p v-if="post.excerpt" class="post__excerpt">
                    {{ post.excerpt }}
                </p>

                <p class="post__meta">
                    <time :datetime="post.publishedAt">{{ formatarData(post.publishedAt) }}</time>
                    <span>{{ minutos }} min de leitura</span>
                    <span v-if="post.category">{{ post.category }}</span>
                </p>

                <div class="rule post__rule" />

                <div v-if="post.coverImage" class="post__capa">
                    <img
                        :src="post.coverImage"
                        :alt="post.title"
                        loading="eager"
                        fetchpriority="high"
                    />
                </div>

                <!-- eslint-disable-next-line vue/no-v-html -->
                <div class="post__corpo prose" v-html="corpo" />

                <footer class="post__foot">
                    <ul v-if="post.tags?.length" class="post__tags">
                        <li v-for="tag in post.tags" :key="tag">{{ tag }}</li>
                    </ul>

                    <p class="post__assinatura">
                        {{ post.author?.name }} · atualizado em
                        {{ formatarData(post.updatedAt) }}
                    </p>
                    <NuxtLink class="action" to="/blog">
                        <Mark name="arrow-left" :size="13" />
                        Voltar ao blog
                    </NuxtLink>
                </footer>
            </div>
        </article>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.ausente {
    font-family: var(--face-read);
    font-size: var(--t-read);
    color: var(--stone);
    margin-block: var(--div-2) var(--div-4);
}

.post {
    max-width: 860px;
}

.post__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px var(--div-3);
    margin-top: var(--div-3);
    color: var(--stone);
}

.post__back {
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

.post__title {
    font-family: var(--face-display);
    font-weight: 300;
    font-size: clamp(2rem, 4.4vw, 3.25rem);
    line-height: var(--lh-heading);
    letter-spacing: var(--track-display);
    text-wrap: balance;
    max-width: 24ch;
}

.post__excerpt {
    font-family: var(--face-read);
    font-size: var(--t-lead);
    line-height: var(--lh-read);
    color: var(--stone);
    max-width: 62ch;
    margin-top: var(--div-3);
}

.post__rule {
    margin-block: var(--div-4);
}

.post__capa {
    overflow: hidden;
    border-radius: var(--radius);
    background: #12498c;
    isolation: isolate;
    border: var(--hair) solid var(--rule-strong);
    margin-bottom: var(--div-6);

    img {
        width: 100%;
        aspect-ratio: 21 / 9;
        object-fit: cover;
        filter: grayscale(1) contrast(1.1);
        mix-blend-mode: multiply;

        @include upto-mobile {
            aspect-ratio: 3 / 2;
        }
    }
}

.post__corpo {
    max-width: 65ch;
}

.post__corpo :deep(h2),
.post__corpo :deep(h3),
.post__corpo :deep(h4) {
    font-family: var(--face-display);
    font-weight: 600;
    letter-spacing: var(--track-display);
    line-height: var(--lh-heading);
    margin-top: var(--div-8);
    margin-bottom: var(--div-2);
}

.post__corpo :deep(h2) {
    font-size: var(--t-h3);
    padding-bottom: var(--div);
    border-bottom: var(--hair) solid var(--rule);
}

.post__corpo :deep(h3) {
    font-size: var(--t-h4);
}

.post__corpo :deep(h4) {
    font-size: var(--t-lead);
}

.post__corpo :deep(p) {
    margin-bottom: var(--div-3);
}

.post__corpo :deep(ul),
.post__corpo :deep(ol) {
    margin-bottom: var(--div-3);
    padding-left: var(--div-3);
}

.post__corpo :deep(li) {
    position: relative;
    margin-bottom: var(--div);
}

.post__corpo :deep(ul li)::before {
    content: "";
    position: absolute;
    left: calc(var(--div-3) * -1);
    top: 0.72em;
    width: var(--div-2);
    height: var(--hair);
    background: var(--rule-strong);
}

.post__corpo :deep(ol) {
    list-style: decimal;
}

.post__corpo :deep(blockquote) {
    margin: var(--div-4) 0;
    padding-left: var(--div-3);
    border-left: var(--hair-heavy) solid var(--rule-strong);
    font-style: italic;
    color: var(--stone);
}

.post__corpo :deep(pre) {
    background: var(--recess);
    border: var(--hair) solid var(--rule);
    padding: var(--div-3);
    margin-bottom: var(--div-4);
    overflow-x: auto;
}

.post__corpo :deep(code) {
    font-family: var(--face-mono);
    font-size: 0.86em;
}

.post__corpo :deep(:not(pre) > code) {
    background: var(--recess);
    border: var(--hair) solid var(--rule);
    padding: 1px 5px;
}

.post__corpo :deep(img) {
    width: 100%;
    height: auto;
    border: var(--hair) solid var(--rule-strong);
    margin-bottom: var(--div-3);
}

.post__corpo :deep(hr) {
    height: var(--hair);
    background: var(--rule);
    border: none;
    margin-block: var(--div-6);
}

.post__corpo :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: var(--div-4);
    font-family: var(--face-mono);
    font-size: var(--t-label);
}

.post__corpo :deep(th),
.post__corpo :deep(td) {
    text-align: left;
    padding: var(--div) var(--div-2);
    border-bottom: var(--hair) solid var(--rule);
}

.post__corpo :deep(.katex-display) {
    margin-block: var(--div-4);
    padding-block: var(--div-2);
    overflow-x: auto;
    overflow-y: hidden;
}

.post__tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--div) var(--div-2);
    flex: 1 1 100%;
    margin-bottom: var(--div-2);
    padding-bottom: var(--div-2);
    border-bottom: var(--hair) dotted var(--rule-strong);
}

.post__tags li {
    @include marginal-type;
}

.post__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--div-2);
    margin-top: var(--div-8);
    padding-top: var(--div-3);
    border-top: var(--hair) solid var(--rule);
}

.post__assinatura {
    @include marginal-type;

}
</style>
