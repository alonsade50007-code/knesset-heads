// Joins many small still parts into a few big ones: far fewer draw calls, same picture.
import * as THREE from 'three';
import {glow} from './util.js';
const plain=glow(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),.06);plain.userData.shared=true;
// rig: nodes that move on their own; parts are merged onto the closest one. keep: materials that change colour later.
export function mergeParts(root,rig=[],keep=[]){root.updateMatrixWorld(true);const stop=new Set([root,...rig]),K=new Set(keep),bins=new Map();
 root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.solo||Array.isArray(m.material))return;const mt=m.material;if(mt.map||mt.transparent||m.geometry.morphAttributes.position||m.geometry.drawRange.count<1e9)return;
  let vis=true,n=m;while(!stop.has(n)){if(!n.visible)vis=false;n=n.parent}if(!vis)return;const id=n.uuid+(K.has(mt)?mt.uuid:'');if(!bins.has(id))bins.set(id,{n,mt:K.has(mt)?mt:null,l:[]});bins.get(id).l.push(m)});
 const v=new THREE.Vector3(),nm=new THREE.Matrix3(),M=new THREE.Matrix4(),w=new THREE.Color();
 for(const{n,mt,l}of bins.values()){let P=[],N=[],C=[],I=[];const inv=n.matrixWorld.clone().invert();for(const m of l){const g=m.geometry,p=g.attributes.position,q=g.attributes.normal,c=m.material.vertexColors?g.attributes.color:null,b=P.length/3;M.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(M);w.copy(m.material.color);
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);if(!mt)c?C.push(c.getX(i)*w.r,c.getY(i)*w.g,c.getZ(i)*w.b):C.push(w.r,w.g,w.b)}
   const flip=M.determinant()<0,x=g.index,cnt=x?x.count:p.count;for(let i=0;i<cnt;i+=3){const a=x?x.getX(i):i,d=x?x.getX(i+1):i+1,e=x?x.getX(i+2):i+2;flip?I.push(b+a,b+e,b+d):I.push(b+a,b+d,b+e)}m.removeFromParent()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(!mt)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const o=new THREE.Mesh(g,mt||plain);n.add(o)}
 return root}
