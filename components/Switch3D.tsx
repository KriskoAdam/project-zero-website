'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODEL_URL = 'https://raw.githubusercontent.com/nikurou/Space_Product_Configurator/master/public/nintendo_switch/switch.gltf';

export function Switch3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer | undefined;
    let frame = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let model: THREE.Group | undefined;
    let disposed = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 8);

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    renderer.domElement.setAttribute('aria-label', 'Interactive realistic Nintendo Switch 3D model. Drag to rotate.');
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa5b5, 1.65));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(-3, 5, 7);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdce9ff, 1.15);
    fill.position.set(4, 1, 5);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4);
    rim.position.set(0, 3, -5);
    scene.add(rim);

    const root = new THREE.Group();
    scene.add(root);

    const onDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer?.domElement.setPointerCapture?.(event.pointerId);
      if (renderer) renderer.domElement.style.cursor = 'grabbing';
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging || !model) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      model.rotation.y += dx * 0.008;
      model.rotation.x = THREE.MathUtils.clamp(model.rotation.x + dy * 0.005, -0.55, 0.55);
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onUp = () => {
      dragging = false;
      if (renderer) renderer.domElement.style.cursor = 'grab';
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onUp);
    renderer.domElement.addEventListener('lostpointercapture', onUp);

    const loader = new GLTFLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;
        model.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => {
              if ('roughness' in material && typeof material.roughness === 'number') material.roughness = Math.max(0.28, material.roughness);
              material.needsUpdate = true;
            });
          }
        });
        model.rotation.set(-0.06, -0.22, 0);
        root.add(model);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        root.position.sub(center);
        model.updateMatrixWorld(true);
        const centeredBounds = new THREE.Box3().setFromObject(model);
        const sphere = centeredBounds.getBoundingSphere(new THREE.Sphere());
        const aspect = Math.max(0.5, host.clientWidth / Math.max(1, host.clientHeight));
        const verticalDistance = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
        const horizontalFov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect);
        const horizontalDistance = sphere.radius / Math.sin(horizontalFov / 2);
        camera.position.set(0, sphere.center.y, Math.max(verticalDistance, horizontalDistance) * 1.28);
        camera.near = 0.01;
        camera.far = 1000;
        camera.lookAt(sphere.center);
        camera.updateProjectionMatrix();
        setLoaded(true);
      },
      undefined,
      (error) => {
        console.error('Nintendo Switch 3D model failed to load:', error);
        if (!disposed) setFailed(true);
      }
    );

    const observer = new ResizeObserver(() => {
      if (!renderer || !host) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    observer.observe(host);

    const animate = () => {
      frame = requestAnimationFrame(animate);
      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer?.domElement.removeEventListener('pointerdown', onDown);
      renderer?.domElement.removeEventListener('pointermove', onMove);
      renderer?.domElement.removeEventListener('pointerup', onUp);
      renderer?.domElement.removeEventListener('pointercancel', onUp);
      renderer?.domElement.removeEventListener('lostpointercapture', onUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if ('map' in material) material.map?.dispose();
            material.dispose();
          });
        }
      });
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, []);

  return (
    <div className="switch-3d-wrap">
      {!loaded && !failed && <div className="switch-model-loading" aria-label="Loading 3D model"><span className="switch-loading-mark"><i /><i /></span><span>LOADING 3D MODEL</span></div>}
      {failed && <div className="switch-model-error">3D model could not be loaded.</div>}
      <div ref={hostRef} className="switch-3d-canvas" />
    </div>
  );
}
