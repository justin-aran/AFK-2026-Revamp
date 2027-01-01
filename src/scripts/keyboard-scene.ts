// The opening scene: a glowing keyboard that comes apart as you scroll, leaving A, F and K.
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Quaternion,
  Raycaster,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// A 60% keyboard, 15 units wide. "label:width", one unit when no width is given.
const ROWS = [
  "` 1 2 3 4 5 6 7 8 9 0 - = back:2",
  "tab:1.5 Q W E R T Y U I O P [ ] \\:1.5",
  "caps:1.75 A S D F G H J K L ; ' enter:2.25",
  "shift:2.25 Z X C V B N M , . / shift:2.75",
  "ctrl:1.25 win:1.25 alt:1.25 space:6.25 alt:1.25 fn:1.25 menu:1.25 ctrl:1.25",
];
const HEROES: Record<string, { color: string; slot: number }> = {
  A: { color: "#e8590c", slot: -1 },
  F: { color: "#0f52d6", slot: 0 },
  K: { color: "#0b8a3c", slot: 1 },
};
const KEY_HEIGHT = 0.62;

interface Key {
  label: string;
  mesh: Mesh;
  home: Vector3;
  /** Where the key flies to when the keyboard comes apart. */
  away: Vector3;
  spin: Vector3;
  delay: number;
  press: number;
  pressTarget: number;
  slot?: number;
}

