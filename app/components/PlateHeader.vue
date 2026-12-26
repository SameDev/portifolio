<script setup lang="ts">
const links = [
    { to: "/#como-funciona", label: "Como funciona" },
    { to: "/#projetos", label: "Projetos" },
    { to: "/#experiencia", label: "Experiência" },
    { to: "/blog", label: "Blog" },
    { to: "#contato", label: "Contato" },
];

const { ligado, alternar } = useSom();
const open = ref(false);
</script>

<template>
    <header class="header" @keydown.esc="open = false">
        <NuxtLink class="header__mark" to="/" @click="open = false">Samuel Conradt</NuxtLink>

        <button
            class="header__som"
            type="button"
            data-luz
            data-som="nenhum"
            :aria-pressed="ligado"
            aria-label="Som do site"
            :title="ligado ? 'Desligar som' : 'Ligar som'"
            @click="alternar"
        >
            <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 7.8h3L10.2 4v12L6 12.2H3z" />
                <path v-if="ligado" class="header__ondas" d="M12.8 7.4a3.6 3.6 0 0 1 0 5.2M15 5.2a6.8 6.8 0 0 1 0 9.6" />
                <path v-else d="M13.2 8l4 4M17.2 8l-4 4" />
            </svg>
        </button>

        <button
            class="header__toggle"
            type="button"
            :aria-expanded="open"
            aria-controls="plate-nav"
            @click="open = !open"
        >
            {{ open ? "Fechar" : "Menu" }}
            <Mark :name="open ? 'cross' : 'arrow-down'" :size="13" />
        </button>

        <nav id="plate-nav" class="header__nav" :class="{ 'is-open': open }" aria-label="Principal">
            <ul>
                <li v-for="link in links" :key="link.to">
                    <NuxtLink :to="link.to" data-luz @click="open = false">{{ link.label }}</NuxtLink>
                </li>
            </ul>
        </nav>
    </header>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.header {
    position: sticky;
    top: 0;
    z-index: var(--z-header);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div);
    min-height: 56px;
    padding-inline: max(var(--div-4), calc((100vw - 1280px) / 2 + 32px));
    border-bottom: var(--hair) solid rgb(0 0 0 / 0.8);
    background: var(--glass-title);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18), 0 1px 0 rgb(120 170 235 / 0.2);

    &::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        backdrop-filter: blur(16px) saturate(1.4);
    }

    @include upto-mobile {
        padding-inline: 20px;
    }
}

.header__mark {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: 1.0625rem;
    font-weight: 600;
}

.header__som {
    display: grid;
    place-items: center;
    order: 3;
    width: 44px;
    height: 38px;
    border: var(--hair) solid transparent;
    border-radius: var(--radius-small);

    svg {
        width: 20px;
        height: 20px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.5;
        stroke-linejoin: round;
        stroke-linecap: round;
    }

    @media (hover: hover) {
        &:hover {
            border-color: rgb(160 200 245 / 0.45);
        }
    }

    @include upto-mobile {
        order: 0;
        height: 44px;
        margin-left: auto;
    }
}

.header__toggle {
    display: none;
    align-items: center;
    gap: var(--div);
    min-height: 44px;

    @include upto-mobile {
        display: inline-flex;
    }
}

.header__nav {
    margin-left: auto;
}

.header__nav ul {
    display: flex;
    gap: 4px;
}

.header__nav a {
    display: inline-flex;
    align-items: center;
    min-height: 38px;
    padding-inline: 14px;
    border: var(--hair) solid transparent;
    border-radius: var(--radius-small);
    text-shadow: 0 1px 3px rgb(0 0 0 / 0.8);
    transition: border-color var(--t-swap) ease, background-color var(--t-swap) ease;

    @media (hover: hover) {
        &:hover {
            border-color: rgb(160 200 245 / 0.45);
            background-color: rgb(120 180 255 / 0.18);
        }
    }
}

@include upto-mobile {
    .header__nav {
        position: absolute;
        top: 100%;
        right: 0;
        left: 0;
        display: none;
        padding: var(--div) 20px var(--div-2);
        border-bottom: var(--hair) solid var(--rule-strong);
        background: #080d17;
        box-shadow: 0 24px 40px rgb(0 0 0 / 0.6);
    }

    .header__nav.is-open {
        display: block;
    }

    .header__nav ul {
        flex-direction: column;
        gap: 0;
        margin-right: 0;
    }

    .header__nav a {
        display: flex;
        min-height: 50px;
        padding-inline: 0;
        font-size: 1.125rem;
    }

    .header__nav li + li {
        border-top: var(--hair) solid var(--rule);
    }
}
</style>
