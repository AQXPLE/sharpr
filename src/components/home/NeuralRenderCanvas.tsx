"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ParsedBrainWireframe {
  geometry: THREE.BufferGeometry;
  edgeCenters: THREE.Vector3[];
  baseColors: Float32Array;
}

/**
 * Parses our MIT-licensed anatomical wireframe brain OBJ (/models/brain-wireframe.obj)
 * containing paired cerebral hemispheres, gyri folds, cerebellum, and brainstem,
 * normalizes its bounding box, and applies two-tone muted Mellow White + scattered Signal Red (#FF3B30) colors.
 */
function parseBrainObjToWireframe(objText: string): ParsedBrainWireframe {
  const rawVerts: THREE.Vector3[] = [];
  const rawSegments: Array<[number, number, number]> = []; // [idxA, idxB, polylineId]

  let polylineId = 0;
  const lines = objText.split(/\r?\n/);

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("v ")) {
      const parts = line.split(/\s+/);
      const x = parseFloat(parts[1]);
      const y = parseFloat(parts[2]);
      const z = parseFloat(parts[3]);
      if (!Number.isNaN(x) && !Number.isNaN(y) && !Number.isNaN(z)) {
        rawVerts.push(new THREE.Vector3(x, y, z));
      }
    } else if (line.startsWith("l ")) {
      const parts = line.split(/\s+/).slice(1);
      const indices = parts
        .map((p) => parseInt(p.split("/")[0], 10) - 1)
        .filter((i) => i >= 0 && i < rawVerts.length);
      for (let i = 0; i < indices.length - 1; i++) {
        rawSegments.push([indices[i], indices[i + 1], polylineId]);
      }
      polylineId += 1;
    }
  }

  // Compute bounding box to center and scale cleanly into camera view
  const box = new THREE.Box3();
  for (const v of rawVerts) {
    box.expandByPoint(v);
  }
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 2.65 / maxDim;

  const positions = new Float32Array(rawSegments.length * 6);
  const baseColors = new Float32Array(rawSegments.length * 6);
  const edgeCenters: THREE.Vector3[] = [];

  // Muted Mellow White at ~30% intensity against #0B0B0D
  const mutedR = 0.34;
  const mutedG = 0.33;
  const mutedB = 0.32;

  // Signal Red (#FF3B30) at full opacity
  const indR = 255 / 255;
  const indG = 59 / 255;
  const indB = 48 / 255;

  for (let i = 0; i < rawSegments.length; i++) {
    const [ia, ib, pid] = rawSegments[i];
    const va = rawVerts[ia];
    const vb = rawVerts[ib];

    const ax = (va.x - center.x) * scale;
    const ay = (va.y - center.y) * scale;
    const az = (va.z - center.z) * scale;

    const bx = (vb.x - center.x) * scale;
    const by = (vb.y - center.y) * scale;
    const bz = (vb.z - center.z) * scale;

    const pIdx = i * 6;
    positions[pIdx] = ax;
    positions[pIdx + 1] = ay;
    positions[pIdx + 2] = az;
    positions[pIdx + 3] = bx;
    positions[pIdx + 4] = by;
    positions[pIdx + 5] = bz;

    const mid = new THREE.Vector3(
      (ax + bx) * 0.5,
      (ay + by) * 0.5,
      (az + bz) * 0.5
    );
    edgeCenters.push(mid);

    // Deterministic scatter: ~18% of polylines/segments across different lobes highlighted in #FF3B30
    const hash =
      Math.abs(Math.sin(pid * 19.13 + Math.floor(i / 4) * 3.71) * 43758.5453) %
      1;
    const isIndigo = hash > 0.82;

    const r = isIndigo ? indR : mutedR;
    const g = isIndigo ? indG : mutedG;
    const b = isIndigo ? indB : mutedB;

    baseColors[pIdx] = r;
    baseColors[pIdx + 1] = g;
    baseColors[pIdx + 2] = b;
    baseColors[pIdx + 3] = r;
    baseColors[pIdx + 4] = g;
    baseColors[pIdx + 5] = b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(new Float32Array(baseColors), 3)
  );

  return { geometry, edgeCenters, baseColors };
}

