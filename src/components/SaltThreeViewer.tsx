import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCw, RotateCcw } from 'lucide-react';
import type { ModelType } from '../types/domain';

interface SaltThreeViewerProps {
  productName: string;
  modelType: ModelType;
  categoryLabel: string;
  particleSize: string;
  fallbackImage: string;
}

type CameraPreset = 'angle' | 'front' | 'top' | 'macro';
type LightingMode = 'studio' | 'gallery' | 'inspect';

const PRESET_POSITIONS: Record<CameraPreset, THREE.Vector3> = {
  angle: new THREE.Vector3(3.4, 2.5, 4.1),
  front: new THREE.Vector3(0, 1.35, 4.9),
  top: new THREE.Vector3(0.15, 5.2, 1.35),
  macro: new THREE.Vector3(1.85, 1.55, 2.35),
};

const _targetPos = new THREE.Vector3();

function createLabelTexture(productName: string, categoryLabel: string, particleSize: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#171717';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#D9A0A0';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    ctx.fillStyle = '#D9A0A0';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('NATION GROUP – FAST TARGET CO.', 48, 66);

    ctx.fillStyle = '#F8F6F2';
    ctx.font = '700 38px sans-serif';
    ctx.fillText(productName.slice(0, 34), 48, 126);

    ctx.fillStyle = '#D6CEC2';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(`${categoryLabel}  ·  ${particleSize.slice(0, 36)}`, 48, 174);

    ctx.fillStyle = '#9C9488';
    ctx.font = '500 18px monospace';
    ctx.fillText('ORIGIN: PAKISTAN  ·  EXPORT SPEC', 48, 214);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createSaltVeinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#E8B6B4');
    grad.addColorStop(0.35, '#D99997');
    grad.addColorStop(0.7, '#F2CFCB');
    grad.addColorStop(1, '#CC8683');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Deterministic natural mineral strata bands
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      const yBase = (i * 19) % 512;
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= 512; x += 32) {
        const wave = Math.sin(x * 0.02 + i * 0.9) * 14 + Math.cos(x * 0.045 - i) * 6;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,245,244,0.34)' : 'rgba(155,82,82,0.18)';
      ctx.lineWidth = (i % 4) + 1.5;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(23,23,23,0.45)');
    grad.addColorStop(0.55, 'rgba(23,23,23,0.16)');
    grad.addColorStop(1, 'rgba(23,23,23,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SaltThreeViewer: React.FC<SaltThreeViewerProps> = ({
  productName,
  modelType,
  categoryLabel,
  particleSize,
  fallbackImage,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('angle');
  const [lighting, setLighting] = useState<LightingMode>('studio');
  const [explode, setExplode] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [hudOpen, setHudOpen] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const stateRef = useRef({
    preset: 'angle' as CameraPreset,
    lighting: 'studio' as LightingMode,
    explode: 0,
    autoRotate: true,
    transitionActive: false,
  });

  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current.preset = preset;
    stateRef.current.transitionActive = true;
    requestRenderRef.current?.();
  }, [preset]);

  useEffect(() => {
    stateRef.current.lighting = lighting;
    requestRenderRef.current?.();
  }, [lighting]);

  useEffect(() => {
    stateRef.current.explode = explode;
    requestRenderRef.current?.();
  }, [explode]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
    requestRenderRef.current?.();
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE6');
    scene.fog = new THREE.FogExp2('#EFECE6', 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.copy(PRESET_POSITIONS.angle);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !isSoftwareGl && !prefersReducedMotion;
    controls.autoRotateSpeed = 0.75;

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#FAF8F5', '#C7BEB2', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5EA', 2.2);
    keyLight.position.set(4.5, 7, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#FFD9D9', 1.1);
    rimLight.position.set(-4.5, 3.8, -4.2);
    scene.add(rimLight);

    const emberLight = new THREE.PointLight('#FFB38A', 0, 5.5, 2);
    emberLight.position.set(0, 1.1, 0);
    scene.add(emberLight);

    // Pedestal & Grounding Contact Shadow
    const disposables: Array<{ dispose: () => void }> = [envTex];
    const shadowTex = createContactShadowTexture();
    disposables.push(shadowTex);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    scene.add(shadowPlane);
    disposables.push(shadowPlane.geometry, shadowPlane.material);

    const stonePlinthGeo = new THREE.CylinderGeometry(1.55, 1.62, 0.14, 64);
    const stonePlinthMat = new THREE.MeshStandardMaterial({
      color: '#D6CEC2',
      roughness: 0.82,
      metalness: 0.04,
    });
    const stonePlinth = new THREE.Mesh(stonePlinthGeo, stonePlinthMat);
    stonePlinth.position.y = 0.07;
    stonePlinth.receiveShadow = true;
    scene.add(stonePlinth);
    disposables.push(stonePlinthGeo, stonePlinthMat);

    // Composite 3D Subject Group
    const subjectGroup = new THREE.Group();
    subjectGroup.position.y = 0.14;
    scene.add(subjectGroup);

    const lidGroup = new THREE.Group();
    const crystalCoreGroup = new THREE.Group();
    const saltVeinTex = createSaltVeinTexture();
    saltVeinTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    disposables.push(saltVeinTex);

    if (modelType === 'salt-block') {
      // Slatted Timber Export Pallet + Precision Sawn Salt Block + Export Straps
      const woodMat = new THREE.MeshStandardMaterial({ color: '#9C7B56', roughness: 0.85, metalness: 0.02 });
      const strapMat = new THREE.MeshStandardMaterial({ color: '#171717', roughness: 0.4, metalness: 0.25 });
      const clipMat = new THREE.MeshStandardMaterial({ color: '#B7B7B7', roughness: 0.25, metalness: 0.9 });
      disposables.push(woodMat, strapMat, clipMat);

      for (let i = -1; i <= 1; i++) {
        const runner = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.24), woodMat);
        runner.position.set(0, 0.06, i * 0.68);
        runner.castShadow = true;
        runner.receiveShadow = true;
        subjectGroup.add(runner);
        disposables.push(runner.geometry);
      }
      for (let i = -2; i <= 2; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.7), woodMat);
        slat.position.set(i * 0.42, 0.145, 0);
        slat.castShadow = true;
        slat.receiveShadow = true;
        subjectGroup.add(slat);
        disposables.push(slat.geometry);
      }

      // Beveled Salt Block using ExtrudeGeometry
      const blockShape = new THREE.Shape();
      const bw = 0.72;
      const bd = 0.48;
      blockShape.moveTo(-bw, -bd);
      blockShape.lineTo(bw, -bd);
      blockShape.lineTo(bw, bd);
      blockShape.lineTo(-bw, bd);
      blockShape.closePath();

      const blockGeo = new THREE.ExtrudeGeometry(blockShape, {
        depth: 0.72,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.04,
        bevelThickness: 0.04,
      });
      blockGeo.center();
      const blockMat = new THREE.MeshPhysicalMaterial({
        map: saltVeinTex,
        bumpMap: saltVeinTex,
        bumpScale: 0.015,
        roughness: 0.36,
        metalness: 0.02,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
      });
      const mainBlock = new THREE.Mesh(blockGeo, blockMat);
      mainBlock.position.y = 0.57;
      mainBlock.castShadow = true;
      mainBlock.receiveShadow = true;
      crystalCoreGroup.add(mainBlock);
      subjectGroup.add(crystalCoreGroup);
      disposables.push(blockGeo, blockMat);

      // Top Second Layered Slab (separates in Exploded View)
      const topSlab = new THREE.Mesh(blockGeo, blockMat);
      topSlab.scale.set(0.92, 0.45, 0.92);
      topSlab.position.y = 1.18;
      topSlab.castShadow = true;
      lidGroup.add(topSlab);

      // Strapping & Metal Clips
      [-0.4, 0.4].forEach((xOffset) => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.86, 1.06), strapMat);
        strap.position.set(xOffset, 0.57, 0);
        subjectGroup.add(strap);
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.12), clipMat);
        clip.position.set(xOffset, 1.01, 0);
        subjectGroup.add(clip);
        disposables.push(strap.geometry, clip.geometry);
      });
      subjectGroup.add(lidGroup);
    } else if (modelType === 'salt-lamp') {
      // Carved Himalayan Monolith + Walnut Base + Brass Collar + Internal Ember Glow
      const woodBaseMat = new THREE.MeshStandardMaterial({ color: '#3E2A1E', roughness: 0.55, metalness: 0.06 });
      const brassMat = new THREE.MeshStandardMaterial({ color: '#C5A059', roughness: 0.22, metalness: 0.92 });
      const cordMat = new THREE.MeshStandardMaterial({ color: '#171717', roughness: 0.65, metalness: 0.1 });
      disposables.push(woodBaseMat, brassMat, cordMat);

      const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.18, 48), woodBaseMat);
      baseMesh.position.y = 0.09;
      baseMesh.castShadow = true;
      baseMesh.receiveShadow = true;
      subjectGroup.add(baseMesh);

      const collarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.05, 48), brassMat);
      collarMesh.position.y = 0.205;
      subjectGroup.add(collarMesh);

      const grommet = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 16), cordMat);
      grommet.rotation.z = Math.PI / 2;
      grommet.position.set(0.75, 0.08, 0);
      subjectGroup.add(grommet);
      disposables.push(baseMesh.geometry, collarMesh.geometry, grommet.geometry);

      // Organic Carved Salt Monolith
      const rockGeo = new THREE.IcosahedronGeometry(0.74, 2);
      const posAttr = rockGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const vz = posAttr.getZ(i);
        const taper = vy > 0 ? 1 - vy * 0.28 : 1.05;
        const n = 1 + 0.11 * Math.sin(vx * 5.2 + vy * 3.1) * Math.cos(vz * 4.7);
        posAttr.setXYZ(i, vx * taper * n, vy * 1.45 + 0.96, vz * taper * n);
      }
      rockGeo.computeVertexNormals();

      const rockMat = new THREE.MeshPhysicalMaterial({
        map: saltVeinTex,
        color: '#EEA99F',
        emissive: '#D86A42',
        emissiveIntensity: 0.35,
        roughness: 0.42,
        metalness: 0.0,
        clearcoat: 0.18,
      });
      const monolith = new THREE.Mesh(rockGeo, rockMat);
      monolith.castShadow = true;
      monolith.receiveShadow = true;
      lidGroup.add(monolith);
      subjectGroup.add(lidGroup);

      // Inner LED / Bulb Core visible when Exploded slider rises
      const bulbGeo = new THREE.SphereGeometry(0.14, 24, 24);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: '#FFF1D6',
        emissive: '#FFAE52',
        emissiveIntensity: 1.5,
      });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.y = 0.42;
      crystalCoreGroup.add(bulb);
      subjectGroup.add(crystalCoreGroup);
      disposables.push(rockGeo, rockMat, bulbGeo, bulbMat);
      emberLight.intensity = 2.4;
    } else {
      // Realistic Transparent Glass Export Container filled with Pink Salt Crystals / Fine Granules
      const labelTex = createLabelTexture(productName, categoryLabel, particleSize);
      labelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      disposables.push(labelTex);

      // Outer Borosilicate Glass Jar Profile (LatheGeometry)
      const points = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.76, 0.0),
        new THREE.Vector2(0.84, 0.08),
        new THREE.Vector2(0.84, 1.52),
        new THREE.Vector2(0.76, 1.66),
        new THREE.Vector2(0.68, 1.72),
        new THREE.Vector2(0.68, 1.88),
      ];
      const jarGeo = new THREE.LatheGeometry(points, 64);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        roughness: 0.06,
        metalness: 0.0,
        transmission: isSoftwareGl ? 0 : 0.92,
        transparent: true,
        opacity: isSoftwareGl ? 0.34 : 1.0,
        ior: 1.52,
        thickness: 0.25,
        clearcoat: 1.0,
        depthWrite: false,
      });
      const jarMesh = new THREE.Mesh(jarGeo, glassMat);
      jarMesh.renderOrder = 3;
      subjectGroup.add(jarMesh);
      disposables.push(jarGeo, glassMat);

      // Wrap-around Export Label Band (around lower/mid jar)
      const labelGeo = new THREE.CylinderGeometry(0.844, 0.844, 0.44, 64, 1, true);
      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.45,
        metalness: 0.05,
        side: THREE.DoubleSide,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.y = 0.52;
      labelMesh.renderOrder = 4;
      subjectGroup.add(labelMesh);
      disposables.push(labelGeo, labelMat);

      // Silicone Inner Gasket + Anodized Charcoal Lid + Brass Medallion
      const gasketGeo = new THREE.TorusGeometry(0.67, 0.028, 12, 48);
      const gasketMat = new THREE.MeshStandardMaterial({ color: '#D9A0A0', roughness: 0.65, metalness: 0.0 });
      const gasketMesh = new THREE.Mesh(gasketGeo, gasketMat);
      gasketMesh.rotation.x = Math.PI / 2;
      gasketMesh.position.y = 1.88;
      lidGroup.add(gasketMesh);

      const capGeo = new THREE.CylinderGeometry(0.73, 0.73, 0.24, 64);
      const capMat = new THREE.MeshPhysicalMaterial({
        color: '#1F1F1F',
        roughness: 0.24,
        metalness: 0.88,
        anisotropy: 0.8,
        clearcoat: 0.3,
      });
      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.position.y = 1.98;
      capMesh.castShadow = true;
      lidGroup.add(capMesh);

      const medallionGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.025, 48);
      const medallionMat = new THREE.MeshStandardMaterial({
        color: '#D9A0A0',
        roughness: 0.25,
        metalness: 0.82,
      });
      const medallion = new THREE.Mesh(medallionGeo, medallionMat);
      medallion.position.y = 2.11;
      lidGroup.add(medallion);
      subjectGroup.add(lidGroup);
      disposables.push(gasketGeo, gasketMat, capGeo, capMat, medallionGeo, medallionMat);

      // Instanced Mineral Salt Crystals inside the jar
      const isFine = modelType === 'fine-grain';
      const crystalCount = isFine ? 340 : 185;
      const crystalGeo = isFine ? new THREE.OctahedronGeometry(0.065, 0) : new THREE.DodecahedronGeometry(0.115, 0);
      const crystalMat = new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        roughness: isFine ? 0.55 : 0.28,
        metalness: 0.0,
        clearcoat: isFine ? 0.1 : 0.45,
        flatShading: true,
      });
      const instancedCrystals = new THREE.InstancedMesh(crystalGeo, crystalMat, crystalCount);
      instancedCrystals.renderOrder = 1;

      const dummy = new THREE.Object3D();
      const tint = new THREE.Color();
      const palette = ['#F2C9C7', '#E3A4A2', '#D98E8B', '#F8ECEB', '#CC7D7A', '#E8B8B3'];

      for (let i = 0; i < crystalCount; i++) {
        // Deterministic quasi-random packing inside cylinder radius 0.68, height 0.1 to 1.48
        const hNorm = (i + 0.5) / crystalCount;
        const y = 0.1 + hNorm * 1.38;
        const angle = i * 2.39996; // golden angle
        const r = Math.sqrt(((i * 37) % 100) / 100) * 0.62;
        dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
        dummy.rotation.set((i * 1.1) % Math.PI, (i * 0.7) % Math.PI, (i * 0.4) % Math.PI);
        const s = isFine ? 0.8 + ((i * 13) % 7) * 0.08 : 0.72 + ((i * 17) % 9) * 0.09;
        dummy.scale.set(s, s * (0.85 + (i % 3) * 0.14), s);
        dummy.updateMatrix();
        instancedCrystals.setMatrixAt(i, dummy.matrix);
        tint.set(palette[i % palette.length]);
        instancedCrystals.setColorAt(i, tint);
      }
      instancedCrystals.instanceMatrix.needsUpdate = true;
      if (instancedCrystals.instanceColor) instancedCrystals.instanceColor.needsUpdate = true;
      instancedCrystals.computeBoundingSphere();

      crystalCoreGroup.add(instancedCrystals);
      subjectGroup.add(crystalCoreGroup);
      disposables.push(crystalGeo, crystalMat);

      // Stainless Steel Tasting Scoop alongside container
      const scoopGroup = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({ color: '#D4D6D8', roughness: 0.2, metalness: 0.92 });
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 16), steelMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(1.16, 0.06, 0.52);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.22, 16, 1, false, 0, Math.PI), steelMat);
      bowl.rotation.z = Math.PI / 2;
      bowl.rotation.x = Math.PI / 2;
      bowl.position.set(0.84, 0.07, 0.52);
      scoopGroup.add(handle, bowl);
      scoopGroup.rotation.y = -0.45;
      subjectGroup.add(scoopGroup);
      disposables.push(steelMat, handle.geometry, bowl.geometry);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Cancel scripted camera glide when user grabs controls
    const handleControlStart = () => {
      stateRef.current.transitionActive = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Lighting update helper
    const applyLightingMode = (mode: LightingMode) => {
      if (mode === 'studio') {
        scene.background = new THREE.Color('#EFECE6');
        (scene.fog as THREE.FogExp2).color.set('#EFECE6');
        keyLight.intensity = 2.2;
        hemiLight.intensity = 0.85;
        rimLight.intensity = 1.1;
      } else if (mode === 'gallery') {
        scene.background = new THREE.Color('#22201E');
        (scene.fog as THREE.FogExp2).color.set('#22201E');
        keyLight.intensity = 1.75;
        hemiLight.intensity = 0.45;
        rimLight.intensity = 1.65;
      } else {
        scene.background = new THREE.Color('#F8F6F2');
        (scene.fog as THREE.FogExp2).color.set('#F8F6F2');
        keyLight.intensity = 2.6;
        hemiLight.intensity = 1.15;
        rimLight.intensity = 0.9;
      }
    };

    // Frame pacing loop (smooth GPU rAF or paced software WebGL)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(dt: number) {
      applyLightingMode(stateRef.current.lighting);

      // Exploded / Open Lid damping
      const targetLidY = (stateRef.current.explode / 100) * 0.72;
      const targetCrystalY = (stateRef.current.explode / 100) * 0.16;
      lidGroup.position.y = THREE.MathUtils.damp(lidGroup.position.y, targetLidY, 8, dt);
      crystalCoreGroup.position.y = THREE.MathUtils.damp(crystalCoreGroup.position.y, targetCrystalY, 8, dt);

      // Camera preset damping
      if (stateRef.current.transitionActive) {
        _targetPos.copy(PRESET_POSITIONS[stateRef.current.preset]);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6.5, dt);
        if (camera.position.distanceTo(_targetPos) < 0.03) {
          stateRef.current.transitionActive = false;
        }
      }

      controls.autoRotate = stateRef.current.autoRotate && !isSoftwareGl && !prefersReducedMotion;
      controls.update();
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        stepScene(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (
            renderDirty ||
            stateRef.current.transitionActive ||
            Math.abs(lidGroup.position.y - (stateRef.current.explode / 100) * 0.72) > 0.005 ||
            (stateRef.current.autoRotate && !isSoftwareGl && !prefersReducedMotion)
          ) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    const onControlChange = () => requestRender();
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [productName, modelType, categoryLabel, particleSize]);

  if (contextLost) {
    return (
      <div className="relative w-full h-full min-h-[420px] rounded-xl overflow-hidden bg-[#EFECE6] border border-[#D6CEC2]">
        <img
          src={fallbackImage}
          alt={productName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-4 left-4 right-4 bg-[#171717]/90 text-[#F8F6F2] px-4 py-2.5 rounded-lg text-xs">
          Interactive 3D view paused by browser graphics context. Showing high-resolution product photography.
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[440px] lg:min-h-[540px] rounded-xl overflow-hidden border border-[#D6CEC2] bg-[#EFECE6]">
      {/* Isolated WebGL mount node */}
      <div ref={mountRef} className="w-full h-full min-h-[440px] lg:min-h-[540px]" />

      {/* Minimal Top-Left Label */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <div className="bg-[#171717]/88 text-[#F8F6F2] px-3 py-1.5 rounded-md text-xs tracking-wide">
          <span>Interactive 3D Inspection</span>
          <span className="mx-2 text-[#D9A0A0]">·</span>
          <span className="text-[#D6CEC2]">Drag to rotate · Scroll to zoom</span>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[94%] max-w-[720px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setHudOpen((v) => !v)}
          className="mb-1.5 px-3 py-1 rounded-t-md bg-[#171717] text-[#F8F6F2] text-[11px] font-medium flex items-center gap-1.5 cursor-pointer hover:bg-[#292929] transition-colors"
        >
          {hudOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{hudOpen ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
        </button>

        {hudOpen && (
          <div className="w-full bg-[#171717]/95 text-[#F8F6F2] border border-[#292929] rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Camera Presets */}
            <div className="flex items-center gap-1">
              {(['angle', 'front', 'top', 'macro'] as CameraPreset[]).map((cam) => (
                <button
                  key={cam}
                  type="button"
                  onClick={() => setPreset(cam)}
                  className={`px-2.5 py-1 text-xs rounded transition-colors capitalize whitespace-nowrap cursor-pointer ${
                    preset === cam
                      ? 'bg-[#D9A0A0] text-[#171717] font-semibold'
                      : 'text-[#D6CEC2] hover:bg-[#292929]'
                  }`}
                >
                  {cam}
                </button>
              ))}
            </div>

            {/* Exploded / Open Container Slider */}
            <label className="flex items-center gap-2 text-xs text-[#D6CEC2]">
              <span className="whitespace-nowrap">Inspect Cutaway</span>
              <input
                type="range"
                min={0}
                max={100}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-20 accent-[#D9A0A0] cursor-pointer"
                aria-label="Inspect cutaway height"
              />
            </label>

            {/* Studio Lighting & Auto-Rotate */}
            <div className="flex items-center gap-1.5">
              {(['studio', 'gallery', 'inspect'] as LightingMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLighting(mode)}
                  className={`px-2 py-1 text-[11px] rounded capitalize whitespace-nowrap cursor-pointer transition-colors ${
                    lighting === mode
                      ? 'bg-[#F8F6F2] text-[#171717] font-semibold'
                      : 'text-[#D6CEC2] hover:bg-[#292929]'
                  }`}
                >
                  {mode}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="p-1.5 rounded bg-[#292929] text-[#F8F6F2] hover:bg-[#3A3A3A] transition-colors cursor-pointer"
                title={autoRotate ? 'Pause rotation' : 'Resume rotation'}
                aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
              >
                {autoRotate ? <RotateCw className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
