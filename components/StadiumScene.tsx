'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

function Player({ x, z, color, phase = 0 }: { x:number; z:number; color:string; phase?:number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({clock}) => {
    if (!group.current) return;
    const t = clock.elapsedTime * 0.75 + phase;
    group.current.position.set(x + Math.sin(t) * 1.45, Math.abs(Math.sin(t * 2.6)) * .13, z + Math.cos(t * .72) * 1.1);
    group.current.rotation.y = Math.atan2(Math.cos(t) * 1.45, -Math.sin(t * .72) * .8);
  });
  return <group ref={group}>
    <mesh position={[0,.82,0]}><capsuleGeometry args={[.27,.72,5,10]}/><meshStandardMaterial color={color} roughness={.5}/></mesh>
    <mesh position={[0,1.52,0]}><sphereGeometry args={[.2,16,16]}/><meshStandardMaterial color="#b87955"/></mesh>
    <mesh position={[-.18,.22,0]} rotation={[0,0,.1]}><capsuleGeometry args={[.085,.42,4,8]}/><meshStandardMaterial color="#273b30"/></mesh>
    <mesh position={[.18,.22,0]} rotation={[0,0,-.1]}><capsuleGeometry args={[.085,.42,4,8]}/><meshStandardMaterial color="#273b30"/></mesh>
  </group>;
}
function Ball() {
  const ref=useRef<THREE.Mesh>(null);
  useFrame(({clock})=>{
    if(!ref.current)return;
    const t=clock.elapsedTime;
    ref.current.position.set(Math.sin(t*.85)*5,.38+Math.abs(Math.sin(t*2.1))*1.1,Math.cos(t*.58)*3);
    ref.current.rotation.x+=.045; ref.current.rotation.z+=.035;
  });
  return <mesh ref={ref}><icosahedronGeometry args={[.36,1]}/><meshStandardMaterial color="#ffffff" roughness={.28} metalness={.08}/></mesh>;
}
function Pitch() {
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.18,0]}><planeGeometry args={[36,24]}/><meshStandardMaterial color="#168343" roughness={.9}/></mesh>
  {Array.from({length:12},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-16.5+i*3, -.165, 0]}><planeGeometry args={[1.5,23.8]}/><meshStandardMaterial color={i%2===0?"#168343":"#1b914b"}/></mesh>)}
  <gridHelper args={[36,36,"#eaffef","#b8edc7"]} position={[0,-.12,0]}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.1,0]}><ringGeometry args={[4.25,4.34,80]}/><meshBasicMaterial color="#f3fff5" side={THREE.DoubleSide}/></mesh>
  {[-17,17].map(x=><group key={x} position={[x,0,0]}>
    <mesh position={[0,1.35,-3]}><boxGeometry args={[.16,2.7,.16]}/><meshStandardMaterial color="#f8fff9" metalness={.4}/></mesh>
    <mesh position={[0,1.35,3]}><boxGeometry args={[.16,2.7,.16]}/><meshStandardMaterial color="#f8fff9" metalness={.4}/></mesh>
    <mesh position={[0,2.7,0]}><boxGeometry args={[.16,.16,6]}/><meshStandardMaterial color="#f8fff9" metalness={.4}/></mesh>
  </group>)}
 </group>;
}
function Scene(){
 const camera=useRef<THREE.PerspectiveCamera>(null);
 const { size } = useThree();
 const isMobile = size.width < 700;
 useFrame(({pointer,clock})=>{
  if(!camera.current)return;
  const t=clock.elapsedTime;
  const targetX=Math.sin(t*.13)*(isMobile?1.1:2.2)+pointer.x*(isMobile?.35:1.1);
  const targetY=(isMobile?20:15)+pointer.y*(isMobile?.35:.8)+Math.sin(t*.17)*.35;
  const targetZ=(isMobile?47:31)+Math.sin(t*.12)*(isMobile?1.2:1.8);
  camera.current.position.x=THREE.MathUtils.lerp(camera.current.position.x,targetX,.025);
  camera.current.position.y=THREE.MathUtils.lerp(camera.current.position.y,targetY,.025);
  camera.current.position.z=THREE.MathUtils.lerp(camera.current.position.z,targetZ,.025);
  camera.current.lookAt(0,0,0);
 });
 return <>
  <PerspectiveCamera ref={camera} makeDefault position={[0,isMobile?20:15,isMobile?47:31]} fov={43}/>
  <ambientLight intensity={1.6}/>
  <directionalLight position={[10,20,8]} intensity={2.8} color="#ffffff"/>
  <pointLight position={[-12,9,-8]} intensity={35} color="#9cffb6"/>
  <group scale={isMobile?[.48,1,.9]:[1,1,1]}>
    <Pitch/>
    <Player x={-10} z={-5} color="#f5fff7"/>
    <Player x={-5} z={4} color="#0d542c" phase={1.1}/>
    <Player x={1} z={-4} color="#f5fff7" phase={2.2}/>
    <Player x={7} z={4} color="#0d542c" phase={3.1}/>
    <Player x={11} z={-3} color="#f5fff7" phase={4.2}/>
    <Player x={3} z={6} color="#0d542c" phase={5.1}/>
    <Ball/>
  </group>
  <fog attach="fog" args={["#f5faf6",.025,85]}/>
 </>
}
export function StadiumScene(){
 return <div className="stadium-canvas" aria-hidden="true"><Canvas dpr={[1,1.5]} gl={{antialias:true,alpha:true}} camera={{position:[0,15,31],fov:43}}><Suspense fallback={null}><Scene/></Suspense></Canvas></div>;
}