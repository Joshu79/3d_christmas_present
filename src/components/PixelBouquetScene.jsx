import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

const voxel = 0.034
const goldenAngle = Math.PI * (3 - Math.sqrt(5))

const palette = {
  sage: ['#82927a', '#9da98e', '#b3bd9e', '#71836d'],
  leaf: ['#3f684d', '#527b58', '#668b61', '#779568'],
  roseCream: ['#fff4e5', '#f2e3d0', '#e6d1bd', '#fbecdb'],
  rosePeach: ['#f3c3a2', '#eeb18d', '#f8d2b4', '#df9c7c'],
  roseBlush: ['#f7d8cb', '#edbcae', '#fbe5d9', '#dfa99a'],
  hydrangea: ['#8fa8cd', '#a9b9d7', '#c0cce0', '#d3dbe8', '#9cbcb0'],
  lily: ['#df6742', '#ee8650', '#f4a44f', '#d9533b', '#f0c25e'],
  tulip: ['#456eb3', '#5f86c5', '#7c9ed3', '#a3b8df', '#d2dcef'],
  paperSage: ['#91a087', '#a9b29b', '#c0c5ad', '#798871'],
  paperKraft: ['#ad9272', '#c2aa88', '#d0bd9e', '#927b61'],
  ribbon: ['#d7c7a9', '#e5d8be', '#b8a486'],
  wrapGold: ['#a78633', '#bd9c44', '#d5b65d', '#e3cd87', '#f0e5c6', '#9da889'],
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

function noise(seed) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

function normalize3(vector) {
  const length = Math.hypot(...vector) || 1
  return vector.map((component) => component / length)
}

function cross3(first, second) {
  return [
    first[1] * second[2] - first[2] * second[1],
    first[2] * second[0] - first[0] * second[2],
    first[0] * second[1] - first[1] * second[0],
  ]
}

function flowerFrame(direction = [0, 0, 1]) {
  const normal = normalize3(direction)
  const reference = Math.abs(normal[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]
  const right = normalize3(cross3(reference, normal))
  const up = normalize3(cross3(normal, right))
  return { right, up, normal }
}

function pointInFrame(center, frame, right = 0, up = 0, depth = 0) {
  return [0, 1, 2].map((axis) => center[axis]
    + frame.right[axis] * right
    + frame.up[axis] * up
    + frame.normal[axis] * depth)
}

function pushVoxel(list, position, color, size = voxel, at = 0, flowerId = null, animation = null) {
  list.push({ position, color, size, at, flowerId, ...animation })
}

function addLine(list, from, to, color, size, startAt, endAt, flowerId = null) {
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2])
  const steps = Math.max(2, Math.ceil(distance / (size * 0.82)))
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps
    const jitter = (noise(index * 9 + from[0] * 31 + from[1] * 13) - 0.5) * size * 0.22
    pushVoxel(list, [
      from[0] + (to[0] - from[0]) * t + jitter,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t + jitter,
    ], color, size, startAt + (endAt - startAt) * t, flowerId)
  }
}

function addPetal(list, center, angle, length, width, colors, at, flowerId, layer = 0, steps = 8, frame = flowerFrame(), bloom = null) {
  const acrossSteps = width > 0.2
    ? [-4, -3, -2, -1, 0, 1, 2, 3, 4]
    : width > 0.09 ? [-3, -2, -1, 0, 1, 2, 3] : [-1, 0, 1]
  const baseRadius = layer === 0 ? 0.02 : 0.04
  for (let step = 1; step <= steps; step += 1) {
    const along = step / steps
    const radius = baseRadius + along * length
    const petalWidth = width * (0.35 + Math.sin(Math.PI * along) * 0.66)
    for (const across of acrossSteps) {
      const side = (across / Math.max(...acrossSteps.map(Math.abs))) * petalWidth * 0.5
      const radialRight = Math.cos(angle) * radius - Math.sin(angle) * side
      const radialUp = Math.sin(angle) * radius + Math.cos(angle) * side
      const dome = Math.max(0, 1 - Math.abs(across) / 3)
      const depth = layer * 0.075 + Math.sin(Math.PI * along) * 0.085 + dome * (0.025 + Math.sin(Math.PI * along) * 0.06) - along * 0.02
      const position = pointInFrame(center, frame, radialRight, radialUp, depth)
      const shadeIndex = Math.floor(noise(step * 17 + across * 11 + angle * 43 + layer * 31) * colors.length)
      const pop = at + along * 0.18 + noise(step * 3 + across + layer * 9) * 0.16
      const size = voxel * (0.88 + noise(step * 5 + across) * 0.18)
      const closedPosition = bloom
        ? pointInFrame(center, frame, Math.cos(angle) * (0.025 + side * 0.12), Math.sin(angle) * (0.025 + side * 0.12), 0.04 + along * 0.42)
        : null
      pushVoxel(list, position, colors[shadeIndex], size, bloom ? bloom.startAt - 0.18 : pop, flowerId, bloom
        ? { morph: { startAt: bloom.startAt, duration: bloom.duration, closedPosition, closedSize: voxel * 0.3 } }
        : null)
    }
  }
}

