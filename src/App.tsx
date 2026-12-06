
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

function App() {
  const mountRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const apiRef = useRef<{
    reset: () => void
    load: (file: File) => void
  } | null>(null)

  const [modelName, setModelName] = useState('BUGATTI CHIRON')
  const [message, setMessage] = useState(
    'Красный Bugatti Chiron · Interactive 3D Model'
  )
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // =========================
    // 1. THREE.JS SCENE
    // =========================

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#101522')
    scene.fog = new THREE.Fog('#101522', 14, 30)

    // CAMERA
    const camera = new THREE.PerspectiveCamera(
      40,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    )

    camera.position.set(5.5, 3.2, 7.5)

    // RENDERER
    const renderer = new THREE.WebGLRenderer({
      antialias: true
    })

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.35

    mount.appendChild(renderer.domElement)

    // =========================
    // 2. MOUSE CONTROLS
    // =========================

    const controls = new OrbitControls(
      camera,
      renderer.domElement
    )

    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.target.set(0, 0.9, 0)
    controls.minDistance = 3
    controls.maxDistance = 13
    controls.maxPolarAngle = Math.PI * 0.48

    // =========================
    // 3. LIGHTING
    // =========================

    const ambientLight = new THREE.HemisphereLight(
      0xffffff,
      0x30364a,
      2.5
    )

    scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight(
      0xffffff,
      4
    )

    mainLight.position.set(5, 9, 6)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.set(2048, 2048)
    scene.add(mainLight)

    const redLight = new THREE.PointLight(
      0xff1838,
      30,
      12
    )

    redLight.position.set(-4, 3, -3)
    scene.add(redLight)

    const blueLight = new THREE.PointLight(
      0x397dff,
      25,
      12
    )

    blueLight.position.set(4, 2, -4)
    scene.add(blueLight)

    // =========================
    // 4. SHOWROOM FLOOR
    // =========================

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(10, 100),
      new THREE.MeshStandardMaterial({
        color: '#20283a',
        roughness: 0.65,
        metalness: 0.2
      })
    )

    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.05
    floor.receiveShadow = true
    scene.add(floor)

    const grid = new THREE.GridHelper(
      20,
      40,
      0x59627c,
      0x30394d
    )

    grid.position.y = -0.035
    scene.add(grid)

    // SHOWROOM PLATFORM
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 2.85, 0.18, 100),
      new THREE.MeshStandardMaterial({
        color: '#30394d',
        metalness: 0.7,
        roughness: 0.25
      })
    )

    platform.position.y = 0.04
    platform.receiveShadow = true
    platform.castShadow = true
    scene.add(platform)

    // =========================
    // 5. CAR MATERIALS
    // =========================

    const redPaint = new THREE.MeshPhysicalMaterial({
      color: '#d00025',
      metalness: 0.75,
      roughness: 0.19,
      clearcoat: 1,
      clearcoatRoughness: 0.08
    })

    const glass = new THREE.MeshPhysicalMaterial({
      color: '#101b2b',
      metalness: 0.65,
      roughness: 0.12,
      clearcoat: 1
    })

    const rubber = new THREE.MeshStandardMaterial({
      color: '#090a0d',
      roughness: 0.85
    })

    const silver = new THREE.MeshStandardMaterial({
      color: '#c7cfdb',
      metalness: 1,
      roughness: 0.18
    })

    const black = new THREE.MeshStandardMaterial({
      color: '#08090c',
      metalness: 0.5,
      roughness: 0.3
    })

    const headlights = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#b8dfff',
      emissiveIntensity: 2.5
    })

    const rearLights = new THREE.MeshStandardMaterial({
      color: '#ff1028',
      emissive: '#ff001e',
      emissiveIntensity: 2.5
    })

    // =========================
    // 6. CAR PART HELPER
    // =========================

    const car = new THREE.Group()

    function addPart(
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      x: number,
      y: number,
      z: number
    ) {
      const mesh = new THREE.Mesh(geometry, material)

      mesh.position.set(x, y, z)
      mesh.castShadow = true
      mesh.receiveShadow = true

      car.add(mesh)

      return mesh
    }

    // =========================
    // 7. MAIN CAR BODY
    // =========================

    const bodyShape = new THREE.Shape()

    bodyShape.moveTo(-2.1, 0.42)
    bodyShape.lineTo(-1.85, 0.9)
    bodyShape.lineTo(-1.1, 1.02)
    bodyShape.lineTo(0.8, 1.02)
    bodyShape.lineTo(1.65, 0.85)
    bodyShape.lineTo(2.05, 0.55)
    bodyShape.lineTo(1.9, 0.34)
    bodyShape.lineTo(-1.9, 0.34)
    bodyShape.closePath()

    const bodyGeometry = new THREE.ExtrudeGeometry(
      bodyShape,
      {
        depth: 1.7,
        bevelEnabled: true,
        bevelSegments: 5,
        steps: 1,
        bevelSize: 0.1,
        bevelThickness: 0.08
      }
    )

    bodyGeometry.translate(0, 0, -0.85)

    addPart(bodyGeometry, redPaint, 0, 0, 0)

    // FRONT HOOD
    const hood = addPart(
      new THREE.SphereGeometry(1, 48, 32),
      redPaint,
      1.05,
      0.82,
      0
    )

    hood.scale.set(1.15, 0.19, 0.78)

    // REAR BODY
    const rearBody = addPart(
      new THREE.SphereGeometry(1, 48, 32),
      redPaint,
      -1.45,
      0.85,
      0
    )

    rearBody.scale.set(0.7, 0.19, 0.78)

    // =========================
    // 8. CABIN AND ROOF
    // =========================

    const cabin = addPart(
      new THREE.SphereGeometry(1, 48, 32),
      glass,
      -0.35,
      1.35,
      0
    )

    cabin.scale.set(0.9, 0.52, 0.65)

    const roof = addPart(
      new THREE.SphereGeometry(1, 48, 32),
      redPaint,
      -0.35,
      1.72,
      0
    )

    roof.scale.set(0.48, 0.12, 0.67)

    // =========================
    // 9. SIDE WINDOWS
    // =========================

    for (const z of [-0.65, 0.65]) {
      const windowPart = addPart(
        new THREE.BoxGeometry(0.85, 0.3, 0.025),
        glass,
        -0.3,
        1.43,
        z
      )

      windowPart.rotation.z = -0.08
    }

    // =========================
    // 10. CAR WHEELS
    // =========================

    for (const x of [-1.25, 1.25]) {
      for (const z of [-0.86, 0.86]) {

        // TIRE
        const wheel = addPart(
          new THREE.CylinderGeometry(
            0.43,
            0.43,
            0.24,
            64
          ),
          rubber,
          x,
          0.43,
          z
        )

        wheel.rotation.x = Math.PI / 2

        // RIM
        const rim = addPart(
          new THREE.CylinderGeometry(
            0.29,
            0.29,
            0.27,
            48
          ),
          silver,
          x,
          0.43,
          z
        )

        rim.rotation.x = Math.PI / 2

        // CENTER
        const hub = addPart(
          new THREE.CylinderGeometry(
            0.09,
            0.09,
            0.29,
            32
          ),
          black,
          x,
          0.43,
          z
        )

        hub.rotation.x = Math.PI / 2

        // RIM SPOKES
        for (let i = 0; i < 10; i++) {
          const angle = (i / 10) * Math.PI * 2

          const spoke = addPart(
            new THREE.BoxGeometry(
              0.035,
              0.23,
              0.045
            ),
            silver,
            x + Math.cos(angle) * 0.17,
            0.43 + Math.sin(angle) * 0.17,
            z
          )

          spoke.rotation.z = -angle
        }
      }
    }

    // =========================
    // 11. FRONT HEADLIGHTS
    // =========================

    for (const z of [-0.55, 0.55]) {
      const headlight = addPart(
        new THREE.BoxGeometry(0.08, 0.12, 0.35),
        headlights,
        1.88,
        0.89,
        z
      )

      headlight.rotation.x = z > 0 ? -0.12 : 0.12
    }

    // FRONT GRILLE
    const grille = addPart(
      new THREE.SphereGeometry(1, 32, 24),
      black,
      1.95,
      0.62,
      0
    )

    grille.scale.set(0.1, 0.27, 0.28)

    // GRILLE CHROME BORDER
    const grilleBorder = addPart(
      new THREE.TorusGeometry(0.23, 0.025, 12, 48),
      silver,
      1.99,
      0.62,
      0
    )

    grilleBorder.rotation.y = Math.PI / 2
    grilleBorder.scale.set(0.7, 1.2, 1)

    // =========================
    // 12. REAR LIGHTS
    // =========================

    for (const z of [-0.55, 0.55]) {
      addPart(
        new THREE.BoxGeometry(0.08, 0.1, 0.35),
        rearLights,
        -2.03,
        0.75,
        z
      )
    }

    // =========================
    // 13. MIRRORS
    // =========================

    for (const z of [-0.8, 0.8]) {
      const mirror = addPart(
        new THREE.SphereGeometry(0.12, 24, 16),
        redPaint,
        0.45,
        1.25,
        z
      )

      mirror.scale.set(0.2, 0.12, 0.25)
    }

    // =========================
    // 14. SPOILER
    // =========================

    addPart(
      new THREE.BoxGeometry(0.15, 0.07, 1.65),
      black,
      -1.8,
      1.15,
      0
    )

    // FRONT SPLITTER
    addPart(
      new THREE.BoxGeometry(0.4, 0.06, 1.75),
      black,
      1.85,
      0.38,
      0
    )

    // =========================
    // 15. ADD CAR TO SCENE
    // =========================

    car.scale.set(0.85, 0.85, 0.85)
    car.position.y = 0.12

    scene.add(car)

    let currentModel: THREE.Object3D | null = car

    // =========================
    // 16. GLB MODEL LOADER
    // =========================

    const loader = new GLTFLoader()

    const loadModel = (file: File) => {
      if (!file.name.toLowerCase().endsWith('.glb')) {
        setMessage('Поддерживается только формат .glb')
        return
      }

      const reader = new FileReader()

      reader.onload = () => {
        if (!(reader.result instanceof ArrayBuffer)) return

        loader.parse(
          reader.result,
          '',
          (gltf) => {
            if (currentModel) {
              scene.remove(currentModel)
            }

            currentModel = gltf.scene

            const bounds = new THREE.Box3().setFromObject(
              currentModel
            )

            const size = bounds.getSize(
              new THREE.Vector3()
            )

            const center = bounds.getCenter(
              new THREE.Vector3()
            )

            currentModel.position.sub(center)

            const maxDimension = Math.max(
              size.x,
              size.y,
              size.z
            )

            const scale = 2.7 / (maxDimension || 1)

            currentModel.scale.multiplyScalar(scale)
            currentModel.position.y += 1.05

            scene.add(currentModel)

            controls.target.set(0, 1.05, 0)

            setModelName(file.name)
            setMessage('3D-модель успешно загружена!')
          },
          () => {
            setMessage('Не удалось загрузить модель .glb')
          }
        )
      }

      reader.onerror = () => {
        setMessage('Ошибка чтения файла')
      }

      reader.readAsArrayBuffer(file)
    }

    // =========================
    // 17. VIEWER BUTTONS
    // =========================

    apiRef.current = {
      load: loadModel,

      reset: () => {
        camera.position.set(5.5, 3.2, 7.5)
        controls.target.set(0, 0.9, 0)
        controls.update()
      }
    }

    // =========================
    // 18. ANIMATION LOOP
    // =========================

    let animationId = 0

    const animate = () => {
      animationId = requestAnimationFrame(animate)

      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    // =========================
    // 19. RESPONSIVE RESIZE
    // =========================

    const resizeObserver = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()

      renderer.setSize(
        mount.clientWidth,
        mount.clientHeight
      )
    })

    resizeObserver.observe(mount)

    // =========================
    // 20. CLEANUP
    // =========================

    return () => {
      cancelAnimationFrame(animationId)
      resizeObserver.disconnect()
      controls.dispose()
      renderer.dispose()

      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement)
      }

      apiRef.current = null
    }
  }, [])

  // FILE SELECTION
  const chooseFile = (files: FileList | null) => {
    if (files?.[0]) {
      apiRef.current?.load(files[0])
    }
  }

  // =========================
  // WEBSITE INTERFACE
  // =========================

  return (
    <main className="shell">

      <header className="topbar">
        <a className="brand" href="./">
          <span className="mark">U</span>
          URKUYA <b>3D SHOWROOM</b>
        </a>

        <span className="status">
          <i /> INTERACTIVE CAR SHOWROOM
        </span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">
            DIGITAL EXPERIENCE / 2026
          </p>

          <h1>
            Откройте мир
            <br />
            <span>спортивных автомобилей.</span>
          </h1>

          <p className="copy">
            Добро пожаловать в URKUYA 3D SHOWROOM.
            Исследуйте красный спортивный автомобиль
            со всех сторон в интерактивном пространстве.
          </p>
        </div>

        <div className="chip">
          <strong>01</strong>

          <span>
            <b>BUGATTI CHIRON</b>
            <small>3D Model · Interactive View</small>
          </span>
        </div>
      </section>

      <section className="showroom">

        <div className="viewer-title">
          <div>
            <small>ВИРТУАЛЬНЫЙ АВТОСАЛОН</small>
            <h2>{modelName}</h2>
          </div>

          <button
            className="reset"
            onClick={() => apiRef.current?.reset()}
          >
            ↺ Сбросить вид
          </button>
        </div>

        <div
          ref={mountRef}
          className={`viewer ${dragging ? 'dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            chooseFile(event.dataTransfer.files)
          }}
        >
          <div className="hint">
            ● 3D SPACE / DRAG TO ROTATE
          </div>

          {dragging && (
            <div className="drop">
              Отпустите файл .glb здесь
            </div>
          )}

          <div className="controls">
            <span>ЛКМ — вращать</span>
            <span>Колесо — масштаб</span>
            <span>ПКМ — перемещать</span>
          </div>
        </div>

        <div className="upload">
          <div>
            <b>Загрузить свою 3D-модель</b>
            <small>{message}</small>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".glb,model/gltf-binary"
            hidden
            onChange={(event) => chooseFile(event.target.files)}
          />

          <button
            onClick={() => inputRef.current?.click()}
          >
            ＋ Выбрать .GLB
          </button>
        </div>

      </section>

      <footer>
        <span>URKUYA 3D SHOWROOM</span>
        <span>REACT · TYPESCRIPT · THREE.JS</span>
        <span>© 2026</span>
      </footer>

    </main>
  )
}

export default App
