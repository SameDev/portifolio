<script setup lang="ts">
import type { AdminPost } from "~/composables/useAdmin";

const props = defineProps<{ id?: string }>();

const router = useRouter();
const { authHeaders, slugify, savePost, fetchUser } = useAdmin();
const { renderMarkdown } = useMarkdownContent();

const editando = computed(() => Boolean(props.id));

const form = reactive({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    category: "",
    published: false,
});

const tagsInput = ref("");
const carregando = ref(false);
const salvando = ref(false);
const erro = ref<string | null>(null);
const slugTocado = ref(false);

watch(
    () => form.title,
    (titulo) => {
        if (!slugTocado.value && !editando.value) form.slug = slugify(titulo);
    },
);

const preview = computed(() => renderMarkdown(form.content || ""));

const palavras = computed(
    () => form.content.trim().split(/\s+/).filter(Boolean).length,
);

const carregar = async () => {
    if (!props.id) return;
    carregando.value = true;

    try {
        const response = await $fetch<{ post: AdminPost }>(
            `/api/blog/edit/${props.id}`,
            { headers: authHeaders() },
        );
        const post = response.post;
        form.title = post.title;
        form.slug = post.slug;
        form.excerpt = post.excerpt ?? "";
        form.content = post.content;
        form.coverImage = post.coverImage ?? "";
        form.category = post.category ?? "";
        form.published = post.published;
        tagsInput.value = post.tags.join(", ");
    } catch {
        erro.value = "Esta prancha não pôde ser carregada.";
    } finally {
        carregando.value = false;
    }
};

const salvar = async () => {
    salvando.value = true;
    erro.value = null;

    try {
        await savePost(
            {
                ...form,
                tags: tagsInput.value
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
            },
            props.id,
        );
        router.push("/admin/dashboard");
    } catch (err) {
        const data = (err as { data?: { message?: string } })?.data;
        erro.value = data?.message ?? "A prancha não pôde ser salva.";
    } finally {
        salvando.value = false;
    }
};

onMounted(async () => {
    const user = await fetchUser();
    if (user) carregar();
});
</script>

<template>
    <div class="editor">
        <header class="editor__bar">
            <NuxtLink class="action action--quiet" to="/admin/dashboard">
                <Mark name="arrow-left" :size="13" />
                Pranchas
            </NuxtLink>

            <div class="editor__bar-right">
                <span class="editor__contagem" data-numeral>
                    {{ palavras }} palavras
                </span>

                <label class="editor__estado">
                    <input v-model="form.published" type="checkbox" />
                    <span>{{ form.published ? "Publicada" : "Rascunho" }}</span>
                </label>

                <button
                    class="action"
                    :disabled="salvando || !form.title || !form.slug"
                    @click="salvar"
                >
                    {{ salvando ? "Salvando…" : "Salvar" }}
                </button>
            </div>
        </header>

        <p v-if="erro" class="editor__erro">{{ erro }}</p>
        <p v-if="carregando" class="editor__erro">Carregando a prancha…</p>

        <div class="editor__campos">
            <div class="campo campo--largo">
                <label for="titulo">Título</label>
                <input id="titulo" v-model="form.title" type="text" />
            </div>

            <div class="campo">
                <label for="slug">Slug</label>
                <input
                    id="slug"
                    v-model="form.slug"
                    type="text"
                    @input="slugTocado = true"
                />
            </div>

            <div class="campo">
                <label for="categoria">Categoria</label>
                <input id="categoria" v-model="form.category" type="text" />
            </div>

            <div class="campo">
                <label for="tags">Tags</label>
                <input
                    id="tags"
                    v-model="tagsInput"
                    type="text"
                    placeholder="separadas por vírgula"
                />
            </div>

            <div class="campo campo--largo">
                <label for="capa">Capa (URL)</label>
                <input id="capa" v-model="form.coverImage" type="url" />
            </div>

            <div class="campo campo--largo">
                <label for="resumo">Resumo</label>
                <input id="resumo" v-model="form.excerpt" type="text" />
            </div>
        </div>

        <div class="paineis">
            <section class="painel">
                <p class="painel__label">Composição</p>
                <textarea
                    v-model="form.content"
                    class="painel__markdown"
                    spellcheck="false"
                    placeholder="# Título&#10;&#10;Markdown e KaTeX."
                />
            </section>

            <section class="painel" data-surface="papel">
                <p class="painel__label painel__label--papel">Prova</p>
                <!-- eslint-disable-next-line vue/no-v-html -->
                <div class="painel__preview prose" v-html="preview" />
            </section>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.editor {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
}

