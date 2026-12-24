// Pemuat GLB dengan ramp 4 nada, dither baju, kulit bersih, dan garis tepi 1 pixel pada 640x360. Contoh untuk src/, belum dipakai game.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true}); r.setSize(640,360,false); document.body.append(r.domElement)
const s=new THREE.Scene(); s.background=new THREE.Color('#a583b2'); const cam=new THREE.PerspectiveCamera(32,16/9,.1,50); cam.position.set(.4,1.25,4.6); cam.lookAt(0,1.1,0)
const R={kulit:['#6b3440','#a65c48','#d9925f','#f2bd87'],baju:['#37364f','#55536d','#6f6d88','#8f8ca4'],mata:['#17162b','#17162b','#2b2540','#2b2540'],mulut:['#5c1f3c','#5c1f3c','#8f2540','#8f2540']}
const hex=h=>new THREE.Vector3(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255))
const V=(o)=>`#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
out vec3 n; void main(){
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
n=normalize(mat3(modelMatrix)*objectNormal); gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
${o?'vec3 c=normalize(normalMatrix*objectNormal); gl_Position.xy+=normalize(c.xy+1e-5)*gl_Position.w*vec2(2./640.,2./360.);':''}}`
const body=(name)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{c:{value:R[name].map(hex)},halus:{value:name==='kulit'?1:0}},vertexShader:V(false),fragmentShader:`in vec3 n; uniform vec3 c[4]; uniform float halus; out vec4 o;
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);} float bay(){vec2 p=gl_FragCoord.xy;return b2(p*.5)*.25+b2(p)+.03;}
void main(){float t=clamp((dot(normalize(n),normalize(vec3(-.42,.62,.66)))*.6+.45)*3.,0.,2.999);float i=floor(t);i+=step(halus>.5?.5:bay(),smoothstep(.3,.7,t-i));o=vec4(c[int(i)],1.);}`})
const line=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,vertexShader:V(true),fragmentShader:`in vec3 n; out vec4 o; void main(){o=vec4(.11,.118,.224,1.);}`})
new GLTFLoader().load('uji.glb',g=>{
  const t=[-1.5,-.5,.5,1.5], out=[]; const root=g.scene, meshes=[]; root.traverse(o=>{if(o.isMesh)meshes.push(o)})
  for(const m of meshes){const k=m.material.name; m.material=body(k); if(k==='kulit'||k==='baju'){const l=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,line):0; l.bind(m.skeleton,m.bindMatrix); l.morphTargetInfluences=m.morphTargetInfluences; l.frustumCulled=false; m.parent.add(l)} m.frustumCulled=false}
  s.add(root); const mix=new THREE.AnimationMixer(root); mix.clipAction(g.animations[0]).play(); r.autoClear=false; r.clear()
  t.forEach((x,i)=>{mix.setTime(i*.6); root.position.x=x; const D=meshes[0].morphTargetDictionary; meshes.forEach(m=>{m.morphTargetInfluences[D.kedip]=i===2?1:0;m.morphTargetInfluences[D.senyum]=i>0?1:0}); s.background=i?null:new THREE.Color('#a583b2'); r.render(s,cam)})
  document.body.dataset.ready=JSON.stringify({clips:g.animations.length,morph:Object.keys(meshes[0].morphTargetDictionary),tris:meshes.reduce((a,m)=>a+m.geometry.index.count/3,0),skin:meshes.every(m=>m.isSkinnedMesh)})
})