function addRose(list, center, flowerId, startAt, tone = 'roseCream', size = 1, frame = flowerFrame()) {
  const colors = palette[tone]
  const layers = [
    { count: 15, length: 0.49 * size, width: 0.27 * size, depth: 0, step: 15 },
    { count: 12, length: 0.38 * size, width: 0.22 * size, depth: 1, step: 12 },
    { count: 9, length: 0.28 * size, width: 0.18 * size, depth: 2, step: 9 },
    { count: 6, length: 0.17 * size, width: 0.13 * size, depth: 3, step: 7 },
  ]
  layers.forEach((layer, layerIndex) => {
    for (let petal = 0; petal < layer.count; petal += 1) {
      addPetal(
        list,
        center,
        (Math.PI * 2 * petal) / layer.count + layerIndex * 0.31,
        layer.length,
        layer.width,
        colors,
        startAt + layerIndex * 0.09,
        flowerId,
        layer.depth,
        layer.step,
        frame,
      )
    }
  })
  for (let index = 0; index < 13; index += 1) {
    const angle = index * 2.4
    const radius = 0.035 + noise(index * 4) * 0.075
    pushVoxel(list, pointInFrame(center, frame, Math.cos(angle) * radius, Math.sin(angle) * radius, 0.24 * size), colors[index % colors.length], voxel * 0.92, startAt + 0.08, flowerId)
  }
}

function addHydrangea(list, center, startAt, flowerId, size = 1, frame = flowerFrame()) {
  const florets = 64
  for (let index = 0; index < florets; index += 1) {
    const y = 1 - ((index + 0.5) / florets) * 2
    const radius = Math.sqrt(1 - y * y)
    const angle = goldenAngle * index
    const floretRight = Math.cos(angle) * radius * 0.38 * size
    const floretUp = y * 0.34 * size
    const floretDepth = Math.sin(angle) * radius * 0.32 * size
    const floretCenter = pointInFrame(center, frame, floretRight, floretUp, floretDepth)
    const floretNormal = normalize3(pointInFrame([0, 0, 0], frame, floretRight / 0.38, floretUp / 0.34, floretDepth / 0.32))
    const floretFrame = flowerFrame(floretNormal)
    const floretAngle = angle * 0.61
    for (let petal = 0; petal < 4; petal += 1) {
      addPetal(
        list,
        floretCenter,
        floretAngle + (Math.PI * 2 * petal) / 4,
        0.078 * size,
        0.067 * size,
        palette.hydrangea,
        startAt + noise(index * 7 + petal) * 0.34,
        flowerId,
        0,
        4,
        floretFrame,
      )
    }
    pushVoxel(list, pointInFrame(floretCenter, floretFrame, 0, 0, 0.025), index % 5 === 0 ? '#d9cf9c' : '#9aa8ba', voxel * 0.62, startAt + 0.35, flowerId)
  }
}