.editor__bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div-2);
    padding: var(--div-2) var(--div-3);
    border-bottom: var(--hair) solid var(--rule);
}

.editor__bar-right {
    display: flex;
    align-items: center;
    gap: var(--div-3);
}

.editor__contagem,
.editor__estado {
    @include marginal-type;
}

.editor__estado {
    display: inline-flex;
    align-items: center;
    gap: var(--div);
    min-height: 44px;
    cursor: pointer;

    input {
        width: 14px;
        height: 14px;
        accent-color: var(--seal);
    }
}

.editor__erro {
    @include marginal-type;

    padding: var(--div-2) var(--div-3);
    color: var(--seal-text);
    text-transform: none;
    border-bottom: var(--hair) solid var(--rule);
}

.editor__campos {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--div-2) var(--div-3);
    padding: var(--div-3);
    border-bottom: var(--hair) solid var(--rule);

    @include upto-tablet {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
    }
}

.campo {
    display: flex;
    flex-direction: column;
    gap: 4px;

    label {
        @include marginal-type;
    }

    input {
        min-height: 40px;
        padding-block: var(--div);
        font-family: var(--face-mono);
        font-size: var(--t-label);
        color: var(--ink);
        border-bottom: var(--hair) solid var(--rule-strong);

        &::placeholder {
            color: var(--stone);
        }
    }
}

.campo--largo {
    grid-column: span 2;

    @include upto-mobile {
        grid-column: span 1;
    }
}

.paineis {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    flex: 1 1 auto;
    min-height: 0;

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
    }
}

.painel {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-right: var(--hair) solid var(--rule);
}

.painel:last-child {
    border-right: none;
    background: var(--ground);
    color: var(--ink);
}

.painel__label {
    @include marginal-type;

    padding: var(--div) var(--div-3);
    border-bottom: var(--hair) solid var(--rule);
}

.painel__markdown {
    flex: 1 1 auto;
    min-height: 60vh;
    padding: var(--div-3);
    font-family: var(--face-mono);
    font-size: var(--t-label);
    line-height: 1.7;
    color: var(--ink);
    resize: none;

    &::placeholder {
        color: var(--stone);
    }
}

.painel__preview {
    flex: 1 1 auto;
    min-height: 60vh;
    overflow-y: auto;
    padding: var(--div-4) var(--div-3);
    max-width: 65ch;
}

.painel__preview :deep(h2),
.painel__preview :deep(h3) {
    font-family: var(--face-display);
    font-stretch: 80%;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: var(--track-display);
    margin-top: var(--div-6);
    margin-bottom: var(--div-2);
}

.painel__preview :deep(h2) {
    font-size: var(--t-h3);
    padding-bottom: var(--div);
    border-bottom: var(--hair) solid var(--rule);
}

.painel__preview :deep(h3) {
    font-size: var(--t-h4);
}

.painel__preview :deep(p) {
    margin-bottom: var(--div-3);
}

.painel__preview :deep(pre) {
    background: var(--recess);
    border: var(--hair) solid var(--rule);
    padding: var(--div-2);
    overflow-x: auto;
    margin-bottom: var(--div-3);
}

.painel__preview :deep(code) {
    font-family: var(--face-mono);
    font-size: 0.86em;
}

.painel__preview :deep(img) {
    width: 100%;
    height: auto;
    border: var(--hair) solid var(--rule-strong);
}

.painel__preview :deep(.katex-display) {
    margin-block: var(--div-3);
    overflow-x: auto;
    overflow-y: hidden;
}
</style>
