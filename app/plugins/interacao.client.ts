export default defineNuxtPlugin(() => {
    const { preparar, tocar, lerPreferencia } = useSom();
    const route = useRoute();

    onNuxtReady(lerPreferencia);

    addEventListener("pointerdown", preparar, { once: true, passive: true });

    addEventListener("click", (evento) => {
        if (!(evento.target instanceof Element) || route.path.startsWith("/admin")) return;
        const alvo = evento.target.closest<HTMLElement>("a, button");
        if (!alvo || alvo.dataset.som === "nenhum") return;
        const nome = alvo.dataset.som;
        void tocar(isNomeSom(nome) ? nome : "clique");
    });

    if (!matchMedia("(hover: hover)").matches) return;

    addEventListener(
        "pointermove",
        (evento) => {
            if (!(evento.target instanceof Element)) return;
            const alvo = evento.target.closest<HTMLElement>(".action, [data-luz]");
            if (!alvo) return;
            const caixa = alvo.getBoundingClientRect();
            alvo.style.setProperty("--mx", `${evento.clientX - caixa.left}px`);
            alvo.style.setProperty("--my", `${evento.clientY - caixa.top}px`);
        },
        { passive: true },
    );
});
