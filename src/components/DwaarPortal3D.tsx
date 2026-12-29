"use client";

import { useEffect, useRef, useState } from "react";

// Bespoke Procedural 3D Architectural "Dwaar" (Monolithic Sandstone Gateway Portal)
// with suspended bronze equilibrium ring, pointer-reactive perspective, scroll depth,
// and automatic graceful fallback for reduced-motion or no-WebGL devices.

export function DwaarPortal3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setFallbackMode(true);
      return;
    }

    let disposed = false;
    let rafId = 0;
    let cleanupFns: (() => void)[] = [];

    (async () => {
      try {
        const THREE = await import("three");
        if (disposed || !mountRef.current) return;

        const container = mountRef.current;
        const width = container.clientWidth || 640;
        const height = container.clientHeight || 520;

        // Check WebGL availability cleanly
        const testCanvas = document.createElement("canvas");
        const gl =
          testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
        if (!gl) {
          setFallbackMode(true);
          return;
        }

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
        camera.position.set(0.45, 2.05, 11.4);
        camera.lookAt(0, 2.05, 0);

        // Procedural tactile sandstone canvas texture
        const texCanvas = document.createElement("canvas");
        texCanvas.width = 256;
        texCanvas.height = 256;
        const ctx = texCanvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#dfd2be";
          ctx.fillRect(0, 0, 256, 256);
          for (let y = 0; y < 256; y += 2) {
            const shade = 205 + Math.floor(Math.sin(y * 0.18) * 9 + (Math.random() - 0.5) * 14);
            ctx.fillStyle = `rgb(${shade + 12}, ${shade}, ${shade - 18})`;
            ctx.fillRect(0, y, 256, 2);
          }
          // Subtle ashlar masonry courses
          ctx.strokeStyle = "rgba(85, 70, 52, 0.16)";
          ctx.lineWidth = 1;
          for (let y = 0; y < 256; y += 42) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(256, y);
            ctx.stroke();
          }
        }
        const stoneTex = new THREE.CanvasTexture(texCanvas);
        stoneTex.wrapS = THREE.RepeatWrapping;
        stoneTex.wrapT = THREE.RepeatWrapping;
        stoneTex.repeat.set(1.2, 1.6);

        const sandstoneMat = new THREE.MeshStandardMaterial({
          map: stoneTex,
          color: 0xe6dac6,
          roughness: 0.86,
          metalness: 0.04,
        });
        const darkSlateMat = new THREE.MeshStandardMaterial({
          color: 0x1a221f,
          roughness: 0.72,
          metalness: 0.15,
        });
        const bronzeMat = new THREE.MeshStandardMaterial({
          color: 0xa67c46,
          roughness: 0.28,
          metalness: 0.86,
        });
        const oxbloodMat = new THREE.MeshStandardMaterial({
          color: 0x7e2d28,
          roughness: 0.42,
          metalness: 0.22,
        });

        const monument = new THREE.Group();
        scene.add(monument);

        // Stepped plinth stairs (3 tiers)
        for (let i = 0; i < 3; i++) {
          const step = new THREE.Mesh(
            new THREE.BoxGeometry(5.6 - i * 0.55, 0.24, 3.2 - i * 0.42),
            i === 2 ? sandstoneMat : darkSlateMat
          );
          step.position.y = -0.35 + i * 0.24;
          step.receiveShadow = true;
          step.castShadow = true;
          monument.add(step);
        }

        // Recessed inner mineral void plane
        const backing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.45, 0.2), darkSlateMat);
        backing.position.set(0, 1.9, -0.45);
        monument.add(backing);

        // Left & Right monolithic fluted jamb pillars
        const pillarGeo = new THREE.BoxGeometry(1.15, 3.7, 1.4);
        const leftPillar = new THREE.Mesh(pillarGeo, sandstoneMat);
        leftPillar.position.set(-1.62, 2.05, 0);
        leftPillar.castShadow = true;
        leftPillar.receiveShadow = true;
        monument.add(leftPillar);

        const rightPillar = new THREE.Mesh(pillarGeo, sandstoneMat);
        rightPillar.position.set(1.62, 2.05, 0);
        rightPillar.castShadow = true;
        rightPillar.receiveShadow = true;
        monument.add(rightPillar);

        // Fluted architectural reveal ribs on front face
        const ribGeo = new THREE.BoxGeometry(0.11, 3.25, 0.14);
        for (const side of [-1, 1]) {
          for (let r = 0; r < 3; r++) {
            const rib = new THREE.Mesh(ribGeo, sandstoneMat);
            rib.position.set(side * (1.28 + r * 0.34), 2.05, 0.72);
            rib.castShadow = true;
            monument.add(rib);
          }
        }

        // Stepped inner reveal jambs (creates true Dwaar depth)
        const innerJambGeo = new THREE.BoxGeometry(0.28, 3.45, 0.95);
        const innerLeft = new THREE.Mesh(innerJambGeo, sandstoneMat);
        innerLeft.position.set(-0.96, 1.95, 0.12);
        monument.add(innerLeft);
        const innerRight = new THREE.Mesh(innerJambGeo, sandstoneMat);
        innerRight.position.set(0.96, 1.95, 0.12);
        monument.add(innerRight);

        // Cantilevered lintel architrave & crown cornice
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.68, 0.62, 1.56), sandstoneMat);
        lintel.position.set(0, 4.18, 0.04);
        lintel.castShadow = true;
        lintel.receiveShadow = true;
        monument.add(lintel);

        const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.24, 1.82), sandstoneMat);
        cornice.position.set(0, 4.61, 0.1);
        cornice.castShadow = true;
        monument.add(cornice);

        // Thin bronze datum inlay across lintel
        const inlay = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.05, 0.05), bronzeMat);
        inlay.position.set(0, 3.88, 0.84);
        monument.add(inlay);

        // Suspended Equatorial Bronze Ring & Oxblood Plumb Axis (Equity / Balance Motif)
        const astrolabe = new THREE.Group();
        astrolabe.position.set(0, 2.05, 0.15);
        monument.add(astrolabe);

        const outerRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.66, 0.022, 18, 72),
          bronzeMat
        );
        astrolabe.add(outerRing);

        const innerRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.46, 0.016, 16, 64),
          bronzeMat
        );
        innerRing.rotation.x = Math.PI * 0.22;
        astrolabe.add(innerRing);

        // Central vertical plumb needle
        const plumb = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 1.95, 16),
          oxbloodMat
        );
        astrolabe.add(plumb);

        const sealSphere = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.11, 2),
          oxbloodMat
        );
        astrolabe.add(sealSphere);

        // Architectural lighting — Warm oblique key sun + cool mineral skylight
        const hemiLight = new THREE.HemisphereLight(0xf6f0e4, 0x26312d, 0.9);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.15);
        keyLight.position.set(6, 8, 6);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xc2d1cc, 0.65);
        rimLight.position.set(-5, 3, -4);
        scene.add(rimLight);

        const warmCoreLight = new THREE.PointLight(0xe6b87a, 1.2, 5);
        warmCoreLight.position.set(0, 2.05, 0.9);
        scene.add(warmCoreLight);

        // Pointer & Scroll State
        let targetRotY = -0.18;
        let targetRotX = 0.04;
        let scrollFactor = 0;

        const onPointerMove = (e: PointerEvent) => {
          const nx = (e.clientX / window.innerWidth) * 2 - 1;
          const ny = (e.clientY / window.innerHeight) * 2 - 1;
          targetRotY = -0.16 + nx * 0.26;
          targetRotX = 0.04 + ny * 0.08;
        };

        const onScroll = () => {
          scrollFactor = Math.min(1, window.scrollY / 680);
        };

        const onResize = () => {
          if (!container || disposed) return;
          const w = container.clientWidth;
          const h = container.clientHeight;
          if (!w || !h) return;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };

        const ro = new ResizeObserver(onResize);
        ro.observe(container);

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);

        cleanupFns = [
          () => ro.disconnect(),
          () => window.removeEventListener("pointermove", onPointerMove),
          () => window.removeEventListener("scroll", onScroll),
          () => window.removeEventListener("resize", onResize),
          () => {
            renderer.dispose();
            stoneTex.dispose();
            sandstoneMat.dispose();
            darkSlateMat.dispose();
            bronzeMat.dispose();
            oxbloodMat.dispose();
            if (renderer.domElement.parentNode === container) {
              container.removeChild(renderer.domElement);
            }
          },
        ];

        const clock = new THREE.Clock();
        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();

          monument.rotation.y += (targetRotY - monument.rotation.y) * 0.045;
          monument.rotation.x += (targetRotX - monument.rotation.x) * 0.045;
          camera.position.z = 11.4 - scrollFactor * 1.45;
          camera.position.y = 2.05 + scrollFactor * 0.25;
          camera.lookAt(0, 2.05, 0);

          outerRing.rotation.y = t * 0.24;
          outerRing.rotation.z = Math.sin(t * 0.18) * 0.12;
          innerRing.rotation.x = Math.PI * 0.22 + t * 0.31;
          innerRing.rotation.y = -t * 0.19;
          sealSphere.rotation.y = t * 0.5;
          astrolabe.position.y = 2.05 + Math.sin(t * 0.9) * 0.06;

          renderer.render(scene, camera);
        };
        animate();
      } catch {
        setFallbackMode(true);
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupFns.forEach((fn) => fn());
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          border: "1px solid var(--rule-hairline)",
        }}
      >
        <img
          src="/images/hero-dwaar-courtyard.jpg"
          alt="Sunlit sandstone gateway portal representing Nyay Dwaar"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D architectural sandstone gateway portal with suspended bronze equilibrium ring symbolizing Nyay Dwaar"
      style={{
        width: "100%",
        height: "100%",
        minHeight: "380px",
        position: "relative",
      }}
    />
  );
}
