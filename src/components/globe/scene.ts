/**
 * Interactive hero globe (three.js). Framework-free; mounted by <HeroGlobe/>.
 * Land as point cloud, UAE hub with a light wave rippling across the world, comet routes to every
 * country page, the Europe→UAE air-freight lane, hover/click on markets.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  Raycaster,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export type GlobeMarket = { slug: string; name: string; href: string; lat: number; lon: number; industries: string; region: string }
export type GlobeMeta = {
  hub: { name: string; lat: number; lon: number; href: string | null }
  partner: { name: string; lat: number; lon: number }
  europe: { lat: number; lon: number }
  markets: GlobeMarket[]
}
export type GlobeHandle = { dispose: () => void }
type Callbacks = {
  onHover: (m: GlobeMarket | null) => void
  onSelect: (m: GlobeMarket) => void
  onReady: () => void
  tooltip: HTMLElement | null
}

const ACCENT = new Color('#faa921')
const DOT = new Color('#cddbe2')
const R = 1

const toRad = (d: number) => (d * Math.PI) / 180
function latLon(lat: number, lon: number, r = R) {
  const la = toRad(lat)
  const lo = toRad(lon)
  return new Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo))
}

/** Great-circle arc between two points, lifted above the surface proportionally to its length. */
function arcPoints(a: Vector3, b: Vector3, n = 72) {
  const angle = a.angleTo(b)
  const lift = 0.05 + 0.3 * (angle / Math.PI)
  const pts: Vector3[] = []
  const an = a.clone().normalize()
  const bn = b.clone().normalize()
  for (let i = 0; i <= n; i++) {
    const t = i / n
    // slerp
    const s = Math.sin(angle)
    const p =
      s < 1e-6
        ? an.clone()
        : an
            .clone()
            .multiplyScalar(Math.sin((1 - t) * angle) / s)
            .add(bn.clone().multiplyScalar(Math.sin(t * angle) / s))
    pts.push(p.normalize().multiplyScalar(R + 0.004 + lift * Math.sin(Math.PI * t)))
  }
  return pts
}