function addLily(list, center, startAt, flowerId, size = 1, frame = flowerFrame()) {
  for (let row = 0; row < 10; row += 1) {
    const along = row / 10
    const ringRadius = (0.09 - along * 0.045) * size
    for (let segment = 0; segment < 8; segment += 1) {
      const angle = (Math.PI * 2 * segment) / 8
      pushVoxel(list, pointInFrame(center, frame, Math.cos(angle) * ringRadius, Math.sin(angle) * ringRadius, along * 0.46 * size), row < 3 ? '#6f8750' : row < 7 ? '#849451' : '#b1aa68', voxel * 0.84, startAt, flowerId, {
        fade: { startAt: startAt + 0.62, duration: 1.95 },
      })
    }
  }

  const bloom = { startAt: startAt + 0.55, duration: 2.05 }
  for (let petal = 0; petal < 6; petal += 1) {
    const angle = (Math.PI * 2 * petal) / 6 + 0.1
    addPetal(list, center, angle, 0.58 * size, 0.2 * size, palette.lily, startAt, flowerId, 0, 13, frame, bloom)
    for (let spot = 0; spot < 4; spot += 1) {
      const along = 0.17 + spot * 0.045
      const side = (spot % 2 ? 1 : -1) * (0.035 + (spot % 3) * 0.014)
      pushVoxel(list, pointInFrame(center, frame, Math.cos(angle) * along - Math.sin(angle) * side, Math.sin(angle) * along + Math.cos(angle) * side, 0.11), '#68483e', voxel * 0.54, bloom.startAt + 0.42 + spot * 0.03, flowerId)
    }
    addLine(list, pointInFrame(center, frame, 0, 0, 0.1), pointInFrame(center, frame, Math.cos(angle) * 0.22 * size, Math.sin(angle) * 0.22 * size, 0.2), '#d8b852', voxel * 0.66, bloom.startAt + 0.45, bloom.startAt + 0.7, flowerId)
  }
  pushVoxel(list, pointInFrame(center, frame, 0, 0, 0.14), '#b8783c', voxel, bloom.startAt + 0.42, flowerId)
}

function addTulip(list, center, startAt, flowerId, size = 1, frame = flowerFrame()) {
  for (let row = 0; row < 12; row += 1) {
    const along = row / 12
    const ringRadius = (0.1 - along * 0.048) * size
    for (let segment = 0; segment < 8; segment += 1) {
      const angle = (Math.PI * 2 * segment) / 8
      pushVoxel(list, pointInFrame(center, frame, Math.cos(angle) * ringRadius, Math.sin(angle) * ringRadius, along * 0.4 * size), row < 8 ? '#628050' : '#8da15b', voxel * 0.82, startAt, flowerId, {
        fade: { startAt: startAt + 0.72, duration: 2.1 },
      })
    }
  }

  const bloom = { startAt: startAt + 0.62, duration: 2.8 }
  for (let layer = 0; layer < 2; layer += 1) {
    for (let petal = 0; petal < 3; petal += 1) {
      const angle = (Math.PI * 2 * petal) / 3 + layer * (Math.PI / 3) + 0.08
      addPetal(
        list,
        center,
        angle,
        (layer === 0 ? 0.43 : 0.37) * size,
        (layer === 0 ? 0.26 : 0.23) * size,
        palette.tulip,
        startAt,
        flowerId,
        layer,
        14,
        frame,
        bloom,
      )
    }
  }
  pushVoxel(list, pointInFrame(center, frame, 0, 0, 0.13), '#e6d37d', voxel * 0.85, bloom.startAt + 0.85, flowerId)
  for (let stamen = 0; stamen < 6; stamen += 1) {
    const angle = (Math.PI * 2 * stamen) / 6
    addLine(
      list,
      pointInFrame(center, frame, 0, 0, 0.1),
      pointInFrame(center, frame, Math.cos(angle) * 0.11, Math.sin(angle) * 0.11, 0.2),
      '#dbc36d',
      voxel * 0.62,
      bloom.startAt + 1.2,
      bloom.startAt + 1.45,
      flowerId,
    )
  }
}

function addLeaf(list, base, angle, length, startAt, size = 1, colorOffset = 0) {
  const direction = [Math.cos(angle), 0.15 + Math.sin(angle * 1.7) * 0.12, Math.sin(angle)]
  const side = [-Math.sin(angle), 0, Math.cos(angle)]
  const steps = 8
  for (let step = 1; step <= steps; step += 1) {
    const along = step / steps
    const width = Math.sin(Math.PI * along) * 0.17 * size
    for (let across = -2; across <= 2; across += 1) {
      const t = across / 2
      const color = palette.leaf[(step + across + colorOffset + palette.leaf.length) % palette.leaf.length]
      pushVoxel(list, [
        base[0] + direction[0] * along * length + side[0] * width * t,
        base[1] + direction[1] * along * length + Math.sin(along * Math.PI) * 0.08,
        base[2] + direction[2] * along * length + side[2] * width * t,
      ], color, voxel * (0.8 + (1 - Math.abs(t)) * 0.18), startAt + along * 0.35, null)
    }
  }
}

function addCalyx(list, center, frame, flowerId, startAt, size = 1) {
  const base = pointInFrame(center, frame, 0, 0, -0.08 * size)
  pushVoxel(list, base, '#527750', voxel * 1.45, startAt, flowerId)
  for (let sepal = 0; sepal < 5; sepal += 1) {
    const angle = (Math.PI * 2 * sepal) / 5
    const tip = pointInFrame(center, frame, Math.cos(angle) * 0.16 * size, Math.sin(angle) * 0.16 * size, -0.045 * size)
    addLine(list, base, tip, sepal % 2 ? '#527750' : '#668b61', voxel * 0.88, startAt, startAt + 0.18, flowerId)
  }
}