export interface KeyboardScene {
  /** 0 is the resting keyboard, 1 is sunrise with only A, F and K left. */
  setProgress(value: number): void;
  setActive(active: boolean): void;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const span = (value: number, from: number, to: number) => MathUtils.clamp((value - from) / (to - from), 0, 1);

/** All key labels share one texture, so they cost one material. */
function drawLabels(labels: string[]) {
  const columns = 8;
  const cell = 128;
  const canvas = document.createElement("canvas");
  canvas.width = columns * cell;
  canvas.height = Math.ceil(labels.length / columns) * cell;
  const ink = canvas.getContext("2d")!;
  ink.fillStyle = "#fff";
  labels.forEach((label, i) => {
    const hero = label in HEROES;
    ink.font = hero ? `92px "Magic Retro"` : `700 ${label.length > 1 ? 34 : 54}px Gilroy, sans-serif`;
    // Center on the drawn shape: Magic Retro's swashes make its own metrics misleading.
    const box = ink.measureText(label);
    const x = ((i % columns) + 0.5) * cell + (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2;
    const y = (Math.floor(i / columns) + 0.5) * cell + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    ink.fillText(label, x, y);
  });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const rows = canvas.height / cell;
  const plane = (index: number, size: number) => {
    const geometry = new PlaneGeometry(size, size);
    const u = (index % columns) / columns;
    const v = 1 - (Math.floor(index / columns) + 1) / rows;
    geometry.setAttribute(
      "uv",
      new BufferAttribute(new Float32Array([u, v + 1 / rows, u + 1 / columns, v + 1 / rows, u, v, u + 1 / columns, v]), 2),
    );
    return geometry.rotateX(-Math.PI / 2);
  };
  return { texture, plane };
}

/** The light that leaks between the keys. */
function drawGlow() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 4;
  const ink = canvas.getContext("2d")!;
  const gradient = ink.createLinearGradient(0, 0, 512, 0);
  ["#ff2d6f", "#ff6a00", "#ffd000", "#ff6a00", "#ff2d6f"].forEach((color, i) => gradient.addColorStop(i / 4, color));
  ink.fillStyle = gradient;
  ink.fillRect(0, 0, 512, 4);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  return texture;
}

export async function createKeyboardScene(host: HTMLElement, headline: HTMLElement): Promise<KeyboardScene> {
  await Promise.all([document.fonts.load('80px "Magic Retro"', "AFK"), document.fonts.load("700 40px Gilroy")]);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  const environment = new PMREMGenerator(renderer);
  scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  environment.dispose();

  scene.add(new AmbientLight("#ff9a6b", 0.5));
  const moon = new DirectionalLight("#ffd9b0", 2.2);
  moon.position.set(-6, 9, 3);
  const rim = new DirectionalLight("#ff3d7a", 2.6);
  rim.position.set(8, 3, -8);
  scene.add(moon, rim);

  const board = new Group();
  scene.add(board);

  const glowTexture = drawGlow();
  const glow = new MeshBasicMaterial({ map: glowTexture, transparent: true });
  const plate = new Mesh(new RoundedBoxGeometry(15.35, 0.3, 5.35, 3, 0.14), glow);
  plate.position.y = -0.36;
  const caseMaterial = new MeshStandardMaterial({ color: "#3a0b18", roughness: 0.45, metalness: 0.35, transparent: true });
  const casing = new Mesh(new RoundedBoxGeometry(15.9, 0.55, 5.9, 4, 0.25), caseMaterial);
  casing.position.y = -0.62;
  board.add(casing, plate);

  const parsed = ROWS.map((row) => row.split(" ").map((entry) => {
    const split = entry.lastIndexOf(":");
    return split > 0 ? { label: entry.slice(0, split), width: Number(entry.slice(split + 1)) } : { label: entry, width: 1 };
  }));
  const labels = parsed.flat().map((key) => (key.label === "space" ? "" : key.label));
  const { texture, plane } = drawLabels(labels);
  const labelMaterial = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, color: "#ffc48a" });
  const heroLabelMaterial = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const plain = new MeshStandardMaterial({ color: "#5a1226", roughness: 0.38, metalness: 0.15 });
  const accent = new MeshStandardMaterial({ color: "#8c1c36", roughness: 0.38, metalness: 0.15 });

  const shapes = new Map<number, BufferGeometry>();
  const shape = (width: number) => {
    let geometry = shapes.get(width);
    if (!geometry) {
      geometry = new RoundedBoxGeometry(width - 0.09, KEY_HEIGHT, 0.91, 4, 0.12);
      // Real keycaps are narrower at the top.
      const position = geometry.getAttribute("position");
      for (let i = 0; i < position.count; i++) {
        const lift = position.getY(i) / KEY_HEIGHT + 0.5;
        position.setX(i, position.getX(i) - Math.sign(position.getX(i)) * lift * 0.08);
        position.setZ(i, position.getZ(i) * (1 - lift * 0.14));
      }
      geometry.computeVertexNormals();
      shapes.set(width, geometry);
    }
    return geometry;
  };

  const keys: Key[] = [];
  let index = 0;
  parsed.forEach((row, z) => {
    let x = -7.5;
    for (const { label, width } of row) {
      const hero = HEROES[label];
      const material = hero
        ? new MeshStandardMaterial({ color: hero.color, roughness: 0.42, metalness: 0, emissive: hero.color, emissiveIntensity: 0.3 })
        : width > 1 && label !== "space" ? accent : plain;
      const mesh = new Mesh(shape(width), material);
      const home = new Vector3(x + width / 2, 0, z - 2);
      const cap = new Mesh(plane(index, hero ? 0.8 : 0.6), hero ? heroLabelMaterial : labelMaterial);
      cap.position.y = KEY_HEIGHT / 2 + 0.006;
      mesh.add(cap);
      mesh.position.copy(home);
      board.add(mesh);
      const angle = Math.atan2(home.z, home.x) + MathUtils.randFloatSpread(0.9);
      const reach = MathUtils.randFloat(9, 17);
      keys.push({
        label, mesh, home,
        away: new Vector3(Math.cos(angle) * reach, MathUtils.randFloat(2, 13), Math.sin(angle) * reach * 0.7 + 2),
        spin: new Vector3().randomDirection().multiplyScalar(MathUtils.randFloat(4, 10)),
        // The break-up spreads outward from the middle.
        delay: Math.min(home.length() / 9, 1) * 0.16,
        press: 0, pressTarget: 0, slot: hero?.slot,
      });
      x += width;
      index++;
    }
  });

  // Embers rising off the keyboard.
  const EMBERS = innerWidth < 700 ? 90 : 220;
  const emberPositions = new Float32Array(EMBERS * 3);
  for (let i = 0; i < EMBERS; i++) {
    emberPositions.set([MathUtils.randFloatSpread(24), MathUtils.randFloat(-3, 10), MathUtils.randFloatSpread(12)], i * 3);
  }
  const emberGeometry = new BufferGeometry().setAttribute("position", new BufferAttribute(emberPositions, 3));
  const emberMaterial = new PointsMaterial({ color: "#ffb347", size: 0.07, transparent: true, opacity: 0.85, depthWrite: false });
  const embers = new Points(emberGeometry, emberMaterial);
  scene.add(embers);

  let landedScale = 1;
  const slots = [-1, 0, 1].map(() => new Vector3());
  const facing = new Quaternion();
  const flat = new Quaternion();
  const tumble = new Quaternion();

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const narrow = camera.aspect < 1;
    // Phones cannot fit 15 keys, so they frame the stretch from A to K.
    const wanted = narrow ? 10.4 : 17.5;
    const distance = Math.max(wanted / (2 * Math.tan(MathUtils.degToRad(16)) * camera.aspect), 13.5);
    const direction = new Vector3(0, 0.72, 0.7).normalize();
    board.position.x = narrow ? 1.75 : 0;
    camera.position.copy(direction).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    // Slide the picture down so the headline keeps the top of the screen, and further if that is
    // what it takes for the back row of keys to clear the buttons (short phones, phones held sideways).
    camera.clearViewOffset();
    camera.updateMatrixWorld();
    const backEdge = (1 - new Vector3(board.position.x, KEY_HEIGHT / 2, -2.7).project(camera).y) / 2;
    const buttons = host.parentElement!.querySelector<HTMLElement>(".night .actions");
    const clear = buttons ? (buttons.offsetTop + buttons.offsetHeight + 22) / height : 0;
    const shift = Math.max(narrow ? 0.24 : 0.23, clear - backEdge);
    camera.setViewOffset(width, height, 0, -height * shift, width, height);
    camera.updateMatrixWorld();

    // The three letters finish side by side, facing the viewer, centered in the free space
    // between the navigation bar and the sunrise headline.
    const visible = 2 * Math.tan(MathUtils.degToRad(16)) * 9;
    const top = document.querySelector("header")?.offsetHeight ?? 0;
    const free = Math.max(headline.offsetTop - top, 0);
    landedScale = Math.min(1.3, ((free / height) * visible) / 1.5, (visible * camera.aspect) / 4.7);
    const gap = 1.28 * landedScale;
    const up = visible * (0.5 - (top + free / 2) / height + shift);
    facing.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2).premultiply(camera.quaternion);
    slots.forEach((slot, i) => {
      // The view offset above has to be undone, which is what the last part of "up" does.
      slot.set((i - 1) * gap, up, -9).applyMatrix4(camera.matrixWorld);
      slot.x -= board.position.x;
    });
  }

  // Keys dip under the pointer, and when the matching key is really typed.
  const raycaster = new Raycaster();
  const pointer = new Vector2(9, 9);
  let hovered: Key | undefined;
  let pointerMoved = false;
  addEventListener("pointermove", (event) => {
    const box = host.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    pointerMoved = true;
  }, { passive: true });
  const typed = (event: KeyboardEvent, target: number) => {
    const name = event.key === " " ? "space" : event.key.length === 1 ? event.key.toUpperCase() : event.key.toLowerCase();
    for (const key of keys) if (key.label === name) key.pressTarget = target;
  };
  addEventListener("keydown", (event) => typed(event, 1));
  addEventListener("keyup", (event) => typed(event, 0));

  let progress = 0;
  let shown = 0;
  let active = true;
  let frame = 0;
  let last = performance.now();
  let clock = 0;

  function render(time: number) {
    frame = requestAnimationFrame(render);
    const delta = Math.min((time - last) / 1000, 0.05);
    last = time;
    clock += delta;
    shown = MathUtils.damp(shown, progress, 7, delta);

    if (pointerMoved && shown < 0.1) {
      pointerMoved = false;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(keys.map((key) => key.mesh), false)[0];
      const next = hit && keys.find((key) => key.mesh === hit.object);
      if (next !== hovered) {
        if (hovered) hovered.pressTarget = 0;
        if (next) next.pressTarget = 1;
        hovered = next;
      }
    }

    const intro = span(clock, 0, 1.5);
    for (const key of keys) {
      const { mesh, home, away, spin, delay, slot } = key;
      key.press = MathUtils.damp(key.press, key.pressTarget, 18, delta);
      const drop = 1 - ease(span(intro, delay * 2.4, delay * 2.4 + 0.6));
      const wave = Math.max(0, Math.sin(clock * 1.5 - home.x * 0.55 - home.z * 0.35) - 0.75) * -0.35;
      mesh.position.copy(home);
      mesh.position.y += wave - key.press * 0.3 + drop * 7;
      flat.identity();

      if (slot === undefined) {
        const t = ease(span(shown, 0.06 + delay, 0.5 + delay));
        mesh.position.lerp(away, t);
        mesh.position.y -= t * t * 5;
        tumble.setFromAxisAngle(away.clone().normalize(), t * spin.length());
        mesh.quaternion.copy(flat).multiply(tumble);
        mesh.scale.setScalar(1 - ease(span(t, 0.55, 1)));
        mesh.visible = t < 0.999;
      } else {
        const t = ease(span(shown, 0.12 + (slot + 1) * 0.04, 0.62 + (slot + 1) * 0.04));
        mesh.position.lerp(slots[slot + 1]!, t);
        mesh.position.y += Math.sin(t * Math.PI) * 1.4 + Math.sin(clock * 1.4 + slot * 1.3) * 0.05 * t;
        mesh.scale.setScalar(MathUtils.lerp(1, landedScale, t));
        mesh.quaternion.slerpQuaternions(flat, facing, t);
        tumble.setFromAxisAngle(new Vector3(0, 0, 1), Math.sin(t * Math.PI) * (slot * 1.2 + 0.7));
        mesh.quaternion.multiply(tumble);
        tumble.setFromAxisAngle(new Vector3(0, 0, 1), Math.sin(clock * 0.9 + slot * 2) * 0.16 * t);
        mesh.quaternion.multiply(tumble);
      }
    }

    const fade = 1 - ease(span(shown, 0.07, 0.24));
    glow.opacity = fade * Math.min(1, intro * 1.6);
    caseMaterial.opacity = fade;
    plate.visible = casing.visible = fade > 0.01;
    casing.position.y = -0.62 - (1 - fade) * 4;
    plate.position.y = -0.36 - (1 - fade) * 4;
    glowTexture.offset.x = clock * 0.06;
    scene.environmentIntensity = 0.35 + shown * 0.2;

    const heights = emberGeometry.getAttribute("position");
    for (let i = 0; i < EMBERS; i++) {
      const y = heights.getY(i) + delta * (0.35 + (i % 7) * 0.09);
      heights.setY(i, y > 10 ? -3 : y);
    }
    heights.needsUpdate = true;
    embers.rotation.y = clock * 0.02;

    board.rotation.y = MathUtils.damp(board.rotation.y, (1 - ease(span(shown, 0, 0.4))) * (pointer.x > 5 ? 0 : pointer.x * 0.07), 4, delta);
    renderer.render(scene, camera);
  }

  const update = () => {
    const run = active && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(render);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
  document.addEventListener("visibilitychange", update);
  new ResizeObserver(resize).observe(host);
  resize();
  update();

  return {
    setProgress: (value) => (progress = value),
    setActive(value) {
      active = value;
      update();
    },
  };
}
