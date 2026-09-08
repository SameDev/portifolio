<script setup lang="ts">
const route = useRoute();
const router = useRouter();

const searchQuery = ref((route.query.search as string) ?? "");
const open = ref(false);

const { data: tagsData } = await useFetch("/api/blog/tags");
const { data: categoriesData } = await useFetch("/api/blog/categories");

const tags = computed(
    () => (tagsData.value?.tags ?? []) as { name: string; count: number }[],
);
const categories = computed(
    () => (categoriesData.value?.categories ?? []) as string[],
);

const submitSearch = () => {
    const term = searchQuery.value.trim();
    router.push({ path: "/blog", query: term ? { search: term } : {} });
};
</script>

<template>
    <aside class="aparato">
        <button
            class="aparato__toggle"
            :aria-expanded="open"
            aria-controls="aparato-corpo"
            @click="open = !open"
        >
            <Mark :name="open ? 'cross' : 'arrow-down'" :size="13" />
            <span>Aparato</span>
        </button>

        <div id="aparato-corpo" class="aparato__body" :class="{ 'is-open': open }">
            <form class="aparato__block" @submit.prevent="submitSearch">
                <label class="aparato__label" for="aparato-busca">Buscar</label>
                <div class="aparato__field">
                    <input
                        id="aparato-busca"
                        v-model="searchQuery"
                        type="search"
                        placeholder="termo"
                    />
                    <button type="submit" aria-label="Buscar no volume">
                        <Mark name="arrow-right" :size="13" />
                    </button>
                </div>
            </form>

            <nav v-if="categories.length" class="aparato__block">
                <p class="aparato__label">Categorias</p>
                <ul class="aparato__list">
                    <li v-for="categoria in categories" :key="categoria">
                        <NuxtLink :to="{ path: '/blog', query: { category: categoria } }">
                            {{ categoria }}
                        </NuxtLink>
                    </li>
                </ul>
            </nav>

            <nav v-if="tags.length" class="aparato__block">
                <p class="aparato__label">Tags</p>
                <ul class="aparato__list aparato__list--tags">
                    <li v-for="tag in tags" :key="tag.name">
                        <NuxtLink :to="{ path: '/blog', query: { tag: tag.name } }">
                            <span>{{ tag.name }}</span>
                            <span class="aparato__count" data-numeral>
                                {{ tag.count }}
                            </span>
                        </NuxtLink>
                    </li>
                </ul>
            </nav>
        </div>
    </aside>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.aparato {
    position: sticky;
    top: var(--div-12);
    align-self: start;

    @include upto-mobile {
        position: static;
        border-block: var(--hair) solid var(--rule);
    }
}

.aparato__toggle {
    @include marginal-type;

    display: none;
    align-items: center;
    gap: var(--div);
    width: 100%;
    min-height: 44px;
    color: var(--ink);

    @include upto-mobile {
        display: inline-flex;
    }
}

.aparato__body {
    display: flex;
    flex-direction: column;
    gap: var(--div-4);

    @include upto-mobile {
        display: none;
        padding-bottom: var(--div-2);
    }

    &.is-open {
        @include upto-mobile {
            display: flex;
        }
    }
}

.aparato__label {
    @include marginal-type;

    display: block;
    padding-bottom: var(--div);
    margin-bottom: var(--div-2);
    border-bottom: var(--hair) solid var(--rule);
}

.aparato__field {
    display: flex;
    align-items: center;
    gap: var(--div);
    border-bottom: var(--hair) solid var(--rule-strong);

    input {
        flex: 1 1 auto;
        min-width: 0;
        padding-block: var(--div);
        font-family: var(--face-mono);
        font-size: var(--t-label);
        color: var(--ink);

        &::placeholder {
            color: var(--stone);
        }

        &::-webkit-search-cancel-button {
            filter: grayscale(1);
        }
    }

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        color: var(--stone);
        transition: color var(--t-swap) ease;

        &:hover,
        &:focus-visible {
            color: var(--ink);
        }
    }
}

.aparato__list a {
    @include marginal-type;

    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--div);
    min-height: 32px;
    padding-block: 4px;
    text-transform: none;
    letter-spacing: 0.02em;
    border-bottom: var(--hair) dotted transparent;
    transition: color var(--t-swap) ease, border-color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        color: var(--ink);
        border-bottom-color: var(--rule-strong);
    }
}

.aparato__count {
    color: var(--stone);
}
</style>