function addGoldWrap(list) {
  const rows = 42
  const segments = 192
  const panelTones = [2, 4, 1, 5, 3, 4, 2, 1]
  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2
      const topEdge = 1.98 + 0.16 * (0.5 + 0.5 * Math.cos(angle * 4 + 0.35))
      const y = -1 + (topEdge + 1) * t
      const fold = Math.cos(angle * 8 + 0.25) * 0.035 * t
      const radius = 0.32 + 1.28 * t * t + fold
      const panel = Math.floor((segment / segments) * panelTones.length)
      const shade = (panelTones[panel] + (noise(segment * 1.3 + row * 9) > 0.76 ? 1 : 0)) % palette.wrapGold.length
      const panelAccent = row === rows && panel % 2 === 0 ? 1 : 0
      pushVoxel(list, [Math.cos(angle) * radius, y, Math.sin(angle) * radius], palette.wrapGold[(shade + panelAccent) % palette.wrapGold.length], voxel * 2.25, 4.75 + t * 0.88 + noise(segment + row * 31) * 0.17)
    }
  }
}

function RibbonTail({ side }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.quadraticCurveTo(side * 0.17, -0.06, side * 0.22, -0.22)
    shape.lineTo(side * 0.34, -0.74)
    shape.lineTo(side * 0.08, -0.61)
    shape.quadraticCurveTo(-side * 0.08, -0.38, 0, 0)
    shape.closePath()
    return new THREE.ShapeGeometry(shape, 12)
  }, [side])

  return <mesh geometry={geometry} position={[side * 0.08, -0.91, 0.46]} rotation={[0, 0, side * 0.12]} castShadow>
    <meshStandardMaterial color="#e0c366" roughness={0.82} side={THREE.DoubleSide} />
  </mesh>
}

function RibbonLoop({ side, color }) {
  const geometry = useMemo(() => {
    const direction = side < 0 ? -1 : 1
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(direction * 0.16, 0.2, direction * 0.38, 0.25, direction * 0.49, 0.13)
    shape.bezierCurveTo(direction * 0.62, -0.02, direction * 0.4, -0.14, direction * 0.12, -0.07)
    shape.quadraticCurveTo(direction * 0.04, -0.05, 0, 0)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 16 })
  }, [side])

  return <mesh geometry={geometry} position={[0, -0.84, 0.46]} rotation={[0, side * 0.04, side * -0.06]} castShadow>
    <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
  </mesh>
}

function TiedRibbon() {
  return <group position={[0, 0.35, 0]}>
    <mesh position={[0, -0.84, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.4, 0.055, 8, 48]} />
      <meshStandardMaterial color="#d2b24e" roughness={0.82} />
    </mesh>
    <RibbonTail side={-1} />
    <RibbonTail side={1} />
    <RibbonLoop side={-1} color="#d1ae48" />
    <RibbonLoop side={1} color="#f0d77d" />
    <mesh position={[0, -0.84, 0.54]} scale={[0.12, 0.09, 0.07]} castShadow>
      <sphereGeometry args={[1, 14, 10]} />
      <meshStandardMaterial color="#9d792c" roughness={0.82} />
    </mesh>
  </group>
}

function flowerSpec(type, position, facing, seed, size = 1) {
  const proportion = type === 'hydrangea' ? 0.84 : type === 'lily' ? 1.14 : type === 'tulip' ? 1.1 : 1.08
  return {
    id: type === 'rose' ? 'peony' : type === 'lily' ? (seed % 2 ? 'tiger-lily' : 'flame-lily') : type === 'tulip' ? 'blue-tulip' : 'hydrangea',
    type,
    position,
    facing: normalize3(facing),
    size: size * proportion,
    tone: seed % 3 === 0 ? 'rosePeach' : seed % 3 === 1 ? 'roseCream' : 'roseBlush',
  }
}

