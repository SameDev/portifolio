const CHAVE = "recordes";

export interface Recordes {
    basquete: number;
    porteiro: number;
    campoMinado: number;
}

export const useRecordes = () => {
    const recordes = useState<Recordes>("recordes", () => ({ basquete: 0, porteiro: 0, campoMinado: 0 }));

    const ler = () => {
        try {
            const salvos: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
            if (typeof salvos !== "object" || salvos === null) return;
            const valor = (nome: string) => {
                const achado: unknown = Reflect.get(salvos, nome);
                return typeof achado === "number" && Number.isFinite(achado) ? achado : 0;
            };
            recordes.value = {
                basquete: valor("basquete"),
                porteiro: valor("porteiro"),
                campoMinado: valor("campoMinado"),
            };
        } catch {
            return;
        }
    };

    const registrar = (jogo: keyof Recordes, valor: number) => {
        const atual = recordes.value[jogo];
        const melhor = jogo === "campoMinado" ? !atual || valor < atual : valor > atual;
        if (!melhor) return false;
        recordes.value = { ...recordes.value, [jogo]: valor };
        try {
            localStorage.setItem(CHAVE, JSON.stringify(recordes.value));
        } catch {
            return true;
        }
        return true;
    };

    return { recordes, ler, registrar };
};
