'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';

type PlayerSpec = { x:number; z:number; color:string; speed:number; phase:number };

function Player({ spec, onMove }: { spec:PlayerSpec; onMove:(position:THREE.Vector3)=>void }) {
  const group = useRef<THREE.Group>(null);
  const bodyMaterial = useMemo(() => new THREE.MeshStandardMaterial({color:spec.color, emissive:spec.color, emissiveIntensity:.16, roughness:.55}),[spec.color]);
  useFrame(({clock}) => {
    if (!group.current) return;
    const t=clock.elapsedTime*spec.speed+spec.phase;
    const x=spec.x+Math.sin(t)*2.4;
    const z=spec.z+Math.cos(t*.75)*1.9;
    const previous=group.current.position.clone();
    group.current.position.set(x,Math.abs(Math.sin(t*2.6))*.1,z);
    const dx=x-previous.x, dz=z-previous.z;
    if(Math.hypot(dx,dz)>.001) group.current.rotation.y=Math.atan2(dx,dz);
    onMove(group.current.position);
  });
  return <group ref={group}>
    <mesh position={[0,.85,0]} castShadow><capsuleGeometry args={[.32,.85,6,12]}/><primitive object={bodyMaterial} attach="material"/></mesh>
    <mesh position={[0,1.65,0]} castShadow><sphereGeometry args={[.24,16,16]}/><meshStandardMaterial color="#dae6d5" roughness={.7}/></mesh>
  </group>;
}

function Football({ players }: { players:React.MutableRefObject<THREE.Vector3[]> }) {
  const ball=useRef<THREE.Mesh>(null);
  const previous=useRef(new THREE.Vector3());
  const pass=useRef(0);
  useFrame(({clock},delta)=>{
    if(!ball.current)return;
    const t=clock.elapsedTime;
    pass.current+=delta*.52;
    if(pass.current>=1)pass.current-=1;
    const from=players.current[Math.floor(t/1.92)%4] ?? new THREE.Vector3(-6,0,-3);
    const to=players.current[(Math.floor(t/1.92)+1)%4] ?? new THREE.Vector3(5,0,3);
    const p=pass.current<.5?2*pass.current*pass.current:1-Math.pow(-2*pass.current+2,2)/2;
    const x=THREE.MathUtils.lerp(from.x,to.x,p), z=THREE.MathUtils.lerp(from.z,to.z,p);
    const loft=pass.current<.78?Math.sin(pass.current/.78*Math.PI)*2.2:Math.sin((pass.current-.78)/.22*Math.PI)*.45;
    ball.current.position.set(x,.38+loft,z);
    const dx=x-previous.current.x,dz=z-previous.current.z;
    ball.current.rotation.x+=dz*2.6;ball.current.rotation.z-=dx*2.6;ball.current.rotation.y+=delta*.8;
    previous.current.set(x,0,z);
  });
  return <mesh ref={ball} castShadow><icosahedronGeometry args={[.38,1]}/><meshStandardMaterial color="#efffea" emissive="#22ff66" emissiveIntensity={.22} roughness={.35}/></mesh>;
}

function Floodlights(){
 const positions:[number,number][]=[[-17,-11],[17,-11],[-17,11],[17,11]];
 return <group>
  {positions.map(([x,z],i)=><group key={i} position={[x,0,z]}>
    <mesh position={[0,7,0]}><cylinderGeometry args={[.18,.28,14,8]}/><meshStandardMaterial color="#26382a" metalness={.6} roughness={.4}/></mesh>
    <mesh position={[0,14,0]}><boxGeometry args={[1.8,.7,.5]}/><meshBasicMaterial color="#eaffec"/></mesh>
    <mesh position={[x*-.45,-1.5,z*-.45]} rotation={[Math.PI,0,0]}><coneGeometry args={[7.5,22,20,1,true]}/><meshBasicMaterial color="#22ff66" transparent opacity={.035} depthWrite={false} side={THREE.DoubleSide}/></mesh>
    <pointLight position={[0,13.5,0]} color="#baffc5" intensity={i===0?16:10} distance={32}/>
  </group>)}
 </group>;
}

