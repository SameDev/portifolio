<script setup lang="ts">
const links = [
    { to: "/", label: "Início" },
    { to: "/#o-que-eu-fiz", label: "O que eu fiz" },
    { to: "/#experiencia", label: "Experiência" },
    { to: "/blog", label: "Blog" },
];

const open = ref(false);
const route = useRoute();

watch(
    () => route.fullPath,
    () => {
        open.value = false;
    },
);
</script>

<template>
    <header class="header">
        <p class="header__mark">
            <NuxtLink to="/">Samuel Conradt</NuxtLink>
        </p>

        <button
            class="header__toggle"
            :aria-expanded="open"
            aria-controls="plate-nav"
            @click="open = !open"
        >
            <Mark :name="open ? 'cross' : 'arrow-down'" :size="13" />
            <span>{{ open ? "Fechar" : "Índice" }}</span>
        </button>

        <nav id="plate-nav" class="header__nav" :class="{ 'is-open': open }">
            <ul>
                <li v-for="link in links" :key="link.to">
                    <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
                </li>
            </ul>
        </nav>
    </header>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.header {
    position: sticky;
    top: 0;
    z-index: var(--z-header);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div-3);
    padding: var(--div-2) var(--div-3);
    background: var(--ground);
    border-bottom: var(--hair) solid var(--rule);
}

.header__mark {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-label);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink);
}

.header__toggle {
    @include marginal-type;

    display: none;
    align-items: center;
    gap: var(--div);
    min-height: 44px;
    padding-inline: var(--div);
    color: var(--ink);

    @include upto-mobile {
        display: inline-flex;
    }
}

.header__nav ul {
    display: flex;
    gap: var(--div-3);
}

.header__nav a {
    @include marginal-type;

    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--stone);
    border-bottom: var(--hair-heavy) solid transparent;
    transition: color var(--t-swap) ease, border-color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        color: var(--ink);
        border-bottom-color: var(--seal-text);
    }
}

.header__nav .router-link-active {
    color: var(--ink);
    border-bottom-color: var(--seal-text);
}

@include upto-mobile {
    .header__nav {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        display: none;
        padding: var(--div-2) var(--div-3);
        background: var(--ground);
        border-bottom: var(--hair) solid var(--rule);
    }

    .header__nav.is-open {
        display: block;
    }

    .header__nav ul {
        flex-direction: column;
        gap: 0;
    }

    .header__nav li + li {
        border-top: var(--hair) solid var(--rule);
    }
}
</style>
