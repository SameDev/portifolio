import {
    BoxGeometry,
    CylinderGeometry,
    AmbientLight,
    Bone,
    Color,
    DirectionalLight,
    Float32BufferAttribute,
    Group,
    HemisphereLight,
    IcosahedronGeometry,
    Mesh,
    MeshStandardMaterial,
    PerspectiveCamera,
    Scene,
    SRGBColorSpace,
    SphereGeometry,
    TextureLoader,
    TorusGeometry,
    Vector3,
    WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const CAMERA = { altura: 0.8, distancia: 4.2 };
const VISTA = { base: -0.35, total: 2.7 };
const PONTOS_DA_MIRA = 7;

const criarBola = () => {
    const geometria = new IcosahedronGeometry(RAIO_DA_BOLA, 30);
    const pontos = geometria.getAttribute("position");
    const ponto = new Vector3();
    const couro = new Color(0xf0701a);
    const costura = new Color(0x1a0d06);
    const cores = Array.from({ length: pontos.count }, (_, i) => {
        ponto.fromBufferAttribute(pontos, i).normalize();
        const naCostura = [Math.abs(ponto.x), Math.abs(ponto.y), Math.abs(Math.abs(ponto.x) - 0.68)].some((d) => d < 0.042);
        return (naCostura ? costura : couro).toArray();
    }).flat();
    geometria.setAttribute("color", new Float32BufferAttribute(cores, 3));
    return new Mesh(geometria, new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
};

const criarCesta = () => {
    const cesta = new Group();
    const laranja = new MeshStandardMaterial({ color: 0xff5a1f, emissive: 0xff3d00, emissiveIntensity: 0.35, roughness: 0.3 });
    const metal = new MeshStandardMaterial({ color: 0xd5e4f5, roughness: 0.25 });
    const vidro = new MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.34, roughness: 0.1, depthWrite: false });
    const fios = new MeshStandardMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.8 });

    const aro = new Mesh(new TorusGeometry(RAIO_DO_ARO, 0.017, 12, 48), laranja);
    aro.rotation.x = Math.PI / 2;
    const rede = new Mesh(new CylinderGeometry(RAIO_DO_ARO, 0.14, 0.32, 14, 4, true), fios);
    rede.position.y = -0.16;
    rede.name = "rede";

    const altura = TABELA.topo - TABELA.base;
    const meio = TABELA.base + altura / 2;
    const tabela = new Mesh(new BoxGeometry(0.03, altura, 0.96), vidro);
    tabela.position.set(TABELA.distancia, meio, 0);
    const bordas = [-1, 1].flatMap((lado) => {
        const deitada = new Mesh(new BoxGeometry(0.04, 0.025, 0.98), metal);
        deitada.position.set(TABELA.distancia, meio + (lado * altura) / 2, 0);
        const empe = new Mesh(new BoxGeometry(0.04, altura, 0.025), metal);
        empe.position.set(TABELA.distancia, meio, lado * 0.48);
        const alvoDeitado = new Mesh(new BoxGeometry(0.034, 0.018, 0.34), laranja);
        alvoDeitado.position.set(TABELA.distancia - 0.01, meio + lado * 0.12 - 0.06, 0);
        const alvoEmPe = new Mesh(new BoxGeometry(0.034, 0.24, 0.018), laranja);
        alvoEmPe.position.set(TABELA.distancia - 0.01, meio - 0.06, lado * 0.17);
        return [deitada, empe, alvoDeitado, alvoEmPe];
    });
    const poste = new Mesh(new CylinderGeometry(0.032, 0.032, 4, 16, 90), metal);
    poste.position.set(TABELA.distancia + 0.06, meio - 2, 0);
    cesta.add(aro, rede, tabela, poste, ...bordas);
    cesta.rotation.y = 0.62;
    return { cesta, rede };
};

export interface Quadra {
    pessoa: number;
    aro: Ponto;
    bola: Ponto | null;
    mira: Ponto[];
    rede: number;
}

export interface QuadroDoAvatar {
    pose: Pose;
    olhar: { x: number; y: number };
    piscada: boolean;
    tempo: number;
    cabeca: number;
    quadra: Quadra | null;
}

