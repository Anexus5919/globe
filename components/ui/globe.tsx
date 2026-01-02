"use client";

import { useEffect, useRef, useState } from "react";
import {
  Color,
  Scene,
  Fog,
  PerspectiveCamera,
  Vector3,
  Group,
  Mesh,
} from "three";
import ThreeGlobe from "three-globe";
import { useThree, Canvas, extend, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import countries from "@/data/globe.json";

// ✅ dotted continents
declare module "@react-three/fiber" {
  interface ThreeElements {
    threeGlobe: ThreeElements["mesh"] & { new (): ThreeGlobe };
  }
}

extend({ ThreeGlobe: ThreeGlobe });

const cameraZ = 300;

export type Position = {
  order: number;
  startLat: number;
  startLng: number;
  color: string;
};

export type GlobeConfig = {
  globeColor?: string;
  atmosphereColor?: string;
  atmosphereAltitude?: number;
  emissive?: string;
  emissiveIntensity?: number;
  shininess?: number;
  ambientLight?: string;
  directionalLeftLight?: string;
  directionalTopLight?: string;
  pointLight?: string;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
};

interface WorldProps {
  globeConfig: GlobeConfig;
  data: Position[];
}

export function Globe({ globeConfig, data }: WorldProps) {
  const globeRef = useRef<ThreeGlobe | null>(null);
  const groupRef = useRef<Group>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!globeRef.current && groupRef.current) {
      globeRef.current = new ThreeGlobe();
      groupRef.current.add(globeRef.current);
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!globeRef.current || !isInitialized) return;

    const globeMaterial = globeRef.current.globeMaterial() as any;
    globeMaterial.color = new Color(globeConfig.globeColor || "#1d072e");
    globeMaterial.emissive = new Color(globeConfig.emissive || "#000000");
    globeMaterial.emissiveIntensity = globeConfig.emissiveIntensity || 0.1;
    globeMaterial.shininess = globeConfig.shininess || 0.9;

    globeRef.current
      .showAtmosphere(true)
      .atmosphereColor(globeConfig.atmosphereColor || "#ffffff")
      .atmosphereAltitude(globeConfig.atmosphereAltitude || 0.1);

    // ✅ Brighter glowing dotted continents
    globeRef.current
      .hexPolygonsData(countries.features)
      .hexPolygonResolution(3)
      .hexPolygonMargin(0.7)
      .hexPolygonColor(() => "rgba(255,255,255,0.65)"); // brighter dots

    // 🚫 No default points
    globeRef.current.pointsData([]);
  }, [isInitialized, globeConfig]);

  return (
    <group ref={groupRef}>
      {isInitialized && <PulsingMarkers data={data} />}
    </group>
  );
}

/* 🔥 Pulsing glowing rings */
function PulsingMarkers({ data }: { data: Position[] }) {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.children.forEach((mesh: any, i) => {
        const t = clock.getElapsedTime() * 2 + i;
        const scale = 1 + 0.6 * Math.sin(t);

        mesh.scale.set(scale, scale, scale);
        mesh.material.opacity = 0.5 + 0.5 * Math.sin(t);
      });
    }
  });

  return (
    <group ref={group}>
      {data.map((p, i) => {
        const pos = latLngToVector3(p.startLat, p.startLng, 101);
        return (
          <mesh
            key={i}
            position={pos}
            ref={(mesh: Mesh | null) => {
              if (mesh) {
                // ✅ Always orient ring to face globe center
                mesh.lookAt(0, 0, 0);
              }
            }}
          >
            <ringGeometry args={[2.5, 4, 64]} />
            <meshBasicMaterial
              color="yellow"
              transparent
              opacity={0.9}
              side={2} // DoubleSide
            />
          </mesh>
        );
      })}
    </group>
  );
}

function latLngToVector3(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new Vector3(x, y, z);
}

/* 🎯 Fix aspect ratio issue */
export function WebGLRendererConfig() {
  const { gl, size, camera } = useThree();

  useEffect(() => {
    gl.setPixelRatio(window.devicePixelRatio);
    gl.setSize(size.width, size.height);
    gl.setClearColor(0x000000, 0);

    (camera as PerspectiveCamera).aspect = size.width / size.height;
    (camera as PerspectiveCamera).updateProjectionMatrix();
  }, [gl, size, camera]);

  return null;
}

export function World(props: WorldProps) {
  const { globeConfig } = props;

  const scene = new Scene();
  scene.fog = new Fog(0xffffff, 400, 2000);

  return (
    <Canvas
      camera={new PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        180,
        1800
      )}
    >
      <WebGLRendererConfig />

      <ambientLight color={globeConfig.ambientLight} intensity={0.6} />
      <directionalLight
        color={globeConfig.directionalLeftLight}
        position={new Vector3(-400, 100, 400)}
      />
      <directionalLight
        color={globeConfig.directionalTopLight}
        position={new Vector3(-200, 500, 200)}
      />
      <pointLight
        color={globeConfig.pointLight}
        position={new Vector3(-200, 500, 200)}
        intensity={0.8}
      />

      <Globe {...props} />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minDistance={cameraZ}
        maxDistance={cameraZ}
        autoRotateSpeed={1}
        autoRotate={true}
        minPolarAngle={Math.PI / 3.5}
        maxPolarAngle={Math.PI - Math.PI / 3}
      />
    </Canvas>
  );
}
