'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, RotateCw, ZoomIn, ZoomOut, CheckCircle2, KeyRound, ExternalLink, Info } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

interface RoomData {
  _id?: string;
  roomNumber: string;
  floor: number;
  roomType: string;
  monthlyRent: number;
  securityDeposit?: number;
  status: 'vacant' | 'occupied' | 'maintenance';
  amenities?: string[];
  description?: string;
  images?: string[];
  electricityRatePerUnit?: number;
}

interface Property3DViewerProps {
  rooms: RoomData[];
  selectedRoom: RoomData | null;
  onSelectRoom: (room: RoomData | null) => void;
  onOpenEnquiry: (room: RoomData) => void;
  heightClassName?: string;
}

export const Property3DViewer: React.FC<Property3DViewerProps> = ({
  rooms,
  selectedRoom,
  onSelectRoom,
  onOpenEnquiry,
  heightClassName = 'h-[380px] sm:h-[520px] lg:h-[620px]'
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hoveredRoom, setHoveredRoom] = useState<RoomData | null>(null);
  const [activeFloorFilter, setActiveFloorFilter] = useState<'all' | '1' | '2'>('all');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);

  // References to keep inside Three.js animation loop
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const roomMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const isMouseDownRef = useRef<boolean>(false);
  const prevMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotationVelocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const houseGroupRef = useRef<THREE.Group | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  // Check WebGL availability
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const supported = !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
      setWebGLSupported(supported);
    } catch {
      setWebGLSupported(false);
    }
  }, []);

  useEffect(() => {
    if (!webGLSupported || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xf8fafc); // soft slate-50 backdrop

    // Subtle atmospheric fog
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.018);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    camera.position.set(16, 12, 22);
    camera.lookAt(0, 3, 0);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Clear previous canvas if any
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.4); // Warm residential sunlight
    sunLight.position.set(24, 32, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 100;
    const d = 16;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Soft blue sky fill light
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xf1f5f9, 0.6);
    scene.add(hemiLight);

    // Accent warm interior fill lights
    const interiorLight1 = new THREE.PointLight(0xfef08a, 0.8, 12);
    interiorLight1.position.set(-2, 2, 2);
    scene.add(interiorLight1);

    const interiorLight2 = new THREE.PointLight(0xfef08a, 0.8, 12);
    interiorLight2.position.set(2, 5.5, 2);
    scene.add(interiorLight2);

    // 5. Ground / Landscaping
    const groundGeo = new THREE.CylinderGeometry(15, 15, 0.6, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.9,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.3;
    ground.receiveShadow = true;
    scene.add(ground);

    // Paved stone pathway to main door
    const pathGeo = new THREE.PlaneGeometry(3.5, 8);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
    const pathway = new THREE.Mesh(pathGeo, pathMat);
    pathway.rotation.x = -Math.PI / 2;
    pathway.position.set(0, 0.02, 6);
    pathway.receiveShadow = true;
    scene.add(pathway);

    // 6. House Architecture Group (Sahu Home)
    const houseGroup = new THREE.Group();
    houseGroupRef.current = houseGroup;
    scene.add(houseGroup);

    // Plinth / Foundation Base
    const baseGeo = new THREE.BoxGeometry(11.2, 0.6, 8.4);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.3;
    base.castShadow = true;
    base.receiveShadow = true;
    houseGroup.add(base);

    // Materials dictionary for architectural realism
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
    const accentNavyMat = new THREE.MeshStandardMaterial({ color: 0x17243a, roughness: 0.5 });
    const roofSlabMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
    const windowGlassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.15,
      metalness: 0.7,
      transparent: true,
      opacity: 0.7
    });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.4 });
    const balconyRailingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });

    // Room mesh map
    const roomMap = new Map<string, THREE.Mesh>();
    roomMeshesRef.current = roomMap;

    // Room visual configurations matching Sahu Home:
    // Floor 1 (Ground Floor):
    //   - Room 101: Left wing (Single)
    //   - Room 102: Center/Right (Double with balcony)
    //   - Room 103: Rear Right (Single)
    // Floor 2 (First Floor):
    //   - Room 201: Front Left (Single with private balcony)
    //   - Room 202: Front Right (Double with large balcony)
    //   - Room 203: Rear Left (Single)
    //   - Room 204: Rear Right (Shared)
    const roomConfigs = [
      { number: '01', floor: 1, pos: [-3, 1.8, 1.6], size: [4.4, 2.4, 4.4] },
      { number: '02', floor: 1, pos: [2.5, 1.8, 1.6], size: [5.2, 2.4, 4.4] },
      { number: '03', floor: 1, pos: [2.5, 1.8, -2.4], size: [5.2, 2.4, 3.4] },
      { number: '04', floor: 2, pos: [-3, 4.5, 1.6], size: [4.4, 2.5, 4.4] },
      { number: '05', floor: 2, pos: [2.5, 4.5, 1.6], size: [5.2, 2.5, 4.4] },
      { number: '06', floor: 2, pos: [-3, 4.5, -2.4], size: [4.4, 2.5, 3.4] },
      { number: '07', floor: 2, pos: [2.5, 4.5, -2.4], size: [5.2, 2.5, 3.4] }
    ];

    roomConfigs.forEach(rc => {
      // Find matching room data from backend
      const rData = rooms.find(r => r.roomNumber === rc.number);
      const isAvailable = rData ? rData.status === 'vacant' : true;

      // Interactive Room Volume
      const roomGeo = new THREE.BoxGeometry(rc.size[0], rc.size[1], rc.size[2]);
      const roomMat = new THREE.MeshStandardMaterial({
        color: isAvailable ? 0xdcfce7 : 0xe0e7ff, // soft green or soft blue
        roughness: 0.6,
        metalness: 0.1,
        transparent: true,
        opacity: 0.88
      });

      const roomMesh = new THREE.Mesh(roomGeo, roomMat);
      roomMesh.position.set(rc.pos[0], rc.pos[1], rc.pos[2]);
      roomMesh.castShadow = true;
      roomMesh.receiveShadow = true;

      const getRoomType = (num: string) => {
        if (num === '03' || num === '06') return 'Double Room';
        if (num === '07') return 'Small Room';
        return 'Single Room';
      };

      const getRoomRent = (num: string) => {
        if (num === '03' || num === '06') return 2000;
        if (num === '07') return 1400;
        return 1700;
      };

      const getRoomDesc = (num: string) => {
        if (num === '03' || num === '06') return 'Spacious double room suitable for comfortable shared living.';
        if (num === '07') return 'Compact and affordable room designed for comfortable everyday living.';
        return 'Comfortable single room with essential facilities for convenient everyday living.';
      };

      // Attach metadata for raycasting
      roomMesh.userData = {
        roomNumber: rc.number,
        floor: rc.floor,
        roomData: rData || {
          roomNumber: rc.number,
          floor: rc.floor,
          roomType: getRoomType(rc.number),
          monthlyRent: getRoomRent(rc.number),
          status: isAvailable ? 'vacant' : 'occupied',
          amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
          description: getRoomDesc(rc.number),
          electricityRatePerUnit: 9
        }
      };

      houseGroup.add(roomMesh);
      roomMap.set(rc.number, roomMesh);

      // Windows for the room
      const winGeo = new THREE.BoxGeometry(rc.size[0] * 0.45, 1.1, 0.15);
      const windowMesh = new THREE.Mesh(winGeo, windowGlassMat);
      windowMesh.position.set(rc.pos[0], rc.pos[1] + 0.1, rc.pos[2] + rc.size[2] / 2 + 0.05);
      houseGroup.add(windowMesh);

      // Window Frame Sill
      const sillGeo = new THREE.BoxGeometry(rc.size[0] * 0.5, 0.08, 0.25);
      const sillMesh = new THREE.Mesh(sillGeo, accentNavyMat);
      sillMesh.position.set(rc.pos[0], rc.pos[1] - 0.5, rc.pos[2] + rc.size[2] / 2 + 0.1);
      houseGroup.add(sillMesh);

      // Balcony for specific rooms (102, 201, 202)
      if (['03', '06', '07'].includes(rc.number)) {
        const balcSlab = new THREE.BoxGeometry(rc.size[0] * 0.8, 0.15, 1.4);
        const balcMesh = new THREE.Mesh(balcSlab, roofSlabMat);
        balcMesh.position.set(rc.pos[0], rc.pos[1] - rc.size[1] / 2 + 0.05, rc.pos[2] + rc.size[2] / 2 + 0.7);
        houseGroup.add(balcMesh);

        // Railing
        const railFront = new THREE.BoxGeometry(rc.size[0] * 0.8, 0.65, 0.05);
        const railFrontMesh = new THREE.Mesh(railFront, balconyRailingMat);
        railFrontMesh.position.set(rc.pos[0], rc.pos[1] - rc.size[1] / 2 + 0.4, rc.pos[2] + rc.size[2] / 2 + 1.38);
        houseGroup.add(railFrontMesh);
      }
    });

    // Central Slab Separating Floor 1 & 2
    const floorSlabGeo = new THREE.BoxGeometry(11.6, 0.25, 8.8);
    const floorSlab = new THREE.Mesh(floorSlabGeo, roofSlabMat);
    floorSlab.position.y = 3.1;
    floorSlab.castShadow = true;
    floorSlab.receiveShadow = true;
    houseGroup.add(floorSlab);

    // Main Building Entrance Door (Ground Center)
    const doorGeo = new THREE.BoxGeometry(1.4, 2.2, 0.1);
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(0, 1.7, 3.85);
    door.castShadow = true;
    houseGroup.add(door);

    // Entrance Canopy
    const canopyGeo = new THREE.BoxGeometry(2.4, 0.15, 1.6);
    const canopy = new THREE.Mesh(canopyGeo, accentNavyMat);
    canopy.position.set(0, 2.9, 4.4);
    canopy.castShadow = true;
    houseGroup.add(canopy);

    // Roof Parapet Slab
    const roofGeo = new THREE.BoxGeometry(11.8, 0.35, 9.0);
    const roof = new THREE.Mesh(roofGeo, roofSlabMat);
    roof.position.y = 5.9;
    roof.castShadow = true;
    houseGroup.add(roof);

    // Roof Parapet Walls
    const parapetFront = new THREE.BoxGeometry(11.6, 0.6, 0.2);
    const parapet = new THREE.Mesh(parapetFront, wallMat);
    parapet.position.set(0, 6.35, 4.3);
    houseGroup.add(parapet);

    // Rooftop Solar/Overhead Water Tank
    const tankGeo = new THREE.CylinderGeometry(0.9, 0.9, 1.6, 24);
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
    const tank = new THREE.Mesh(tankGeo, tankMat);
    tank.position.set(-3.5, 7.0, -1.8);
    tank.castShadow = true;
    houseGroup.add(tank);

    // Landscaped decorative trees/bushes around boundary
    const plantGeo = new THREE.DodecahedronGeometry(0.85);
    const plantMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
    [
      [-6, 0.8, 4],
      [-6.5, 0.7, 1],
      [-6, 0.8, -3],
      [6.5, 0.8, 4],
      [6.5, 0.8, 0],
      [6.5, 0.8, -4]
    ].forEach(p => {
      const bush = new THREE.Mesh(plantGeo, plantMat);
      bush.position.set(p[0], p[1], p[2]);
      bush.castShadow = true;
      houseGroup.add(bush);
    });

    // 7. Mouse and Touch Interaction Handlers
    const onMouseDown = (e: MouseEvent) => {
      isMouseDownRef.current = true;
      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      if (isMouseDownRef.current) {
        const deltaX = e.clientX - prevMousePosRef.current.x;
        const deltaY = e.clientY - prevMousePosRef.current.y;

        if (houseGroupRef.current) {
          houseGroupRef.current.rotation.y += deltaX * 0.007;
        }

        prevMousePosRef.current = { x: e.clientX, y: e.clientY };
        rotationVelocityRef.current = { x: deltaX * 0.003, y: deltaY * 0.003 };
      }

      // Raycasting for hover highlights
      if (cameraRef.current && houseGroupRef.current) {
        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(
          Array.from(roomMeshesRef.current.values()),
          false
        );

        if (intersects.length > 0) {
          const topMesh = intersects[0].object as THREE.Mesh;
          const rData = topMesh.userData.roomData;
          setHoveredRoom(rData || null);
          container.style.cursor = 'pointer';
        } else {
          setHoveredRoom(null);
          container.style.cursor = isMouseDownRef.current ? 'grabbing' : 'grab';
        }
      }
    };

    const onMouseUp = () => {
      isMouseDownRef.current = false;
      container.style.cursor = 'grab';
    };

    const onClick = (e: MouseEvent) => {
      if (cameraRef.current) {
        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(
          Array.from(roomMeshesRef.current.values()),
          false
        );

        if (intersects.length > 0) {
          const selectedMesh = intersects[0].object as THREE.Mesh;
          const rData = selectedMesh.userData.roomData;
          onSelectRoom(rData);
        }
      }
    };

    // Touch controls for mobile
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isMouseDownRef.current = true;
        prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isMouseDownRef.current && e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - prevMousePosRef.current.x;
        if (houseGroupRef.current) {
          houseGroupRef.current.rotation.y += deltaX * 0.008;
        }
        prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchEnd = () => {
      isMouseDownRef.current = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('click', onClick);
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    container.addEventListener('touchend', onTouchEnd);

    // 8. Resize Handler
    const handleResize = () => {
      if (!container || !cameraRef.current || !rendererRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 9. Animation Loop
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Gentle auto-rotation when not interacting
      if (houseGroupRef.current && isRotating && !isMouseDownRef.current) {
        houseGroupRef.current.rotation.y += 0.0035;
      }

      // Smooth inertia decay when user releases mouse drag
      if (!isMouseDownRef.current && houseGroupRef.current) {
        houseGroupRef.current.rotation.y += rotationVelocityRef.current.x;
        rotationVelocityRef.current.x *= 0.92;
      }

      // Visual glow/highlight updates on meshes
      roomMeshesRef.current.forEach((mesh, rNum) => {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const isHovered = hoveredRoom?.roomNumber === rNum;
        const isSelected = selectedRoom?.roomNumber === rNum;
        const isVacant = mesh.userData.roomData?.status === 'vacant';

        if (isSelected) {
          mat.emissive.setHex(isVacant ? 0x22c55e : 0x3b82f6);
          mat.emissiveIntensity = 0.6;
          mat.opacity = 1.0;
        } else if (isHovered) {
          mat.emissive.setHex(isVacant ? 0x4ade80 : 0x60a5fa);
          mat.emissiveIntensity = 0.4;
          mat.opacity = 0.95;
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0.0;
          mat.opacity = 0.85;
        }

        // Handle floor visibility filter
        const meshFloor = mesh.userData.floor;
        if (activeFloorFilter === '1' && meshFloor !== 1) {
          mesh.visible = false;
        } else if (activeFloorFilter === '2' && meshFloor !== 2) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
        }
      });

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('click', onClick);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
    };
  }, [webGLSupported, rooms, isRotating, hoveredRoom, selectedRoom, activeFloorFilter]);

  // Camera zoom controls
  const handleZoom = (direction: 'in' | 'out') => {
    if (cameraRef.current) {
      const factor = direction === 'in' ? 0.85 : 1.15;
      cameraRef.current.position.multiplyScalar(factor);
      cameraRef.current.position.clampLength(12, 38);
    }
  };

  const handleResetCamera = () => {
    if (cameraRef.current && houseGroupRef.current) {
      cameraRef.current.position.set(16, 12, 22);
      cameraRef.current.lookAt(0, 3, 0);
      houseGroupRef.current.rotation.set(0, 0, 0);
      onSelectRoom(null);
    }
  };

  return (
    <div id="property-3d-viewer" className={`relative w-full ${heightClassName} bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden select-none`}>
      {/* 3D WebGL Canvas Container */}
      {webGLSupported ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        /* WebGL Fallback */
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
          <img
            src="https://images.unsplash.com/photo-1568605117-cd34c5db4d1d?auto=format&fit=crop&w=1200&q=80"
            alt="Sahu Home Property"
            className="w-full max-w-lg h-72 object-cover rounded-2xl shadow-lg mb-4"
          />
          <h3 className="font-bold text-navy-800 text-lg">Sahu Home Residential Property</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            2-Story Modern Rental Home in Kushwah Shree Nagar, Indore featuring 7 comfortable, well-ventilated rooms.
          </p>
        </div>
      )}

      {/* Top Floating Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
        {/* Property Badge */}
        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] sm:text-xs font-bold text-navy-800">Sahu Home</span>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">• Virtual 3D Tour</span>
        </div>

        {/* Floor Filter Tabs */}
        <div className="flex items-center gap-0.5 sm:gap-1 p-1 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm pointer-events-auto">
          <button
            onClick={() => setActiveFloorFilter('all')}
            className={`px-2 sm:px-3 py-1 rounded-xl text-[10px] sm:text-xs font-semibold transition-all ${
              activeFloorFilter === 'all'
                ? 'bg-navy-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-navy-800'
            }`}
          >
            All Floors
          </button>
          <button
            onClick={() => setActiveFloorFilter('1')}
            className={`px-2 sm:px-3 py-1 rounded-xl text-[10px] sm:text-xs font-semibold transition-all ${
              activeFloorFilter === '1'
                ? 'bg-navy-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-navy-800'
            }`}
          >
            Floor 1
          </button>
          <button
            onClick={() => setActiveFloorFilter('2')}
            className={`px-2 sm:px-3 py-1 rounded-xl text-[10px] sm:text-xs font-semibold transition-all ${
              activeFloorFilter === '2'
                ? 'bg-navy-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-navy-800'
            }`}
          >
            Floor 2
          </button>
        </div>
      </div>

      {/* Bottom Floating Interactive Help & Rotation Controls */}
      <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 flex items-center gap-1.5 sm:gap-2 pointer-events-auto z-10">
        <button
          onClick={() => setIsRotating(!isRotating)}
          className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shadow-sm backdrop-blur-md transition-colors ${
            isRotating
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
          title={isRotating ? 'Pause rotation' : 'Auto rotate'}
        >
          <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isRotating ? 'Auto Rotating' : 'Rotate'}</span>
        </button>

        <button
          onClick={() => handleZoom('in')}
          className="p-2.5 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm backdrop-blur-md"
          title="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          onClick={() => handleZoom('out')}
          className="p-2.5 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm backdrop-blur-md"
          title="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={handleResetCamera}
          className="px-3 py-2.5 rounded-xl bg-white/95 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm backdrop-blur-md"
        >
          Reset View
        </button>
      </div>

      {/* Bottom Right Legend: Green = Available, Blue = Occupied */}
      <div className="absolute bottom-4 right-4 hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm text-xs z-10">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
          <span className="text-slate-700 font-medium">Available Room</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-sm" />
          <span className="text-slate-700 font-medium">Occupied</span>
        </div>
      </div>

      {/* Floating Room Hover Pill */}
      {hoveredRoom && !selectedRoom && (
        <div className="hidden sm:flex absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 bg-navy-900/90 text-white rounded-2xl backdrop-blur-md shadow-lg border border-navy-700 text-xs items-center gap-2 pointer-events-none animate-in fade-in duration-150 z-20 whitespace-nowrap">
          <KeyRound className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-bold">Room {hoveredRoom.roomNumber}</span>
          <span className="text-slate-300">• {hoveredRoom.roomType}</span>
          <span className="text-emerald-400 font-bold">{formatCurrency(hoveredRoom.monthlyRent)}/mo</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              hoveredRoom.status === 'vacant'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
            }`}
          >
            {hoveredRoom.status === 'vacant' ? 'Available' : 'Occupied'}
          </span>
          <span className="text-[10px] text-slate-400 ml-1">(Click to view details)</span>
        </div>
      )}

      {/* Selected Room Floating Information Panel (Section 4 Compliance) */}
      {selectedRoom && (
        <div className="absolute left-3 right-3 bottom-14 sm:left-auto sm:bottom-auto sm:top-16 sm:right-6 sm:w-80 max-h-[65%] overflow-y-auto bg-white/95 backdrop-blur-xl rounded-3xl p-4 sm:p-5 shadow-2xl border border-slate-200 z-30 animate-in fade-in slide-in-from-right-4 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-navy-800 text-base leading-tight">
                  Room {selectedRoom.roomNumber}
                </h4>
                <p className="text-[11px] text-slate-400 font-medium capitalize">
                  Floor {selectedRoom.floor} • {selectedRoom.roomType} Room
                </p>
              </div>
            </div>

            <button
              onClick={() => onSelectRoom(null)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          {/* Pricing & Status */}
          <div className="flex items-baseline justify-between mb-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Monthly Rent</span>
              <span className="text-xl font-extrabold text-navy-800">{formatCurrency(selectedRoom.monthlyRent)}</span>
              <span className="text-xs text-slate-400"> / month</span>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                selectedRoom.status === 'vacant'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${selectedRoom.status === 'vacant' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
              {selectedRoom.status === 'vacant' ? 'Available' : 'Occupied'}
            </span>
          </div>

          {/* Facilities Preview */}
          <div className="mb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Included Facilities
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(selectedRoom.amenities && selectedRoom.amenities.length > 0
                ? selectedRoom.amenities
                : ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation']
              ).slice(0, 4).map(facility => (
                <span
                  key={facility}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium"
                >
                  ✓ {facility}
                </span>
              ))}
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">
            {selectedRoom.description ||
              `Peaceful, well-ventilated ${selectedRoom.roomType} room with natural daylight, separate submeter (₹9/unit) and essential facilities.`}
          </p>

          {/* Action Button: Enquire Now */}
          <button
            onClick={() => onOpenEnquiry(selectedRoom)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <span>Enquire / Contact Owner</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