function makeFlowerRing({ types, y, radius, phase = 0, layer = 0, size = 1, faceOut = 0.2 }) {
  return Array.from({ length: types.length }, (_, index) => {
    const angle = (Math.PI * 2 * index) / types.length + phase
    const type = types[index]
    const position = [
      Math.cos(angle) * radius,
      y + Math.sin(angle * 3 + layer) * 0.1,
      Math.sin(angle) * radius,
    ]
    const facing = [Math.cos(angle) * faceOut, Math.sqrt(1 - faceOut * faceOut), Math.sin(angle) * faceOut]
    const flowerSize = size * (0.94 + noise(index * 3.7 + layer) * 0.16)
    return flowerSpec(type, position, facing, index + layer * 17, flowerSize)
  })
}

const flowersToBuild = [
  ...makeFlowerRing({
    types: ['lily', 'tulip', 'lily', 'tulip', 'lily', 'tulip', 'lily', 'tulip', 'lily', 'tulip', 'lily', 'tulip'],
    y: 2.7, radius: 1.98, layer: 0, size: 0.92, faceOut: 0.78,
  }),
  ...makeFlowerRing({
    types: ['rose', 'hydrangea', 'rose', 'hydrangea', 'rose', 'hydrangea', 'rose', 'hydrangea'],
    y: 2.9, radius: 1.25, phase: Math.PI / 8, layer: 1, size: 0.78, faceOut: 0.34,
  }),
  ...makeFlowerRing({
    types: ['rose', 'lily', 'hydrangea', 'tulip', 'rose', 'lily', 'hydrangea', 'tulip'],
    y: 2.72, radius: 1.62, phase: Math.PI / 8, layer: 4, size: 0.67, faceOut: 0.48,
  }),
  ...makeFlowerRing({
    types: ['hydrangea', 'rose', 'hydrangea', 'rose', 'hydrangea', 'rose'],
    y: 2.55, radius: 0.66, phase: Math.PI / 6, layer: 2, size: 0.74, faceOut: 0.14,
  }),
  ...makeFlowerRing({
    types: ['lily', 'tulip', 'lily', 'tulip'],
    y: 3.38, radius: 0.36, phase: Math.PI / 4, layer: 3, size: 0.76, faceOut: 0.38,
  }),
]

function addSprig(list, base, index) {
  const startAt = 0.38 + index * 0.18
  const direction = index % 2 ? -1 : 1
  const top = [base[0] + direction * 0.16, base[1] + 1.05, base[2] - 0.1]
  addLine(list, base, top, '#66845e', voxel * 0.78, startAt, startAt + 0.95)
  for (let bell = 0; bell < 5; bell += 1) {
    const t = 0.34 + bell * 0.12
    const point = [
      base[0] + (top[0] - base[0]) * t + direction * 0.17,
      base[1] + (top[1] - base[1]) * t - bell * 0.075,
      base[2] + (top[2] - base[2]) * t + 0.04,
    ]
    addLine(list, [
      base[0] + (top[0] - base[0]) * t,
      base[1] + (top[1] - base[1]) * t,
      base[2] + (top[2] - base[2]) * t,
    ], point, '#82946d', voxel * 0.55, startAt + 0.5, startAt + 0.9)
    for (let dot = 0; dot < 7; dot += 1) {
      const angle = (dot / 7) * Math.PI * 2
      pushVoxel(list, [
        point[0] + Math.cos(angle) * 0.07,
        point[1] + (dot % 3) * 0.035,
        point[2] + Math.sin(angle) * 0.055,
      ], dot % 3 === 0 ? '#f7f2e6' : '#e8ecdd', voxel * 0.76, startAt + 0.95 + bell * 0.07, 'lily-valley')
    }
  }
}

