<script setup lang="ts">
definePageMeta({ layout: "oficina" });

const router = useRouter();

const form = ref({ email: "", password: "" });
const loading = ref(false);
const error = ref<string | null>(null);

const handleLogin = async () => {
    loading.value = true;
    error.value = null;

    try {
        const response = await $fetch<{ token?: string; user?: unknown }>(
            "/api/auth/login",
            { method: "POST", body: form.value },
        );

        if (response.token) {
            localStorage.setItem("auth_token", response.token);
            localStorage.setItem("user", JSON.stringify(response.user));
            router.push("/admin/dashboard");
        }
    } catch (err) {
        const data = (err as { data?: { message?: string } })?.data;
        error.value =
            data?.message ?? "E-mail ou senha não conferem com o registro.";
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    if (localStorage.getItem("auth_token")) {
        router.push("/admin/dashboard");
    }
});

useHead({
    title: "Oficina",
    meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
    <div class="entrada">
        <form class="entrada__prancha" @submit.prevent="handleLogin">
            <h1 class="entrada__titulo">Oficina</h1>
            <div class="rule entrada__rule" />

            <div class="campo">
                <label for="email">E-mail</label>
                <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    autocomplete="username"
                    required
                />
            </div>

            <div class="campo">
                <label for="senha">Senha</label>
                <input
                    id="senha"
                    v-model="form.password"
                    type="password"
                    autocomplete="current-password"
                    required
                />
            </div>

            <p v-if="error" class="entrada__erro">{{ error }}</p>

            <button class="action entrada__acao" type="submit" :disabled="loading">
                {{ loading ? "Conferindo…" : "Entrar" }}
                <Mark name="arrow-right" :size="13" />
            </button>
        </form>
    </div>
</template>

<style scoped lang="scss">
@use "../../styles/mixins/marginalia" as *;
@use "../../styles/mixins/rule" as *;

.entrada {
    display: grid;
    place-items: center;
    min-height: 100dvh;
    padding: var(--div-3);
}

.entrada__prancha {
    @include registration-marks(12px, -6px);

    position: relative;
    width: min(420px, 100%);
    padding: var(--div-6);
    border: var(--hair) solid var(--rule-strong);
}

.entrada__titulo {
    font-family: var(--face-display);
    font-stretch: 74%;
    font-weight: 700;
    font-size: var(--t-h2);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
}

.entrada__rule {
    margin-block: var(--div-2) var(--div-4);
}

.campo {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: var(--div-3);

    label {
        @include marginal-type;
    }

    input {
        min-height: 44px;
        padding-block: var(--div);
        font-family: var(--face-mono);
        font-size: var(--t-label);
        color: var(--ink);
        border-bottom: var(--hair) solid var(--rule-strong);
        transition: border-color var(--t-swap) ease;

        &:focus {
            border-bottom-color: var(--ink);
        }
    }
}

.entrada__erro {
    @include marginal-type;

    margin-bottom: var(--div-2);
    padding: var(--div) var(--div-2);
    color: var(--seal-text);
    text-transform: none;
    letter-spacing: 0.02em;
    border: var(--hair) solid currentColor;
}

.entrada__acao {
    width: 100%;
    justify-content: center;
    margin-top: var(--div-2);

    &:disabled {
        color: var(--stone);
        border-color: var(--rule);
        cursor: not-allowed;
    }
}
</style>