export function NeuralRenderCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.1, 4.4);

    const brainGroup = new THREE.Group();
    brainGroup.rotation.x = 0.16;
    brainGroup.rotation.z = -0.06;
    scene.add(brainGroup);

    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.LineBasicMaterial | null = null;
    let edgeCenters: THREE.Vector3[] = [];
    let baseColors: Float32Array = new Float32Array();
    let colorAttr: THREE.BufferAttribute | null = null;

    const handleResize = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
    };
    handleResize();

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let pulseCenter = new THREE.Vector3();
    let pulseStartTime = performance.now() + 900;
    const pulseDurationMs = 950;
    const pulseIntervalMs = 2600;

    const pulseR = 255 / 255;
    const pulseG = 110 / 255;
    const pulseB = 102 / 255;

    let rafId = 0;
    let lastTime = performance.now();
    const rotSpeedRadPerSec = (Math.PI * 2) / 22;

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isVisible || !geometry || !colorAttr) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        brainGroup.rotation.y += rotSpeedRadPerSec * dt;

        if (now - pulseStartTime > pulseIntervalMs && edgeCenters.length > 0) {
          pulseStartTime = now;
          pulseCenter =
            edgeCenters[Math.floor(Math.random() * edgeCenters.length)].clone();
        }

        const elapsed = now - pulseStartTime;
        if (elapsed >= 0 && elapsed <= pulseDurationMs && edgeCenters.length > 0) {
          const t = elapsed / pulseDurationMs;
          const envelope = Math.sin(t * Math.PI);
          const colorArray = colorAttr.array as Float32Array;

          for (let i = 0; i < edgeCenters.length; i++) {
            const d = edgeCenters[i].distanceTo(pulseCenter);
            const vIdx = i * 6;
            if (d < 0.6) {
              const strength = envelope * (1 - d / 0.6);
              const r =
                baseColors[vIdx] + (pulseR - baseColors[vIdx]) * strength;
              const g =
                baseColors[vIdx + 1] +
                (pulseG - baseColors[vIdx + 1]) * strength;
              const b =
                baseColors[vIdx + 2] +
                (pulseB - baseColors[vIdx + 2]) * strength;
              colorArray[vIdx] = r;
              colorArray[vIdx + 1] = g;
              colorArray[vIdx + 2] = b;
              colorArray[vIdx + 3] = r;
              colorArray[vIdx + 4] = g;
              colorArray[vIdx + 5] = b;
            } else {
              colorArray[vIdx] = baseColors[vIdx];
              colorArray[vIdx + 1] = baseColors[vIdx + 1];
              colorArray[vIdx + 2] = baseColors[vIdx + 2];
              colorArray[vIdx + 3] = baseColors[vIdx + 3];
              colorArray[vIdx + 4] = baseColors[vIdx + 4];
              colorArray[vIdx + 5] = baseColors[vIdx + 5];
            }
          }
          colorAttr.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);
    };

    fetch("/models/brain-wireframe.obj")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load brain model");
        return res.text();
      })
      .then((objText) => {
        if (cancelled) return;
        const parsed = parseBrainObjToWireframe(objText);
        geometry = parsed.geometry;
        edgeCenters = parsed.edgeCenters;
        baseColors = parsed.baseColors;
        colorAttr = geometry.attributes.color as THREE.BufferAttribute;

        material = new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.95,
        });

        const wireframe = new THREE.LineSegments(geometry, material);
        brainGroup.add(wireframe);

        if (edgeCenters.length > 0) {
          pulseCenter =
            edgeCenters[Math.floor(Math.random() * edgeCenters.length)].clone();
        }
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(renderFrame);
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true);
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="flex h-[320px] w-full items-center justify-center sm:h-[400px]">
        <svg
          viewBox="0 0 240 200"
          fill="none"
          aria-label="Wireframe brain diagram"
          className="h-60 w-60 opacity-85"
        >
          <path
            d="M118 32C78 30 44 62 46 102C48 134 74 152 108 152M122 32C162 30 196 62 194 102C192 134 166 152 132 152"
            stroke="#FF3B30"
            strokeWidth="1.5"
          />
          <path
            d="M72 68L118 52L168 68L178 112L120 132L62 112Z"
            stroke="#F2EFE9"
            strokeOpacity="0.3"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Rotating 3D anatomical wireframe brain visualization"
      className="h-[300px] w-full sm:h-[380px] lg:h-[430px]"
    />
  );
}
