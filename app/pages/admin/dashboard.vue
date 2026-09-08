<script setup lang="ts">
import type { AdminPost, AdminUser } from "~/composables/useAdmin";

definePageMeta({ middleware: "auth", layout: "oficina" });
useHead({ title: "Oficina — Samuel Conradt do Amaral" });

const {
    authHeaders,
    signOut,
    fetchUser,
    deletePost,
    formatDate,
} = useAdmin();

const user = ref<AdminUser | null>(null);
const posts = ref<AdminPost[]>([]);
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 0 });

const loading = ref(false);
const error = ref<string | null>(null);
const searchQuery = ref("");
const filterPublished = ref("");

const paraExcluir = ref<AdminPost | null>(null);
const excluindo = ref(false);
const erroExclusao = ref<string | null>(null);
const botaoSeguro = ref<HTMLButtonElement | null>(null);

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const fetchPosts = async () => {
    loading.value = true;
    error.value = null;

    try {
        const params: Record<string, unknown> = {
            page: pagination.value.page,
            limit: pagination.value.limit,
        };
        if (searchQuery.value) params.search = searchQuery.value;
        if (filterPublished.value) params.published = filterPublished.value;

        const response = await $fetch<{
            posts: AdminPost[];
            pagination: typeof pagination.value;
        }>("/api/blog", { params, headers: authHeaders() });

        posts.value = response.posts;
        pagination.value = response.pagination;
    } catch (err) {
        error.value =
            err instanceof Error
                ? err.message
                : "As pranchas não puderam ser lidas.";
        posts.value = [];
    } finally {
        loading.value = false;
    }
};

const onSearch = () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        pagination.value.page = 1;
        fetchPosts();
    }, 400);
};

const changePage = (page: number) => {
    pagination.value.page = page;
    fetchPosts();
};

const pedirExclusao = async (post: AdminPost) => {
    erroExclusao.value = null;
    paraExcluir.value = post;
    await nextTick();
    botaoSeguro.value?.focus();
};

const confirmarExclusao = async () => {
    if (!paraExcluir.value) return;
    excluindo.value = true;
    erroExclusao.value = null;

    try {
        await deletePost(paraExcluir.value.id);
        paraExcluir.value = null;
        fetchPosts();
    } catch (err) {
        erroExclusao.value =
            err instanceof Error
                ? err.message
                : "A prancha não pôde ser excluída.";
    } finally {
        excluindo.value = false;
    }
};

onMounted(async () => {
    user.value = await fetchUser();
    if (user.value) fetchPosts();
});
</script>

<template>
    <div class="oficina">
        <header class="oficina__bar">
            <p class="oficina__mark">Oficina</p>
            <div class="oficina__bar-right">
                <span v-if="user" class="oficina__user">{{ user.name }}</span>
                <NuxtLink class="action action--quiet" to="/" target="_blank">
                    Ver o site
                    <Mark name="arrow-right" :size="12" />
                </NuxtLink>
                <button class="action action--quiet" @click="signOut">
                    Sair
                </button>
            </div>
        </header>

        <div class="oficina__frame">
            <div class="oficina__head">
                <h1 class="oficina__title">Pranchas</h1>
                <NuxtLink class="action" to="/admin/post/novo">
                    Compor prancha
                </NuxtLink>
            </div>

            <div class="filtros">
                <div class="filtros__campo">
                    <label for="busca">Buscar</label>
                    <input
                        id="busca"
                        v-model="searchQuery"
                        type="search"
                        placeholder="título ou conteúdo"
                        @input="onSearch"
                    />
                </div>

                <div class="filtros__campo">
                    <label for="estado">Estado</label>
                    <select
                        id="estado"
                        v-model="filterPublished"
                        @change="fetchPosts"
                    >
                        <option value="">Todos</option>
                        <option value="true">Publicadas</option>
                        <option value="false">Rascunhos</option>
                    </select>
                </div>
            </div>

            <p v-if="loading" class="estado">Lendo as pranchas…</p>
            <p v-else-if="error" class="estado estado--erro">{{ error }}</p>
            <p v-else-if="!posts.length" class="estado">
                Nenhuma prancha corresponde a esse critério.
            </p>

            <table v-else class="tabela">
                <thead>
                    <tr>
                        <th scope="col">Título</th>
                        <th scope="col">Estado</th>
                        <th scope="col">Publicada</th>
                        <th scope="col">Tags</th>
                        <th scope="col"><span class="visually-hidden">Ações</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="post in posts" :key="post.id">
                        <td>
                            <span class="tabela__titulo">{{ post.title }}</span>
                            <span class="tabela__slug">{{ post.slug }}</span>
                        </td>
                        <td>
                            <Seal :variant="post.published ? 'hollow' : 'quiet'">
                                {{ post.published ? "Publicada" : "Rascunho" }}
                            </Seal>
                        </td>
                        <td data-numeral>{{ formatDate(post.publishedAt) }}</td>
                        <td>
                            <span class="tabela__tags">
                                {{ post.tags.slice(0, 3).join(" · ") || "—" }}
                            </span>
                        </td>
                        <td>
                            <div class="acoes">
                                <NuxtLink
                                    class="action action--quiet"
                                    :to="`/admin/post/${post.id}`"
                                >
                                    Editar
                                </NuxtLink>
                                <a
                                    class="action action--quiet"
                                    :href="`/blog/${post.slug}`"
                                    target="_blank"
                                    rel="noopener"
                                >
                                    Ver
                                </a>
                                <button
                                    class="action action--seal acoes__excluir"
                                    @click="pedirExclusao(post)"
                                >
                                    Excluir
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>

            <nav v-if="pagination.totalPages > 1" class="paginacao">
                <button
                    class="action"
                    :disabled="pagination.page <= 1"
                    @click="changePage(pagination.page - 1)"
                >
                    <Mark name="arrow-left" :size="13" />
                    Anterior
                </button>
                <span class="paginacao__pos" data-numeral>
                    Prancha {{ pagination.page }} de {{ pagination.totalPages }}
                </span>
                <button
                    class="action"
                    :disabled="pagination.page >= pagination.totalPages"
                    @click="changePage(pagination.page + 1)"
                >
                    Seguinte
                    <Mark name="arrow-right" :size="13" />
                </button>
            </nav>
        </div>

        <div
            v-if="paraExcluir"
            class="veu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="excluir-titulo"
            @keydown.esc="paraExcluir = null"
        >
            <div class="dialogo">
                <h2 id="excluir-titulo" class="dialogo__titulo">
                    Excluir prancha
                </h2>
                <p class="dialogo__texto">
                    <strong>{{ paraExcluir.title }}</strong> será apagada do
                    banco. Não há como desfazer.
                </p>
                <p v-if="erroExclusao" class="dialogo__erro">
                    {{ erroExclusao }}
                </p>
                <div class="dialogo__acoes">
                    <button
                        ref="botaoSeguro"
                        class="action"
                        @click="paraExcluir = null"
                    >
                        Manter
                    </button>
                    <button
                        class="action action--seal action--destrutivo"
                        :disabled="excluindo"
                        @click="confirmarExclusao"
                    >
                        {{ excluindo ? "Excluindo…" : "Excluir" }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../../styles/mixins/media" as *;
@use "../../styles/mixins/marginalia" as *;

.oficina__bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div-2);
    padding: var(--div-2) var(--div-3);
    border-bottom: var(--hair) solid var(--rule);
}

