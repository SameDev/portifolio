import type { RouterConfig } from "@nuxt/schema";
import { START_LOCATION } from "vue-router";

const semBarra = (caminho: string) => caminho.replace(/\/$/, "");

const alvo = (hash: string, behavior: ScrollBehavior) => {
    const elemento = hash ? document.getElementById(hash.slice(1)) : null;
    if (!elemento) return { left: 0, top: 0 };
    const margem = Number.parseFloat(getComputedStyle(elemento).scrollMarginTop) || 0;
    return { el: elemento, top: margem, behavior };
};

export default <RouterConfig>{
    scrollBehavior(to, from, posicaoSalva) {
        const painel = semBarra(to.path) === "";
        if (painel && semBarra(from.path) === "") return false;

        if (from === START_LOCATION) {
            return posicaoSalva ?? alvo(to.hash, "instant");
        }

        if (semBarra(to.path) === semBarra(from.path)) {
            if (to.hash) return alvo(to.hash, "smooth");
            return from.hash || to.fullPath !== from.fullPath ? { left: 0, top: 0 } : false;
        }

        const nuxtApp = useNuxtApp();
        const router = useRouter();
        return new Promise((resolve) => {
            nuxtApp.hooks.hookOnce("page:finish", () => {
                const inicio = performance.now();
                const tentar = () => {
                    // O destino pode ter mudado enquanto a página carregava.
                    const { hash } = router.currentRoute.value;
                    const pronto = !hash || document.getElementById(hash.slice(1));
                    if (!pronto && performance.now() - inicio < 1500) {
                        requestAnimationFrame(tentar);
                        return;
                    }
                    resolve(posicaoSalva ?? alvo(hash, "smooth"));
                };
                requestAnimationFrame(tentar);
            });
        });
    },
};