function makeBouquetParticles() {
  const particles = []

  flowersToBuild.forEach((flower, index) => {
    const startAt = 0.2 + index * 0.14
    const [x, , z] = flower.position
    const frame = flowerFrame(flower.facing)
    const rootDepth = flower.type === 'hydrangea' ? -0.34 * flower.size : flower.type === 'rose' ? -0.18 * flower.size : -0.13 * flower.size
    const root = pointInFrame(flower.position, frame, 0, 0, rootDepth)
    const headRadius = Math.hypot(x, z)
    const headAngle = Math.atan2(z, x)
    const wrapExitRadius = Math.min(headRadius * 0.46, 0.78)
    const wrapExit = [Math.cos(headAngle) * wrapExitRadius, 1.86, Math.sin(headAngle) * wrapExitRadius]
    const stemFoot = [x * 0.12, -1.1, z * 0.12]
    const stemBend = [x * 0.2, -0.15, z * 0.2]
    addLine(particles, stemFoot, stemBend, '#496d50', voxel * 0.62, startAt, startAt + 0.22, flower.id)
    addLine(particles, stemBend, wrapExit, '#527750', voxel * 0.62, startAt + 0.22, startAt + 0.52, flower.id)
    addLine(particles, wrapExit, root, '#527750', voxel * 0.62, startAt + 0.52, startAt + 0.72, flower.id)
    addLeaf(particles, pointInFrame(flower.position, frame, 0, -0.5, -0.22), index * goldenAngle, 0.45, startAt + 0.34, 0.84, index)
    if (index % 2 === 0) {
      addLeaf(particles, pointInFrame(flower.position, frame, 0, -0.66, -0.18), index * goldenAngle + Math.PI, 0.4, startAt + 0.48, 0.78, index + 1)
    }
    const headAt = startAt + 0.62
    if (flower.type === 'rose') {
      addRose(particles, flower.position, flower.id, headAt, flower.tone, flower.size, frame)
    } else if (flower.type === 'hydrangea') {
      addHydrangea(particles, flower.position, headAt, flower.id, flower.size, frame)
    } else if (flower.type === 'lily') {
      addLily(particles, flower.position, headAt, flower.id, flower.size, frame)
    } else {
      addTulip(particles, flower.position, headAt, flower.id, flower.size, frame)
    }
    addCalyx(particles, flower.position, frame, flower.id, headAt + 0.16, flower.size)
  })

  for (let index = 0; index < 7; index += 1) {
    const angle = (Math.PI * 2 * index) / 7
    addSprig(particles, [Math.cos(angle) * 0.46, 0.66 + (index % 2) * 0.12, Math.sin(angle) * 0.4], index)
  }
  addGoldWrap(particles)
  return particles.sort((first, second) => first.at - second.at)
}