.oficina__mark {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-label);
    text-transform: uppercase;
    letter-spacing: 0.06em;
}

.oficina__bar-right {
    display: flex;
    align-items: center;
    gap: var(--div-3);
}

.oficina__user {
    @include marginal-type;
}

.oficina__frame {
    max-width: 1440px;
    margin-inline: auto;
    padding: var(--div-6) var(--div-3);
}

.oficina__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--div-2);
    margin-bottom: var(--div-4);
}

.oficina__title {
    font-family: var(--face-display);
    font-stretch: 74%;
    font-weight: 700;
    font-size: var(--t-h2);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
}

.filtros {
    display: flex;
    flex-wrap: wrap;
    gap: var(--div-4);
    padding-bottom: var(--div-3);
    margin-bottom: var(--div-2);
    border-bottom: var(--hair) solid var(--rule);
}

.filtros__campo {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 220px;

    label {
        @include marginal-type;
    }

    input,
    select {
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

    select option {
        background: var(--ground);
        color: var(--ink);
    }
}

.estado {
    @include marginal-type;

    padding-block: var(--div-6);
    text-transform: none;
    letter-spacing: 0.02em;
    font-size: var(--t-body);
}

.estado--erro {
    color: var(--seal-text);
}

.tabela {
    width: 100%;
    border-collapse: collapse;

    @include upto-tablet {
        display: block;
        overflow-x: auto;
        white-space: nowrap;
    }
}

.tabela th {
    @include marginal-type;

    text-align: left;
    padding: var(--div) var(--div-2);
    border-bottom: var(--hair) solid var(--rule-strong);
}

.tabela td {
    padding: var(--div-2);
    border-bottom: var(--hair) solid var(--rule);
    vertical-align: middle;
    font-family: var(--face-mono);
    font-size: var(--t-label);
}

.tabela tbody tr {
    transition: background var(--t-swap) ease;
}

.tabela tbody tr:hover {
    background: var(--recess);
}

.tabela__titulo {
    display: block;
    font-family: var(--face-display);
    font-stretch: 84%;
    font-weight: 600;
    font-size: var(--t-body);
    color: var(--ink);
    max-width: 44ch;
    white-space: normal;
}

.tabela__slug {
    @include marginal-type;

    display: block;
    margin-top: 2px;
    text-transform: none;
}

.tabela__tags {
    color: var(--stone);
}

.acoes {
    display: flex;
    align-items: center;
    gap: var(--div);
}

.acoes__excluir {
    margin-left: var(--div-4);
}

.paginacao {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div-2);
    margin-top: var(--div-4);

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

.veu {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: grid;
    place-items: center;
    padding: var(--div-3);
    background: rgb(0 0 0 / 0.72);
}

.dialogo {
    width: min(480px, 100%);
    padding: var(--div-4);
    background: var(--ground);
    border: var(--hair) solid var(--rule-strong);
}

.dialogo__titulo {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-h4);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
    margin-bottom: var(--div-2);
}

.dialogo__texto {
    font-family: var(--face-read);
    font-size: var(--t-body);
    line-height: var(--lh-body);
    color: var(--stone);

    strong {
        color: var(--ink);
    }
}

.dialogo__erro {
    @include marginal-type;

    margin-top: var(--div-2);
    color: var(--seal-text);
    text-transform: none;
}

.dialogo__acoes {
    display: flex;
    justify-content: flex-end;
    gap: var(--div-2);
    margin-top: var(--div-4);
}

.action--destrutivo {
    background: var(--seal);
    color: var(--seal-on);
    border-color: var(--seal);
}
</style>
