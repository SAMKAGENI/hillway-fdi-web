import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SPHERE_VERT = `
attribute vec3 color;
varying vec3 vColor;
varying vec4 vPosition;

void main() {
  vColor = color;
  vPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = 2.0;
  gl_Position = projectionMatrix * vPosition;
}
`;

const SPHERE_FRAG = `
precision highp float;
varying vec3 vColor;
varying vec4 vPosition;

void main() {
  float dist = length(gl_PointCoord - vec2(0.5));
  if (dist > 0.5) discard;
  gl_FragColor = vec4(vColor, (0.5 - dist) * 1.5);
}
`;

export default function FrontierSphere() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetRotRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Create sphere geometry
    const geometry = new THREE.SphereGeometry(2.8, 128, 128);
    const positions = geometry.attributes.position;
    const count = positions.count;

    // Compute colors
    const colors = new Float32Array(count * 3);
    const color1 = new THREE.Color(0.85, 0.65, 0.25);
    const color2 = new THREE.Color(0.95, 0.9, 0.75);

    for (let i = 0; i < count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const dist = Math.sqrt(x * x + y * y + z * z);
      const angle =
        dist > 0.001
          ? Math.acos(Math.max(-1, Math.min(1, y / dist)))
          : 0;
      const t = angle / Math.PI;
      const c = color1.clone().lerp(color2, t);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Store original positions for animation
    const originalPositions = new Float32Array(count * 3);
    const sphericalCoords = new Float32Array(count * 3); // radius, phi, theta
    for (let i = 0; i < count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      originalPositions[i * 3] = x;
      originalPositions[i * 3 + 1] = y;
      originalPositions[i * 3 + 2] = z;

      const r = Math.sqrt(x * x + y * y + z * z);
      const phi = Math.acos(Math.max(-1, Math.min(1, z / r)));
      const theta = Math.atan2(y, x);
      sphericalCoords[i * 3] = r;
      sphericalCoords[i * 3 + 1] = phi;
      sphericalCoords[i * 3 + 2] = theta;
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: SPHERE_VERT,
      fragmentShader: SPHERE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Mouse tracking
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMouseMove);

    let startTime = performance.now();

    function animate() {
      const t = (performance.now() - startTime) / 1000;

      // Update distortion
      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const phi = sphericalCoords[i * 3 + 1];
        const theta = sphericalCoords[i * 3 + 2];
        const distortion =
          Math.sin(phi * 8 + t) * 0.05 +
          Math.cos(theta * 6 + t) * 0.05 +
          Math.sin(phi * 12 + t * 2) * 0.02;
        const newRadius = 2.8 + distortion * 0.4;

        const sinPhi = Math.sin(phi);
        const x = newRadius * sinPhi * Math.cos(theta);
        const y = newRadius * sinPhi * Math.sin(theta);
        const z = newRadius * Math.cos(phi);
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;

      // Rotate based on mouse
      targetRotRef.current.x = mouseRef.current.y * 0.5;
      targetRotRef.current.y = mouseRef.current.x * 0.5;
      points.rotation.x += (targetRotRef.current.x - points.rotation.x) * 0.05;
      points.rotation.y += (targetRotRef.current.y - points.rotation.y) * 0.05;

      // Auto rotation
      points.rotation.y += 0.001;

      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(animate);
    }
    rafRef.current = requestAnimationFrame(animate);

    // Resize
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        right: '5%',
        top: '50%',
        transform: 'translateY(-50%)',
        width: '45vw',
        height: '45vw',
        maxWidth: '600px',
        maxHeight: '600px',
        zIndex: 2,
        pointerEvents: 'none',
      }}
    />
  );
}
