import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface CrystalParallaxBackdropProps {
  scrollProgress?: number;
}

export const CrystalParallaxBackdrop: React.FC<CrystalParallaxBackdropProps> = ({ scrollProgress = 0 }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(scrollProgress);

  useEffect(() => {
    progressRef.current = scrollProgress;
  }, [scrollProgress]);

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
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, 7.5);

    const key = new THREE.DirectionalLight('#FFEFE6', 2.0);
    key.position.set(4, 6, 5);
    scene.add(key);

    const fill = new THREE.HemisphereLight('#F8F6F2', '#523F3E', 0.95);
    scene.add(fill);

    const rim = new THREE.DirectionalLight('#D9A0A0', 1.25);
    rim.position.set(-4, -3, -2);
    scene.add(rim);

    // Instanced floating mineral salt crystals
    const count = 42;
    const crystalGeo = new THREE.DodecahedronGeometry(0.28, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.28,
      metalness: 0.05,
      flatShading: true,
    });
    const mesh = new THREE.InstancedMesh(crystalGeo, crystalMat, count);
    scene.add(mesh);

    const seeds = Array.from({ length: count }, (_, i) => ({
      x: ((i * 73) % 100) / 100 * 8.5 - 4.25,
      y: ((i * 41) % 100) / 100 * 5.2 - 2.6,
      z: ((i * 29) % 100) / 100 * 4.5 - 3.2,
      rx: i * 0.4,
      ry: i * 0.7,
      scale: 0.45 + ((i * 19) % 10) * 0.11,
      speed: 0.18 + ((i * 13) % 7) * 0.04,
    }));

    const palette = ['#D9A0A0', '#E8BEB9', '#F4DFDD', '#C98A88', '#D6CEC2'];
    const color = new THREE.Color();
    seeds.forEach((_, idx) => {
      color.set(palette[idx % palette.length]);
      mesh.setColorAt(idx, color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    const dummy = new THREE.Object3D();
    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    const clock = new THREE.Clock();

    const updateMatrices = (t: number) => {
      const scrollShift = progressRef.current * 1.4;
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        dummy.position.set(
          s.x + Math.sin(t * s.speed + i) * 0.16,
          s.y + Math.cos(t * s.speed * 0.8 + i) * 0.22 + scrollShift * (0.4 + (i % 3) * 0.2),
          s.z
        );
        dummy.rotation.set(s.rx + t * s.speed * 0.5, s.ry + t * s.speed * 0.7 + scrollShift, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    };

    updateMatrices(0);
    renderer.render(scene, camera);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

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

    const tick = () => {
      if (disposed) return;
      if (isVisible && !prefersReducedMotion) {
        updateMatrices(clock.getElapsedTime());
        renderer.render(scene, camera);
      }
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!prefersReducedMotion) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      crystalGeo.dispose();
      crystalMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full pointer-events-none" aria-hidden="true" />;
};
