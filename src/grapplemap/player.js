// Stick-figure player ported from GrappleMap's gm.js (public domain).
// Renders one transition's frames on a loop in a Babylon.js scene.
//
// Babylon is imported dynamically inside createPlayer so this module can be
// imported (for the pure lerpFrame helper) under jsdom and kept out of bundles
// until a player is actually instantiated.

// --- joint indices (must match GrappleMap positions.cpp) ---
const LeftToe = 0, RightToe = 1, LeftHeel = 2, RightHeel = 3,
  LeftAnkle = 4, RightAnkle = 5, LeftKnee = 6, RightKnee = 7,
  LeftHip = 8, RightHip = 9, LeftShoulder = 10, RightShoulder = 11,
  LeftElbow = 12, RightElbow = 13, LeftWrist = 14, RightWrist = 15,
  LeftHand = 16, RightHand = 17, LeftFingers = 18, RightFingers = 19,
  Core = 20, Neck = 21, Head = 22;

// [ [jointA, jointB], length, midRadius, draw? ]
const segments = [
  [[LeftToe, LeftHeel], 0.23, 0.025, true], [[LeftToe, LeftAnkle], 0.18, 0.025, true],
  [[LeftHeel, LeftAnkle], 0.09, 0.025, true], [[LeftAnkle, LeftKnee], 0.43, 0.055, true],
  [[LeftKnee, LeftHip], 0.43, 0.085, true], [[LeftHip, Core], 0.27, 0.1, true],
  [[Core, LeftShoulder], 0.37, 0.075, true], [[LeftShoulder, LeftElbow], 0.29, 0.06, true],
  [[LeftElbow, LeftWrist], 0.26, 0.03, true], [[LeftWrist, LeftHand], 0.08, 0.02, true],
  [[LeftHand, LeftFingers], 0.08, 0.02, true], [[LeftWrist, LeftFingers], 0.14, 0.02, false],
  [[RightToe, RightHeel], 0.23, 0.025, true], [[RightToe, RightAnkle], 0.18, 0.025, true],
  [[RightHeel, RightAnkle], 0.09, 0.025, true], [[RightAnkle, RightKnee], 0.43, 0.055, true],
  [[RightKnee, RightHip], 0.43, 0.085, true], [[RightHip, Core], 0.27, 0.1, true],
  [[Core, RightShoulder], 0.37, 0.075, true], [[RightShoulder, RightElbow], 0.29, 0.06, true],
  [[RightElbow, RightWrist], 0.27, 0.03, true], [[RightWrist, RightHand], 0.08, 0.02, true],
  [[RightHand, RightFingers], 0.08, 0.02, true], [[RightWrist, RightFingers], 0.14, 0.02, false],
  [[LeftHip, RightHip], 0.23, 0.1, false], [[LeftShoulder, Neck], 0.175, 0.065, true],
  [[RightShoulder, Neck], 0.175, 0.065, true], [[Neck, Head], 0.165, 0.05, true],
];

// [radius, drawSphere?]
const joints = [
  [0.025, false], [0.025, false], [0.03, false], [0.03, false], [0.03, true], [0.03, true],
  [0.05, true], [0.05, true], [0.09, true], [0.09, true], [0.08, true], [0.08, true],
  [0.045, true], [0.045, true], [0.02, false], [0.02, false], [0.02, true], [0.02, true],
  [0.02, false], [0.02, false], [0.1, false], [0.05, false], [0.11, true],
];

// --- pure interpolation (unit-tested) ---
export function lerpFrame(a, b, c) {
  const out = [[], []];
  for (let pl = 0; pl < 2; pl++)
    for (let j = 0; j < a[pl].length; j++)
      out[pl].push([
        a[pl][j][0] * (1 - c) + b[pl][j][0] * c,
        a[pl][j][1] * (1 - c) + b[pl][j][1] * c,
        a[pl][j][2] * (1 - c) + b[pl][j][2] * c,
      ]);
  return out;
}