export async function createGlobe(container: HTMLElement, meta: GlobeMeta, packed: Int16Array, cb: Callbacks): Promise<GlobeHandle> {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;outline:none;touch-action:pan-y'
  canvas.setAttribute('aria-hidden', 'true')
  container.appendChild(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  const DIST = 5.6
  camera.position.copy(latLon(20, 2, DIST))

  const world = new Group()
  scene.add(world)

  /* ----------------------------------------------------------- base sphere */
  const sphere = new Mesh(
    new SphereGeometry(R * 0.994, 96, 64),
    new ShaderMaterial({
      uniforms: { uRim: { value: new Color('#27506a') }, uCore: { value: new Color('#0a1a22') } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uRim; uniform vec3 uCore; varying vec3 vN;
        void main(){ float f = pow(1. - max(vN.z,0.), 2.2); gl_FragColor = vec4(mix(uCore,uRim,f), 1.); }`,
    }),
  )
  world.add(sphere)

  // atmosphere glow (back-faces, additive)
  const atmo = new Mesh(
    new SphereGeometry(R * 1.12, 64, 48),
    new ShaderMaterial({
      uniforms: { uColor: { value: ACCENT } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uColor; varying vec3 vN;
        void main(){ float i = pow(max(0.62 - vN.z*-1.0, 0.), 3.0); gl_FragColor = vec4(uColor, 1.) * i * 0.55; }`,
      side: 1, // BackSide
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  world.add(atmo)

  /* -------------------------------------------------------------- graticule */
  {
    const segs: number[] = []
    for (let lon = -180; lon < 180; lon += 30)
      for (let lat = -80; lat < 80; lat += 2) {
        const a = latLon(lat, lon, R * 1.001)
        const b = latLon(lat + 2, lon, R * 1.001)
        segs.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    for (let lat = -60; lat <= 60; lat += 30)
      for (let lon = -180; lon < 180; lon += 2) {
        const a = latLon(lat, lon, R * 1.001)
        const b = latLon(lat, lon + 2, R * 1.001)
        segs.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(segs), 3))
    world.add(new LineSegments(g, new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.055, depthWrite: false })))
  }

  /* ------------------------------------------------------------ land points */
  const hubPos = latLon(meta.hub.lat, meta.hub.lon)
  const n = packed.length / 3
  const pos = new Float32Array(n * 3)
  const tag = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const v = latLon(packed[i * 3] / 100, packed[i * 3 + 1] / 100, R * 1.002)
    pos.set([v.x, v.y, v.z], i * 3)
    tag[i] = packed[i * 3 + 2]
  }
  const landGeo = new BufferGeometry()
  landGeo.setAttribute('position', new BufferAttribute(pos, 3))
  landGeo.setAttribute('aTag', new BufferAttribute(tag, 1))
  const landMat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPx: { value: dpr },
      uHub: { value: hubPos.clone().normalize() },
      uDot: { value: DOT },
      uAccent: { value: ACCENT },
      uIntro: { value: 0 },
    },
    vertexShader: `
      attribute float aTag;
      uniform float uTime; uniform float uHover; uniform float uPx; uniform vec3 uHub; uniform float uIntro;
      varying float vA; varying float vMix; varying float vGlow;
      void main(){
        vec3 n = normalize(position);
        vec4 mv = modelViewMatrix*vec4(position,1.);
        float facing = normalize(normalMatrix*n).z;
        // light wave travelling from the hub across the globe (period 7 s)
        float d = acos(clamp(dot(n, uHub), -1., 1.));
        float front = mod(uTime*0.5, 3.6);
        float wave = smoothstep(0.22, 0., abs(d - front)) * (1. - smoothstep(2.4, 3.3, front));
        float market = step(0.5, aTag);
        float hub = step(aTag, -0.5);
        float hovered = market * (1. - step(0.5, abs(aTag - uHover)));
        vMix = clamp(market*0.75 + hub + wave*0.85 + hovered, 0., 1.);
        vGlow = wave + hovered*1.2 + hub*0.6;
        vA = smoothstep(-0.08, 0.32, facing) * (0.42 + market*0.38 + hub*0.5 + wave*0.5 + hovered*0.5) * uIntro;
        float size = 2.1 + market*0.6 + hovered*1.8 + wave*1.1 + hub*1.2;
        gl_PointSize = size * uPx;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform vec3 uDot; uniform vec3 uAccent;
      varying float vA; varying float vMix; varying float vGlow;
      void main(){
        vec2 c = gl_PointCoord - .5; float r = length(c);
        if (r > .5) discard;
        float soft = smoothstep(.5, .15, r);
        vec3 col = mix(uDot, uAccent, vMix) + vGlow*0.25;
        gl_FragColor = vec4(col, vA*soft);
      }`,
    transparent: true,
    depthWrite: false,
  })
  world.add(new Points(landGeo, landMat))

  /* -------------------------------------------------------------- routes */
  const markets = meta.markets
  const routeCurves = markets.map((m) => arcPoints(hubPos, latLon(m.lat, m.lon)))
  const europePos = latLon(meta.europe.lat, meta.europe.lon)
  const partnerPos = latLon(meta.partner.lat, meta.partner.lon)
  // MEK Global runs weekly air freight Europe → UAE
  const laneCurve = arcPoints(europePos, partnerPos, 64)

  function lineGeometry(curves: Vector3[][], offsets: number[]) {
    const p: number[] = []
    const prog: number[] = []
    const off: number[] = []
    curves.forEach((c, k) => {
      for (let i = 0; i < c.length - 1; i++) {
        p.push(c[i].x, c[i].y, c[i].z, c[i + 1].x, c[i + 1].y, c[i + 1].z)
        prog.push(i / (c.length - 1), (i + 1) / (c.length - 1))
        off.push(offsets[k], offsets[k])
      }
    })
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
    g.setAttribute('aProg', new BufferAttribute(new Float32Array(prog), 1))
    g.setAttribute('aOff', new BufferAttribute(new Float32Array(off), 1))
    return g
  }
  const routeOffsets = markets.map((_, i) => (i * 0.6180339) % 1)
  const routeMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: ACCENT }, uIntro: { value: 0 }, uSpeed: { value: 0.16 }, uBase: { value: 0.14 } },
    vertexShader: `attribute float aProg; attribute float aOff; varying float vP; varying float vO;
      void main(){ vP = aProg; vO = aOff; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uIntro; uniform float uSpeed; uniform float uBase; varying float vP; varying float vO;
      void main(){
        float head = fract(uTime*uSpeed + vO) * 1.35;
        float trail = smoothstep(head - 0.35, head, vP) * step(vP, head);
        float draw = step(vP, uIntro * 1.05);
        float a = (uBase + trail * 0.95) * draw;
        gl_FragColor = vec4(uColor + trail*0.35, a);
      }`,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  })
  world.add(new LineSegments(lineGeometry(routeCurves, routeOffsets), routeMat))
  const laneMat = routeMat.clone()
  laneMat.uniforms.uColor.value = new Color('#ffffff')
  laneMat.uniforms.uSpeed.value = 0.33
  laneMat.uniforms.uBase.value = 0.18
  world.add(new LineSegments(lineGeometry([laneCurve, laneCurve], [0, 0.5]), laneMat))

  /* ---------------------------------------------------- packets (comet heads) */
  const packetCount = markets.length + 2
  const packetGeo = new BufferGeometry()
  const packetPos = new Float32Array(packetCount * 3)
  const packetCol = new Float32Array(packetCount * 3)
  const packetA = new Float32Array(packetCount)
  packetGeo.setAttribute('position', new BufferAttribute(packetPos, 3))
  packetGeo.setAttribute('color', new BufferAttribute(packetCol, 3))
  packetGeo.setAttribute('aA', new BufferAttribute(packetA, 1))
  for (let i = 0; i < packetCount; i++) {
    const c = i < markets.length ? ACCENT.clone().lerp(new Color('#ffffff'), 0.35) : new Color('#ffffff')
    packetCol.set([c.r, c.g, c.b], i * 3)
  }
  const packetMat = new ShaderMaterial({
    uniforms: { uPx: { value: dpr } },
    vertexShader: `attribute float aA; attribute vec3 color; uniform float uPx; varying vec3 vC; varying float vA;
      void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.); vA = aA * smoothstep(-0.1,0.25, normalize(normalMatrix*normalize(position)).z);
        gl_PointSize = 13. * uPx; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ float r = length(gl_PointCoord-.5); float core = smoothstep(.12,.0,r); float glow = smoothstep(.5,.0,r)*.45;
        gl_FragColor = vec4(vC, (core+glow)*vA); }`,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  })
  world.add(new Points(packetGeo, packetMat))

  /* ----------------------------------------------------------- markers */
  const markerGroup = new Group()
  world.add(markerGroup)
  const ringGeo = new RingGeometry(0.014, 0.02, 32)
  const markerMeshes: Mesh[] = []
  const hitTargets: Mesh[] = []
  const hitGeo = new SphereGeometry(0.045, 8, 8)
  const hitMat = new MeshBasicMaterial({ visible: false })
  markets.forEach((m, i) => {
    const p = latLon(m.lat, m.lon, R * 1.004)
    const ring = new Mesh(ringGeo, new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9, side: DoubleSide, depthWrite: false }))
    ring.position.copy(p)
    ring.lookAt(p.clone().multiplyScalar(2))
    markerGroup.add(ring)
    markerMeshes.push(ring)
    const hit = new Mesh(hitGeo, hitMat)
    hit.position.copy(p)
    hit.userData.index = i
    markerGroup.add(hit)
    hitTargets.push(hit)
  })
  // hub rings
  const hubRings: Mesh[] = []
  for (let k = 0; k < 3; k++) {
    const ring = new Mesh(
      new RingGeometry(0.02, 0.026, 48),
      new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.8, side: DoubleSide, depthWrite: false, blending: AdditiveBlending }),
    )
    const p = latLon(meta.hub.lat, meta.hub.lon, R * 1.005)
    ring.position.copy(p)
    ring.lookAt(p.clone().multiplyScalar(2))
    markerGroup.add(ring)
    hubRings.push(ring)
  }

  // partner node (MEK Global, UAE)
  {
    const p = latLon(meta.partner.lat, meta.partner.lon, R * 1.005)
    const ring = new Mesh(new RingGeometry(0.016, 0.022, 40), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: DoubleSide, depthWrite: false }))
    ring.position.copy(p)
    ring.lookAt(p.clone().multiplyScalar(2))
    markerGroup.add(ring)
  }

  /* ------------------------------------------------------------ controls */
  const controls = new OrbitControls(camera, canvas)
  controls.enableZoom = false
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.rotateSpeed = 0.45
  controls.autoRotate = true
  controls.autoRotateSpeed = 0.35
  controls.minPolarAngle = toRad(32)
  controls.maxPolarAngle = toRad(128)

  let idleTimer: ReturnType<typeof setTimeout> | null = null
  const pauseAuto = (ms = 3500) => {
    controls.autoRotate = false
    if (idleTimer) clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      if (hovered < 0) controls.autoRotate = true
    }, ms)
  }
  controls.addEventListener('start', () => pauseAuto(1e9))
  controls.addEventListener('end', () => pauseAuto())

  /* ------------------------------------------------------------- picking */
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  let hovered = -1
  let down: { x: number; y: number } | null = null
  const camDir = new Vector3()

  function pick(clientX: number, clientY: number) {
    const r = canvas.getBoundingClientRect()
    pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(hitTargets, false)
    camera.getWorldDirection(camDir)
    for (const h of hits) {
      const p = h.object.getWorldPosition(new Vector3()).normalize()
      if (p.dot(camDir) < -0.15) return h.object.userData.index as number // front side only
    }
    return -1
  }
  function setHover(i: number) {
    if (i === hovered) return
    hovered = i
    landMat.uniforms.uHover.value = i >= 0 ? i + 1 : 0
    canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'
    cb.onHover(i >= 0 ? markets[i] : null)
    if (i >= 0) {
      controls.autoRotate = false
      if (idleTimer) clearTimeout(idleTimer)
    } else pauseAuto(1200)
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    if (down) return
    setHover(pick(e.clientX, e.clientY))
  }
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY }
    canvas.style.cursor = 'grabbing'
  }
  const onUp = (e: PointerEvent) => {
    const moved = down ? Math.hypot(e.clientX - down.x, e.clientY - down.y) : 99
    down = null
    const i = pick(e.clientX, e.clientY)
    if (moved < 5 && i >= 0) cb.onSelect(markets[i])
    canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'
  }
  const onLeave = () => setHover(-1)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.style.cursor = 'grab'

  /* -------------------------------------------------------------- sizing */
  function resize() {
    const w = container.clientWidth
    const h = container.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // shift the globe a little to the right of the canvas centre
    // narrower canvases (relative to height) push the globe further right, away from the copy
    const shift = w / h < 1.3 ? 0.16 : 0.08
    camera.setViewOffset(w, h, -w * shift, 0, w, h)
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  /* ---------------------------------------------------------------- loop */
  let raf = 0
  let running = false
  const t0 = performance.now()
  let intro = 0
  const tmp = new Vector3()
  const screen = new Vector3()

  function frame() {
    raf = requestAnimationFrame(frame)
    const t = (performance.now() - t0) / 1000
    intro = Math.min(1, t / 2.2)
    const ease = 1 - Math.pow(1 - intro, 3)
    landMat.uniforms.uTime.value = t
    landMat.uniforms.uIntro.value = ease
    routeMat.uniforms.uTime.value = t
    routeMat.uniforms.uIntro.value = Math.max(0, (t - 0.6) / 2)
    laneMat.uniforms.uTime.value = t
    laneMat.uniforms.uIntro.value = Math.max(0, (t - 0.3) / 1.5)
    world.scale.setScalar(0.9 + 0.1 * ease)
    world.rotation.y = -window.scrollY * 0.0011

    // comet heads follow the shader's head position
    const visible = Math.min(1, Math.max(0, (t - 0.6) / 2))
    routeCurves.forEach((c, i) => {
      const head = (((t * 0.16 + routeOffsets[i]) % 1) + 1) % 1 * 1.35
      const a = head <= 1 ? 1 : 0
      const idx = Math.min(c.length - 1, Math.floor(Math.min(head, 1) * (c.length - 1)))
      packetPos.set([c[idx].x, c[idx].y, c[idx].z], i * 3)
      packetA[i] = a * visible
    })
    for (let k = 0; k < 2; k++) {
      const head = ((t * 0.33 + k * 0.5) % 1) * 1.35
      const idx = Math.min(laneCurve.length - 1, Math.floor(Math.min(head, 1) * (laneCurve.length - 1)))
      const j = markets.length + k
      packetPos.set([laneCurve[idx].x, laneCurve[idx].y, laneCurve[idx].z], j * 3)
      packetA[j] = (head <= 1 ? 1 : 0) * visible
    }
    packetGeo.attributes.position.needsUpdate = true
    ;(packetGeo.attributes.aA as BufferAttribute).needsUpdate = true

    hubRings.forEach((ring, k) => {
      const p = ((t / 2 + k / 3) % 1 + 1) % 1
      ring.scale.setScalar(1 + p * 4.5)
      ;(ring.material as MeshBasicMaterial).opacity = 0.85 * (1 - p) * ease
    })
    markerMeshes.forEach((m, i) => {
      const s = i === hovered ? 1.9 : 1
      m.scale.setScalar(m.scale.x + (s - m.scale.x) * 0.18)
      ;(m.material as MeshBasicMaterial).opacity = (i === hovered ? 1 : 0.75) * ease
    })

    controls.update()
    renderer.render(scene, camera)

    // keep the HTML tooltip glued to the hovered marker
    if (cb.tooltip && hovered >= 0) {
      markerMeshes[hovered].getWorldPosition(tmp)
      screen.copy(tmp).project(camera)
      const r = canvas.getBoundingClientRect()
      const x = ((screen.x + 1) / 2) * r.width
      const y = ((1 - screen.y) / 2) * r.height
      cb.tooltip.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
  }
  const start = () => {
    if (!running) {
      running = true
      frame()
    }
  }
  const stop = () => {
    running = false
    cancelAnimationFrame(raf)
  }
  const io = new IntersectionObserver(([e]) => (e.isIntersecting && document.visibilityState === 'visible' ? start() : stop()))
  io.observe(container)
  const onVis = () => (document.visibilityState === 'visible' ? start() : stop())
  document.addEventListener('visibilitychange', onVis)

  start()
  requestAnimationFrame(() => cb.onReady())

  return {
    dispose() {
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      if (idleTimer) clearTimeout(idleTimer)
      controls.dispose()
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose?.()
        const mat = m.material as { dispose?: () => void } | { dispose?: () => void }[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose?.())
        else mat?.dispose?.()
      })
      renderer.dispose()
      canvas.remove()
    },
  }
}
