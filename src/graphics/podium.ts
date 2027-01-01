import * as T from "three";

/** One scene and perspective for the complete podium, with shared floor/light. */
export function createPodiumStage() {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-64, 64, 48, -42, 0.1, 500);
  camera.position.set(35, 58, 150);
  camera.lookAt(0, 21, 0);
  scene.add(new T.AmbientLight(0xfffaf0, 1.05));
  const key = new T.DirectionalLight(0xfff6df, 1.35);
  key.position.set(-45, 90, 90);
  scene.add(key);
  const rim = new T.DirectionalLight(0xc9d8e6, 0.45);
  rim.position.set(60, 40, -30);
  scene.add(rim);
  const owned = new Set<{ dispose: () => void }>();
  const loader = new T.TextureLoader();
  const textures = new Map<string, T.Texture>();
  const texture = (name: string) => {
    let map = textures.get(name);
    if (map) return map;
    map = loader.load(
      `${import.meta.env.BASE_URL}textures/minecraft/${name}.png`,
    );
    map.magFilter = T.NearestFilter;
    map.minFilter = T.NearestFilter;
    map.colorSpace = T.SRGBColorSpace;
    textures.set(name, map);
    owned.add(map);
    return map;
  };
  const stone = new T.MeshStandardMaterial({
    map: texture("polished_deepslate"),
    color: 0x77716b,
    roughness: 0.92,
  });
  const edge = new T.MeshStandardMaterial({
    color: 0x24211c,
    roughness: 0.8,
    metalness: 0.2,
  });
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    material: T.Material,
  ) => {
    const geometry = new T.BoxGeometry(w, h, d);
    owned.add(geometry);
    owned.add(material);
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };
  box(100, 3, 33, 0, -1.5, 0, edge);
  box(97, 1, 31, 0, 0.5, 0, stone);
  const positions = new Map<number, { x: number; y: number }>([
    [1, { x: 0, y: 14 }],
    [2, { x: -29, y: 8 }],
    [3, { x: 29, y: 5 }],
  ]);
  for (const [rank, p] of positions) {
    const metal = new T.MeshStandardMaterial({
      map: texture(
        rank === 1 ? "gold_block" : rank === 2 ? "iron_block" : "copper_block",
      ),
      roughness: 0.5,
      metalness: 0.12,
      color: rank === 1 ? 0xe4c98a : rank === 2 ? 0xbcc4cc : 0xc4916c,
    });
    box(28, p.y - 1, 26, p.x, (p.y - 1) / 2 + 1, 0, stone);
    box(28.4, 0.65, 26.4, p.x, p.y + 0.3, 0, metal);
    box(28, 0.45, 0.5, p.x, 2.4, 13.2, metal);
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = rank === 1 ? "#f0d48e" : rank === 2 ? "#ced7df" : "#daa07c";
    ctx.font = "bold 54px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(rank), 64, 35);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    owned.add(map);
    const plaque = new T.Mesh(
      new T.PlaneGeometry(9, 4.5),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    plaque.position.set(p.x, Math.max(3.2, p.y / 2), 13.3);
    scene.add(plaque);
    owned.add(plaque.geometry);
    owned.add(plaque.material);
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(150, 90),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v;void main(){float a=(1.-smoothstep(.15,.55,length((v-.5)*vec2(1.,1.4))))*.35;gl_FragColor=vec4(0.,0.,0.,a);}",
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3.1;
  scene.add(floor);
  owned.add(floor.geometry);
  owned.add(floor.material);
  return {
    scene,
    camera,
    position(rank = 1) {
      const p = positions.get(rank) || positions.get(1)!;
      return new T.Vector3(p.x, p.y + 16.65, 0);
    },
    resize(aspect: number) {
      const vertical = Math.max(62, 110 / aspect);
      camera.left = (-vertical * aspect) / 2;
      camera.right = (vertical * aspect) / 2;
      camera.top = vertical / 2;
      camera.bottom = -vertical / 2;
      camera.updateProjectionMatrix();
    },
    dispose() {
      owned.forEach((r) => r.dispose());
      scene.clear();
    },
  };
}