function BouquetVoxels({ particles, onSelect }) {
  const mesh = useRef()
  const helper = useMemo(() => new THREE.Object3D(), [])
  const animatedIndices = useMemo(() => particles.reduce((indices, particle, index) => {
    if (particle.morph || particle.fade) indices.push(index)
    return indices
  }, []), [particles])
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), [])

  useEffect(() => {
    if (!mesh.current) return
    const tint = new THREE.Color()
    particles.forEach((particle, index) => {
      mesh.current.setColorAt(index, tint.set(particle.color))
    })
    mesh.current.count = 0
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.instanceMatrix.needsUpdate = false
  }, [helper, particles])

  useFrame(({ clock }) => {
    if (!mesh.current) return
    const time = clock.elapsedTime
    let added = false
    while (mesh.current.count < particles.length && particles[mesh.current.count].at <= time) {
      const index = mesh.current.count
      const particle = particles[index]
      const initialPosition = particle.morph?.closedPosition || particle.position
      helper.position.set(...initialPosition)
      helper.scale.setScalar(particle.morph?.closedSize || particle.size)
      helper.updateMatrix()
      mesh.current.setMatrixAt(index, helper.matrix)
      mesh.current.count += 1
      added = true
    }
    let animated = false
    animatedIndices.forEach((index) => {
      if (index >= mesh.current.count) return
      const particle = particles[index]
      let position = particle.position
      let scale = particle.size
      if (particle.morph) {
        const progress = clamp01((time - particle.morph.startAt) / particle.morph.duration)
        const eased = progress * progress * (3 - 2 * progress)
        position = particle.morph.closedPosition.map((start, axis) => start + (particle.position[axis] - start) * eased)
        scale = particle.morph.closedSize + (particle.size - particle.morph.closedSize) * eased
        if (progress < 1) animated = true
      }
      if (particle.fade) {
        const progress = clamp01((time - particle.fade.startAt) / particle.fade.duration)
        const eased = progress * progress * (3 - 2 * progress)
        scale *= 1 - eased
        if (progress < 1) animated = true
      }
      if (!particle.morph || time < particle.morph.startAt + particle.morph.duration || particle.fade) {
        helper.position.set(...position)
        helper.scale.setScalar(scale)
        helper.updateMatrix()
        mesh.current.setMatrixAt(index, helper.matrix)
      }
    })
    if (added || animated) mesh.current.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh
    ref={mesh}
    args={[geometry, material, particles.length]}
    frustumCulled={false}
    onClick={(event) => {
      const particle = particles[event.instanceId]
      if (!particle?.flowerId) return
      event.stopPropagation()
      onSelect?.(particle.flowerId)
    }}
  />
}

function MapGround() {
  const pathGeometry = useMemo(() => {
    const points = [
      [-4.2, -2.13, 0.95], [-3.4, -2.13, 1.55], [-2.35, -2.13, 1.34],
      [-1.4, -2.13, 1.95], [-0.25, -2.13, 1.62], [0.8, -2.13, 2.05],
      [1.9, -2.13, 1.72], [2.85, -2.13, 2.1], [4.05, -2.13, 1.25],
    ].map((point) => new THREE.Vector3(...point))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 84, 0.035, 6, false)
  }, [])
  const footpathGeometry = useMemo(() => {
    const points = [
      [-3.7, -2.125, -1.3], [-2.7, -2.125, -0.85], [-1.9, -2.125, -0.25],
      [-0.8, -2.125, 0.15], [0.05, -2.125, 1.55],
    ].map((point) => new THREE.Vector3(...point))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 50, 0.022, 5, false)
  }, [])
  const streamGeometry = useMemo(() => {
    const points = [
      [-3.85, -2.12, 2.35], [-3.25, -2.12, 2.05], [-2.8, -2.12, 2.23],
    ].map((point) => new THREE.Vector3(...point))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 28, 0.045, 6, false)
  }, [])

  const patches = [
    { position: [-3.15, -2.155, -1.45], scale: [1.05, 0.64, 1], color: '#cad5b7' },
    { position: [2.85, -2.155, -1.72], scale: [1.18, 0.7, 1], color: '#c5d2b1' },
    { position: [-2.3, -2.155, 2.6], scale: [0.9, 0.46, 1], color: '#d2dbbf' },
    { position: [2.1, -2.155, 2.75], scale: [0.9, 0.54, 1], color: '#d2dbbf' },
    { position: [-3.7, -2.155, 0.1], scale: [0.54, 0.32, 1], color: '#d7cfad' },
    { position: [3.65, -2.155, 0.65], scale: [0.63, 0.36, 1], color: '#d7cfad' },
  ]
  const trees = [
    [-3.75, -0.35], [-3.15, 0.15], [-2.8, -0.4], [-3.4, -1.05],
    [3.6, -0.7], [3.1, -1.2], [3.25, -0.2], [2.65, -1.55],
    [-3.9, 1.45], [3.9, 1.25], [-2.9, 3.45], [2.7, 3.6],
  ]
  const fieldRows = [
    { x: -3.2, z: -1.5, length: 0.7, turn: -0.35 }, { x: -3.2, z: -1.28, length: 0.7, turn: -0.35 },
    { x: -3.2, z: -1.06, length: 0.7, turn: -0.35 }, { x: -2.85, z: -1.56, length: 0.58, turn: -0.35 },
    { x: 2.8, z: -1.88, length: 0.85, turn: 0.45 }, { x: 2.8, z: -1.62, length: 0.85, turn: 0.45 },
    { x: 2.8, z: -1.36, length: 0.85, turn: 0.45 }, { x: 3.15, z: -1.94, length: 0.58, turn: 0.45 },
  ]
  const mapMarkers = [[0.3, 2.55], [-1.55, 1.85], [2.55, 1.8]]

  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.18, 0]}>
      <circleGeometry args={[5, 64]} />
      <meshStandardMaterial color="#e7e1c9" roughness={0.96} />
    </mesh>
    <mesh position={[0, -2.145, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[4.84, 0.025, 5, 96]} />
      <meshStandardMaterial color="#bda66d" roughness={0.94} />
    </mesh>
    <mesh position={[0, -2.148, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[4.34, 0.012, 4, 96]} />
      <meshStandardMaterial color="#b8c2a3" roughness={0.98} />
    </mesh>
    {patches.map((patch, index) => <mesh key={index} position={patch.position} rotation={[-Math.PI / 2, 0, 0]} scale={patch.scale}>
      <circleGeometry args={[1, 24]} />
      <meshStandardMaterial color={patch.color} roughness={1} />
    </mesh>)}
    <mesh geometry={pathGeometry}>
      <meshStandardMaterial color="#b79d70" roughness={0.95} />
    </mesh>
    <mesh geometry={footpathGeometry}>
      <meshStandardMaterial color="#d3c295" roughness={0.98} />
    </mesh>
    <mesh geometry={streamGeometry}>
      <meshStandardMaterial color="#9db9b4" roughness={0.86} />
    </mesh>
    <mesh position={[-3.03, -2.115, 2.12]} rotation={[-Math.PI / 2, 0, -0.28]} scale={[0.58, 0.32, 1]}>
      <circleGeometry args={[1, 24]} />
      <meshStandardMaterial color="#a9c3bd" roughness={0.8} />
    </mesh>
    <mesh position={[-3.03, -2.106, 2.12]} rotation={[-Math.PI / 2, 0, -0.28]} scale={[0.58, 0.32, 1]}>
      <ringGeometry args={[0.91, 1, 24]} />
      <meshStandardMaterial color="#eee3c5" roughness={0.9} />
    </mesh>
    {fieldRows.map((row, index) => <mesh key={`field-${index}`} position={[row.x, -2.12, row.z]} rotation={[0, row.turn, 0]}>
      <boxGeometry args={[row.length, 0.018, 0.025]} />
      <meshStandardMaterial color="#9eaa83" roughness={1} />
    </mesh>)}
    {trees.map(([x, z], index) => <group key={index} position={[x, -2, z]}>
      <mesh position={[0, 0, 0]}>
        <coneGeometry args={[0.16, 0.36, 5]} />
        <meshStandardMaterial color="#638260" roughness={1} />
      </mesh>
      <mesh position={[0.18, -0.035, 0.1]}>
        <coneGeometry args={[0.105, 0.22, 5]} />
        <meshStandardMaterial color="#819874" roughness={1} />
      </mesh>
    </group>)}
    <group position={[3.35, -2.18, 2.82]}>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.48, 0.28, 0.42]} />
        <meshStandardMaterial color="#e9dfbf" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.38, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.36, 0.26, 4]} />
        <meshStandardMaterial color="#bd9b54" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.14, 0.216]}>
        <boxGeometry args={[0.1, 0.14, 0.012]} />
        <meshStandardMaterial color="#9eb8b4" roughness={0.85} />
      </mesh>
    </group>
    <group position={[-3.3, -2.115, -3.18]} rotation={[-Math.PI / 2, 0, 0]} scale={1.25}>
      <mesh>
        <torusGeometry args={[0.2, 0.018, 5, 24]} />
        <meshStandardMaterial color="#b99a53" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.1, 0.012]}>
        <boxGeometry args={[0.025, 0.17, 0.025]} />
        <meshStandardMaterial color="#68866d" roughness={0.9} />
      </mesh>
      <mesh position={[0.1, 0, 0.012]}>
        <boxGeometry args={[0.17, 0.025, 0.025]} />
        <meshStandardMaterial color="#68866d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.11, 0.03]}>
        <coneGeometry args={[0.055, 0.1, 3]} />
        <meshStandardMaterial color="#c7a650" roughness={0.8} />
      </mesh>
    </group>
    <mesh position={[0.3, -2.115, 2.55]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.15, 12]} />
      <meshStandardMaterial color="#d3ad62" roughness={0.85} />
    </mesh>
    {mapMarkers.slice(1).map(([x, z], index) => <mesh key={`marker-${index}`} position={[x, -2.115, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.12, 12]} />
      <meshStandardMaterial color={index ? '#9eb8b4' : '#c8ac61'} roughness={0.85} />
    </mesh>)}
  </group>
}

