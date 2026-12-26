const CHAVE = "conquistas";

export const useConquistas = () => {
    const ganhas = useState<IdConquista[]>("conquistas", () => []);
    const fila = useState<IdConquista[]>("conquistas-fila", () => []);

    const ler = () => {
        try {
            const salvas: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
            if (!Array.isArray(salvas)) return;
            ganhas.value = conquistas.filter(({ id }) => salvas.includes(id)).map(({ id }) => id);
        } catch {
            ganhas.value = [];
        }
    };

    const desbloquear = (id: IdConquista) => {
        if (ganhas.value.includes(id)) return;
        ganhas.value = [...ganhas.value, id];
        fila.value = [...fila.value, id];
        try {
            localStorage.setItem(CHAVE, JSON.stringify(ganhas.value));
        } catch {
            return;
        }
    };

    return { ganhas, fila, ler, desbloquear };
};