// Public API: createPlayer(canvas) -> Promise<{ play(transition), dispose() }>
export async function createPlayer(canvas) {
  const BABYLON = await import("babylonjs");

  const v3 = (x, y, z) => new BABYLON.Vector3(x, y, z);
  const frameToV3 = (frame) => [
    frame[0].map((c) => v3(c[0], c[1], c[2])),
    frame[1].map((c) => v3(c[0], c[1], c[2])),
  ];

  function cylinderPaths(from_radius, to_radius, from, to, faces) {
    const s = (Math.PI * 2) / faces;
    const a = BABYLON.Vector3.Cross(to.subtract(from), v3(1, 1, 1).subtract(from)).normalize();
    const b = BABYLON.Vector3.Cross(to.subtract(from), a).normalize();
    const p0 = [], p1 = [];
    for (let i = faces; i >= 0; --i) {
      p0.push(from.add(a.scale(from_radius * Math.sin(i * s))).add(b.scale(from_radius * Math.cos(i * s))));
      p1.push(to.add(a.scale(to_radius * Math.sin(i * s))).add(b.scale(to_radius * Math.cos(i * s))));
    }
    return [p0, p1];
  }

  function animatedCylinder(from_radius, to_radius, from, to, faces, scene) {
    const path = cylinderPaths(from_radius, to_radius, from, to, faces);
    const mesh = BABYLON.Mesh.CreateRibbon("ribbon", path, false, false, 0, scene, true, BABYLON.Mesh.SINGLESIDE);
    const positions = new Float32Array(mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind));
    const indices = new Uint16Array(mesh.getIndices());
    const normals = new Float32Array(positions.length);
    mesh.update = function (from_, to_) {
      const paths = cylinderPaths(from_radius, to_radius, from_, to_, faces);
      let i = 0;
      for (let pl = 0; pl !== 2; ++pl)
        for (let face = 0; face <= faces; ++face) {
          const d = paths[pl][face];
          positions[i++] = d.x; positions[i++] = d.y; positions[i++] = d.z;
        }
      mesh.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions, true);
      BABYLON.VertexData.ComputeNormals(positions, indices, normals);
      mesh.updateVerticesData(BABYLON.VertexBuffer.NormalKind, normals);
    };
    return mesh;
  }

  function buildPlayer(position, material, scene) {
    const segUpdaters = [];
    for (let i = 0; i < segments.length; i++) {
      if (segments[i][3]) {
        const jFrom = segments[i][0][0], jTo = segments[i][0][1];
        const rTo = joints[jTo][0], rFrom = joints[jFrom][0], rCenter = segments[i][2];
        const from = position[jFrom], to = position[jTo];
        const center = from.add(to).scale(0.5);
        const ac = animatedCylinder(rFrom, rCenter, from, center, 16, scene);
        const ac2 = animatedCylinder(rCenter, rTo, center, to, 16, scene);
        ac.material = material; ac2.material = material;
        segUpdaters.push(((ac_, ac2_) => (f, t) => {
          const c = f.add(t).scale(0.5); ac_.update(f, c); ac2_.update(c, t);
        })(ac, ac2));
      } else segUpdaters.push(null);
    }
    const spheres = [];
    for (let j = 0; j < joints.length; j++) {
      const sphere = BABYLON.Mesh.CreateSphere("s", 8, joints[j][0] * 2, scene);
      sphere.material = material; sphere.position = position[j];
      spheres.push(sphere);
    }
    return (player) => {
      for (let j = 0; j < joints.length; j++) spheres[j].position = player[j];
      for (let s = 0; s < segments.length; s++)
        if (segUpdaters[s]) segUpdaters[s](player[segments[s][0][0]], player[segments[s][0][1]]);
    };
  }

  function buildScene(engine, initialFrame) {
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color3(1, 1, 1);
    const cam = new BABYLON.ArcRotateCamera("cam", 0, Math.PI / 4, 2.5, new BABYLON.Vector3(0, 0, 0), scene);
    cam.wheelPrecision = 30; cam.lowerBetaLimit = 0; cam.upperRadiusLimit = 4; cam.lowerRadiusLimit = 1;
    cam.attachControl(canvas);
    const amb = new BABYLON.HemisphericLight("amb", new BABYLON.Vector3(0, 1, 0), scene);
    amb.specular = new BABYLON.Color3(0.24, 0.24, 0.24);
    const l0 = new BABYLON.PointLight("l0", new BABYLON.Vector3(2, 2, 2), scene);
    l0.specular = new BABYLON.Color3(0.4, 0.4, 0.4);
    const l1 = new BABYLON.PointLight("l1", new BABYLON.Vector3(-2, 2, -2), scene);
    l1.specular = new BABYLON.Color3(0.4, 0.4, 0.4);

    const skins = [new BABYLON.StandardMaterial("red", scene), new BABYLON.StandardMaterial("blue", scene)];
    skins[0].diffuseColor = new BABYLON.Color3(0.1, 0, 0);
    skins[1].diffuseColor = new BABYLON.Color3(0, 0, 0.1);
    skins[0].specularColor = BABYLON.Color3.Red(); skins[1].specularColor = BABYLON.Color3.Blue();
    skins[0].specularPower = 0; skins[1].specularPower = 0;

    const drawers = [buildPlayer(initialFrame[0], skins[0], scene),
                     buildPlayer(initialFrame[1], skins[1], scene)];
    const draw = (p) => { drawers[0](p[0]); drawers[1](p[1]); };
    return { scene, draw };
  }

  const engine = new BABYLON.Engine(canvas, true);
  let scene = null, draw = null;
  let frames = [];      // array of v3-frames
  let cursor = 0;       // continuous position in [0, frames.length)
  const speed = 0.0009; // frames per ms

  const onResize = () => engine.resize();
  window.addEventListener("resize", onResize);

  function tick() {
    if (frames.length < 2) { if (frames.length === 1 && draw) draw(frames[0]); return; }
    cursor = (cursor + engine.getDeltaTime() * speed) % frames.length;
    const i = Math.floor(cursor);
    const next = (i + 1) % frames.length;
    const arrFrame = lerpFrame(
      frames[i].map((pl) => pl.map((v) => [v.x, v.y, v.z])),
      frames[next].map((pl) => pl.map((v) => [v.x, v.y, v.z])),
      cursor - i
    );
    draw(frameToV3(arrFrame));
  }

  return {
    play(transition) {
      frames = transition.frames.map(frameToV3);
      cursor = 0;
      if (scene) scene.dispose();
      const built = buildScene(engine, frames[0]);
      scene = built.scene; draw = built.draw;
      scene.registerBeforeRender(tick);
      engine.stopRenderLoop();
      engine.runRenderLoop(() => scene.render());
    },
    dispose() {
      window.removeEventListener("resize", onResize);
      engine.stopRenderLoop();
      if (scene) scene.dispose();
      engine.dispose();
    },
  };
}