function Pitch(){
 const lineMaterial=useMemo(()=>new THREE.LineBasicMaterial({color:"#22ff66",transparent:true,opacity:.72}),[]);
 const lineGeometries=useMemo(()=>{
  const paths=[
   [[-15,.04,-9.5],[15,.04,-9.5],[15,.04,9.5],[-15,.04,9.5],[-15,.04,-9.5]],
   [[0,.04,-9.5],[0,.04,9.5]]
  ];
  return paths.map(points=>new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],p[1],p[2]))));
 },[]);
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[34,22]}/><meshStandardMaterial color="#0b2a14" roughness={.85} metalness={.05}/></mesh>
  {Array.from({length:10},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-15.3+i*3.4,.012,0]}><planeGeometry args={[1.7,21.8]}/><meshStandardMaterial color={i%2?"#0d351a":"#0b2a14"} roughness={.9}/></mesh>)}
  {lineGeometries.map((geometry,i)=><primitive key={i} object={new THREE.Line(geometry,lineMaterial)}/>)}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.045,0]}><ringGeometry args={[2.8,2.95,64]}/><meshBasicMaterial color="#22ff66" transparent opacity={.72} side={THREE.DoubleSide}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.035,0]}><ringGeometry args={[0,2.8,64]}/><meshBasicMaterial color="#22ff66" transparent opacity={.045} side={THREE.DoubleSide}/></mesh>
  <mesh position={[-15,1.2,0]}><boxGeometry args={[.16,2.4,5.2]}/><meshStandardMaterial color="#efffea" emissive="#22ff66" emissiveIntensity={.15}/></mesh>
  <mesh position={[15,1.2,0]}><boxGeometry args={[.16,2.4,5.2]}/><meshStandardMaterial color="#efffea" emissive="#22ff66" emissiveIntensity={.15}/></mesh>
 </group>;
}

function Particles(){
 const points=useRef<THREE.Points>(null);
 const positions=useMemo(()=>{
  const values=new Float32Array(150*3);
  for(let i=0;i<150;i++){values[i*3]=(Math.random()-.5)*42;values[i*3+1]=.6+Math.random()*14;values[i*3+2]=(Math.random()-.5)*28;}
  return values;
 },[]);
 useFrame(({clock})=>{if(points.current){points.current.rotation.y=clock.elapsedTime*.025;points.current.position.y=Math.sin(clock.elapsedTime*.4)*.25;}});
 return <points ref={points}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry><pointsMaterial color="#22ff66" size={.14} transparent opacity={.65}/></points>;
}

function Scene(){
 const camera=useRef<THREE.PerspectiveCamera>(null);
 const playerPositions=useRef<THREE.Vector3[]>(Array.from({length:4},()=>new THREE.Vector3()));
 const {size}=useThree();
 const mobile=size.width<700;
 const specs:PlayerSpec[]=[
  {x:-6.5,z:-3.2,color:"#22ff66",speed:.95,phase:0},
  {x:5.5,z:3,color:"#efffea",speed:1.05,phase:1.6},
  {x:-3,z:4.5,color:"#22ff66",speed:.85,phase:3.1},
  {x:7.2,z:-3.8,color:"#efffea",speed:1,phase:4.5}
 ];
 const started=useRef<number|null>(null);
 useFrame(({clock,pointer})=>{
  if(!camera.current)return;
  const now=clock.elapsedTime;
  if(started.current===null)started.current=now;
  const fly=Math.min((now-started.current)*.42,1);
  const ease=1-Math.pow(1-fly,4);
  const scrollNorm=typeof window!=="undefined"?Math.min(window.scrollY/900,1):0;
  const px=mobile?pointer.x*.45:pointer.x*2.4;
  const py=mobile?pointer.y*.25:pointer.y*.9;
  const targetX=Math.sin(now*.18)* (mobile?1.1:2.8)+px;
  const targetY=(mobile?26:20)-ease*(mobile?5:11.2)-scrollNorm*1.4+py;
  const targetZ=(mobile?43:32)-ease*(mobile?6:11.8)-scrollNorm*2;
  camera.current.position.x=THREE.MathUtils.lerp(camera.current.position.x,targetX,.035);
  camera.current.position.y=THREE.MathUtils.lerp(camera.current.position.y,targetY,.035);
  camera.current.position.z=THREE.MathUtils.lerp(camera.current.position.z,targetZ,.035);
  camera.current.lookAt(Math.sin(now*.12)*.8,.9,0);
 });
 return <>
  <PerspectiveCamera ref={camera} makeDefault position={[0,mobile?26:22,mobile?43:34]} fov={mobile?48:46}/>
  <color attach="background" args={["#071007"]}/><fog attach="fog" args={["#071007",.017]}/>
  <ambientLight color="#1f3a24" intensity={1.35}/>
  <directionalLight position={[14,28,12]} color="#22ff66" intensity={2.1}/>
  <directionalLight position={[-16,20,-14]} color="#79dc80" intensity={1.45}/>
  <Pitch/><Floodlights/>
  {specs.map((spec,i)=><Player key={i} spec={spec} onMove={p=>{playerPositions.current[i].copy(p);}}/>)}
  <Football players={playerPositions}/>
  <Particles/>
 </>;
}
export function StadiumScene(){
 return <div className="stadium-canvas" aria-hidden="true"><Canvas dpr={[1,2]} gl={{antialias:true,alpha:true}}><Suspense fallback={null}><Scene/></Suspense></Canvas></div>;
}