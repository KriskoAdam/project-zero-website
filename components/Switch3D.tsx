'use client';

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useEffect, useRef } from 'react';

declare global {
  interface Window { THREE?: any; }
}

export function Switch3D() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: any;
    let frame = 0;
    let observer: ResizeObserver | undefined;
    let cleanup = () => {};
    let disposed = false;

    const start = () => {
      const THREE = window.THREE;
      if (!THREE || disposed || !host) return;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0.35, 7.8);
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.domElement.setAttribute('aria-label', 'Interactive 3D Nintendo Switch model. Drag to rotate.');
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xdceeff, 0x172334, 2.0));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(-3, 5, 7); scene.add(key);
      const rim = new THREE.DirectionalLight(0x53c9f2, 1.1);
      rim.position.set(4, 1, -4); scene.add(rim);

      const device = new THREE.Group();
      scene.add(device);

      const mat = (color: number, metalness = 0.12, roughness = 0.38) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
      const dark = mat(0x10151d, 0.35, 0.28);
      const edge = mat(0x252d38, 0.55, 0.28);
      const blue = mat(0x16b8df, 0.18, 0.3);
      const red = mat(0xf05a4f, 0.16, 0.32);
      const black = mat(0x080b10, 0.12, 0.22);
      const button = mat(0x171d25, 0.25, 0.24);
      const white = mat(0xdfe9f3, 0.08, 0.35);

      const box = (parent: any, w: number, h: number, d: number, material: any, x: number, y: number, z: number, radius = 0.05) => {
        const geometry = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      };
      const cylinder = (parent: any, radius: number, depth: number, material: any, x: number, y: number, z: number) => {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 32), material);
        mesh.rotation.x = Math.PI / 2;
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      };

      box(device, 3.65, 2.05, 0.18, edge, 0, 0, 0);
      box(device, 3.55, 1.96, 0.18, dark, 0, 0, 0.035);
      box(device, 3.18, 1.72, 0.025, black, 0, 0, 0.14);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.08, 1.62), new THREE.MeshBasicMaterial({ color: 0x14283d }));
      screen.position.set(0, 0, 0.158); device.add(screen);

      const screenCanvas = document.createElement('canvas');
      screenCanvas.width = 1024; screenCanvas.height = 512;
      const ctx = screenCanvas.getContext('2d');
      if (ctx) {
        const g = ctx.createLinearGradient(0, 0, 1024, 512);
        g.addColorStop(0, '#062f45'); g.addColorStop(.48, '#17243a'); g.addColorStop(1, '#5b203c');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
        const glow = ctx.createRadialGradient(510, 250, 20, 510, 250, 390);
        glow.addColorStop(0, 'rgba(80,190,230,.38)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow; ctx.fillRect(0, 0, 1024, 512);
        ctx.fillStyle = '#f2f6fb'; ctx.font = 'bold 82px Arial'; ctx.textAlign = 'center';
        ctx.fillText('PROJECT ZERO', 512, 285);
        ctx.font = '28px monospace'; ctx.fillStyle = '#9bc9df'; ctx.fillText('SECURITY RESEARCH', 512, 335);
        const texture = new THREE.CanvasTexture(screenCanvas);
        texture.encoding = THREE.sRGBEncoding;
        screen.material = new THREE.MeshBasicMaterial({ map: texture });
      }

      box(device, 0.53, 2.12, 0.22, blue, -2.02, 0, 0.015);
      box(device, 0.53, 2.12, 0.22, red, 2.02, 0, 0.015);
      cylinder(device, 0.16, 0.08, button, -2.02, 0.43, 0.155);
      cylinder(device, 0.16, 0.08, button, 2.02, -0.48, 0.155);
      cylinder(device, 0.12, 0.06, edge, -2.02, 0.43, 0.21);
      cylinder(device, 0.12, 0.06, edge, 2.02, -0.48, 0.21);

      const small = (x: number, y: number, color = button, r = 0.075) => cylinder(device, r, 0.07, color, x, y, 0.17);
      small(-2.02, -0.23, button, .07); small(-1.86, -0.39, button, .07); small(-2.18, -0.39, button, .07); small(-2.02, -0.55, button, .07);
      small(1.86, .32, button, .07); small(2.18, .32, button, .07); small(2.02, .48, button, .07); small(2.02, .16, button, .07);
      box(device, .12, .12, .06, button, -2.02, -.79, .16);
      box(device, .12, .12, .06, button, 2.02, -.79, .16);
      box(device, .14, .035, .05, white, -2.02, .82, .17);
      box(device, .14, .035, .05, white, 2.02, .82, .17);

      device.rotation.set(-0.08, -0.18, 0);
      let dragging = false, lastX = 0, lastY = 0, velocity = 0;
      const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; renderer.domElement.setPointerCapture?.(e.pointerId); };
      const move = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        device.rotation.y += dx * .008; device.rotation.x = Math.max(-.65, Math.min(.65, device.rotation.x + dy * .006));
        velocity = dx * .0004; lastX = e.clientX; lastY = e.clientY;
      };
      const up = () => { dragging = false; };
      renderer.domElement.addEventListener('pointerdown', down);
      renderer.domElement.addEventListener('pointermove', move);
      renderer.domElement.addEventListener('pointerup', up);
      renderer.domElement.addEventListener('pointercancel', up);
      renderer.domElement.addEventListener('lostpointercapture', up);

      observer = new ResizeObserver(() => {
        if (!renderer || !host) return;
        const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
      });
      observer.observe(host);
      const animate = () => {
        frame = requestAnimationFrame(animate);
        if (!dragging) { device.rotation.y += velocity; velocity *= .96; }
        renderer.render(scene, camera);
      };
      animate();
      cleanup = () => {
        cancelAnimationFrame(frame); observer?.disconnect();
        renderer?.domElement.removeEventListener('pointerdown', down);
        renderer?.domElement.removeEventListener('pointermove', move);
        renderer?.domElement.removeEventListener('pointerup', up);
        renderer?.domElement.removeEventListener('pointercancel', up);
        renderer?.dispose(); renderer?.domElement.remove();
        scene.traverse((obj: any) => { obj.geometry?.dispose?.(); if (obj.material) { const materials = Array.isArray(obj.material) ? obj.material : [obj.material]; materials.forEach((m: any) => { m.map?.dispose?.(); m.dispose?.(); }); } });
      };
    };

    if (window.THREE) start();
    else {
      const existing = document.querySelector('script[data-threejs]');
      const script = existing as HTMLScriptElement | null || document.createElement('script');
      if (!existing) { script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.128.0/three.min.js'; script.async = true; script.dataset.threejs = 'true'; document.head.appendChild(script); }
      script.addEventListener('load', start, { once: true });
      if (existing && window.THREE) start();
      cleanup = () => script.removeEventListener('load', start);
    }

    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={hostRef} className="switch-3d-canvas" role="img" aria-label="Interactive 3D Nintendo Switch model. Drag to rotate." />;
}