export const criarAvatar = async (tela: HTMLCanvasElement) => {
    const renderer = new WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0);

    const [modelo, piscando] = await Promise.all([
        new GLTFLoader().loadAsync("/modelos/samuel.glb"),
        new TextureLoader().loadAsync("/modelos/samuel-piscando.webp"),
    ]).catch((erro: unknown) => {
        renderer.dispose();
        throw erro;
    });
    piscando.flipY = false;
    piscando.colorSpace = SRGBColorSpace;

    const cena = new Scene();
    const corpo = new Group();
    const bola = criarBola();
    const { cesta, rede } = criarCesta();
    const mira = Array.from({ length: PONTOS_DA_MIRA }, (_, i) => {
        const brilho = new MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 });
        return new Mesh(new SphereGeometry(0.034 - i * 0.003, 12, 8), brilho);
    });
    const jogo = new Group();
    jogo.visible = false;
    jogo.add(bola, cesta, ...mira);
    corpo.add(modelo.scene, jogo);
    cena.add(corpo);

    const ceu = new HemisphereLight();
    const ambiente = new AmbientLight(0xffffff);
    const frente = new DirectionalLight();
    const contra = new DirectionalLight();
    frente.position.set(-1.6, 2.4, 3.2);
    contra.position.set(1.8, 1.6, -2.4);
    cena.add(ceu, ambiente, frente, contra);

    const uniformes = { uEspelho: { value: 0 }, uTempo: { value: 0 }, uBorda: { value: new Color() } };
    const ossos = new Map<string, { osso: Bone; x: number; y: number }>();
    const rostos: MeshStandardMaterial[] = [];

    corpo.traverse((item) => {
        if (item instanceof Bone) {
            item.rotation.order = "ZYX";
            ossos.set(item.name, { osso: item, x: item.position.x, y: item.position.y });
        }
        if (!(item instanceof Mesh) || !(item.material instanceof MeshStandardMaterial)) return;
        const material = item.material;
        item.frustumCulled = false;
        if (material.name) material.roughness = material.name.startsWith("hair") ? 0.38 : 0.72;
        if (material.name.startsWith("face") && !rostos.includes(material)) rostos.push(material);
        material.onBeforeCompile = (shader) => {
            Object.assign(shader.uniforms, uniformes);
            shader.vertexShader = shader.vertexShader
                .replace("#include <common>", "#include <common>\nvarying float vAltura;\nuniform float uEspelho, uTempo;")
                .replace(
                    "#include <project_vertex>",
                    `#include <project_vertex>
                    vAltura = (modelMatrix * vec4(transformed, 1.0)).y;
                    gl_Position.x += uEspelho * gl_Position.w * 0.035 * vAltura * sin(vAltura * 46.0 + uTempo * 3.2);`,
                );
            shader.fragmentShader = shader.fragmentShader
                .replace(
                    "#include <common>",
                    "#include <common>\nvarying float vAltura;\nuniform float uEspelho;\nuniform vec3 uBorda;",
                )
                .replace(
                    "#include <opaque_fragment>",
                    `outgoingLight += uBorda * pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0);
                    #include <opaque_fragment>`,
                )
                .replace(
                    "#include <dithering_fragment>",
                    `#include <dithering_fragment>
                    gl_FragColor *= mix(step(-0.02, vAltura), 0.5 * smoothstep(-0.42, 0.0, vAltura) * step(vAltura, 0.02), uEspelho);`,
                );
        };
    });
    const abertos = rostos.map(({ map }) => map);

    const camera = new PerspectiveCamera();
    camera.position.set(0, CAMERA.altura, CAMERA.distancia);

    const vista = { base: VISTA.base, total: VISTA.total, meia: 1 };
    let emQuadra = false;

    const ajustar = () => {
        const { clientWidth: largura, clientHeight: altura } = tela;
        if (!largura || !altura) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, emQuadra ? 1.25 : 1.5));
        renderer.setSize(largura, altura, false);
        vista.total = emQuadra ? Math.max(3.3, (2.9 * altura) / largura) : VISTA.total;
        vista.base = VISTA.base - (emQuadra ? (vista.total - 3.3) * 0.45 : 0);
        vista.meia = (vista.total * largura) / altura / 2;
        const perto = 0.5;
        const k = perto / CAMERA.distancia;
        camera.projectionMatrix.makePerspective(
            -vista.meia * k,
            vista.meia * k,
            (vista.base + vista.total - CAMERA.altura) * k,
            (vista.base - CAMERA.altura) * k,
            perto,
            12,
        );
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    };

    const entrarNaQuadra = (entrou: boolean) => {
        emQuadra = entrou;
        ajustar();
        return vista;
    };

    const naAgua = (x: number) => ({
        x: tela.clientWidth * (0.5 + x / vista.meia / 2),
        y: tela.clientHeight * (1 + vista.base / vista.total),
    });

    const esquerda = new Vector3();
    const direita = new Vector3();
    const maos = () => {
        ossos.get("LeftHand")?.osso.getWorldPosition(esquerda);
        ossos.get("RightHand")?.osso.getWorldPosition(direita);
        return esquerda.add(direita).multiplyScalar(0.5);
    };

    const iluminar = (claro: boolean) => {
        ceu.color.set(claro ? 0xffffff : 0xffeedd);
        ceu.groundColor.set(claro ? 0x8fc6a0 : 0x1c3f86);
        ceu.intensity = claro ? 1.7 : 1.5;
        ambiente.intensity = claro ? 0.7 : 0.55;
        frente.color.set(claro ? 0xfff0dc : 0xffe9d2);
        frente.intensity = claro ? 1.9 : 2.1;
        contra.color.set(claro ? 0xffffff : 0x5fb4ff);
        contra.intensity = claro ? 1.4 : 3.6;
        uniformes.uBorda.value.set(claro ? 0x9fc4d8 : 0x4f9dff).multiplyScalar(claro ? 0.45 : 0.75);
    };

    const girar = (nome: string, x: number, y: number, z: number) => ossos.get(nome)?.osso.rotation.set(x, y, z);

    const pintar = ({ pose, olhar, piscada, tempo, cabeca, quadra }: QuadroDoAvatar) => {
        Object.entries(pose.ossos).forEach(([nome, [x, y, z]]) => girar(nome, x, y, z));
        const [hx, hy, hz] = pose.ossos.Head ?? [0, 0, 0];
        girar("Neck", olhar.y * 0.35, olhar.x * 0.35, 0);
        girar("Head", hx + olhar.y * 0.65, hy + olhar.x * 0.65, hz);
        ossos.get("Head")?.osso.scale.setScalar(0.9 * cabeca);
        jogo.visible = quadra !== null;
        modelo.scene.position.set(quadra?.pessoa ?? 0, Math.max(0, pose.altura) * (vista.total / VISTA.total - 1), 0);
        modelo.scene.rotation.y = quadra ? 1.02 : 0;
        const quadril = ossos.get("Hips");
        if (quadril) {
            quadril.osso.position.x = quadril.x + pose.lado;
            quadril.osso.position.y = quadril.y + pose.altura;
        }
        rostos.forEach((rosto, i) => (rosto.map = piscada ? piscando : (abertos[i] ?? null)));
        uniformes.uTempo.value = tempo;
        if (quadra) {
            corpo.scale.y = 1;
            corpo.updateMatrixWorld(true);
            const mao = maos();
            if (quadra.bola) {
                bola.position.set(quadra.bola.x, quadra.bola.y, bola.position.z * 0.94);
                bola.rotation.z -= 0.09;
            } else {
                bola.position.set(mao.x + 0.05, mao.y + 0.1, mao.z);
                bola.rotation.set(0.4, 0.5, 0);
            }
            cesta.position.set(quadra.aro.x, quadra.aro.y, 0);
            rede.scale.set(1 - quadra.rede * 0.18, 1 + quadra.rede * 0.35, 1 - quadra.rede * 0.18);
            mira.forEach((ponto, i) => {
                const onde = quadra.mira[i];
                ponto.visible = onde !== undefined;
                if (onde) ponto.position.set(onde.x, onde.y, bola.position.z * (1 - i / PONTOS_DA_MIRA));
            });
        }

        renderer.clear();
        [1, 0].forEach((espelho) => {
            uniformes.uEspelho.value = espelho;
            corpo.scale.y = espelho ? -1 : 1;
            renderer.clearDepth();
            renderer.render(cena, camera);
        });
    };

    const desmontar = () => {
        cena.traverse((item) => {
            if (!(item instanceof Mesh)) return;
            item.geometry.dispose();
            if (!(item.material instanceof MeshStandardMaterial)) return;
            item.material.map?.dispose();
            item.material.dispose();
        });
        piscando.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
    };

    ajustar();
    return { ajustar, iluminar, pintar, desmontar, entrarNaQuadra, naAgua, bolaNaMao: (): Ponto => ({ x: bola.position.x, y: bola.position.y }) };
};
