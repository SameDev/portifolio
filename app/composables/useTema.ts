export type Tema = "escuro" | "claro";

const CHAVE = "tema";

export const useTema = () => {
    const tema = useState<Tema>("tema", () => "escuro");

    const aplicar = (valor: Tema) => {
        tema.value = valor;
        document.documentElement.dataset.tema = valor;
    };

    const lerTema = () => {
        tema.value = document.documentElement.dataset.tema === "claro" ? "claro" : "escuro";
    };

    const alternarTema = () => {
        aplicar(tema.value === "claro" ? "escuro" : "claro");
        try {
            localStorage.setItem(CHAVE, tema.value);
        } catch {
            return;
        }
    };

    return { tema, lerTema, alternarTema };
};