function SceneContents({ particles, onSelect, autoRotate, introRotate, onIntroComplete }) {
  useEffect(() => {
    const timeout = window.setTimeout(() => onIntroComplete(false), 11400)
    return () => window.clearTimeout(timeout)
  }, [onIntroComplete])

  return <>
    <ambientLight intensity={1.25} />
    <directionalLight position={[-4, 7, 6]} intensity={2.1} color="#fff3d8" />
    <directionalLight position={[4, 3, -3]} intensity={0.9} color="#c9d6c0" />
    <pointLight position={[0, 3.3, 2.8]} intensity={11} distance={9} color="#ffe5aa" />
    <MapGround />
    <TiedRibbon />
    <BouquetVoxels particles={particles} onSelect={onSelect} />
    <OrbitControls
      autoRotate={autoRotate || introRotate}
      autoRotateSpeed={introRotate ? 7.2 : 0.65}
      enablePan={false}
      minDistance={6}
      maxDistance={12}
      minPolarAngle={0.18}
      maxPolarAngle={2.28}
      target={[0, 1.2, 0]}
    />
  </>
}

export default function PixelBouquetScene({ onSelect, autoRotate, introRotate, onIntroComplete }) {
  const particles = useMemo(() => makeBouquetParticles(), [])
  return <Canvas
    camera={{ position: [0, 6.2, 12.2], fov: 43 }}
    dpr={[1, 1.5]}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
  >
    <SceneContents
      particles={particles}
      onSelect={onSelect}
      autoRotate={autoRotate}
      introRotate={introRotate}
      onIntroComplete={onIntroComplete}
    />
  </Canvas>
}
