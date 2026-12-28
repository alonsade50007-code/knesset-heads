// How the picture is put together: the far world is drawn small, blurred like a real lens, and the players are drawn sharp on top.
import * as THREE from 'three';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makeView(R,near,far,cam){
 const o={colorSpace:THREE.SRGBColorSpace,depthBuffer:true,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter},A=new THREE.WebGLRenderTarget(64,64,o),B=new THREE.WebGLRenderTarget(64,64,{...o,depthBuffer:false});
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
 const blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false,toneMapped:false});
 // the blurred world, a touch darker and richer than the players, fading at the edges
 const comp=new THREE.ShaderMaterial({uniforms:{t:{value:A.texture}},vertexShader:VS,fragmentShader:`uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,1.12))*.86;vec2 q=u-vec2(.5,.52);c*=1.-smoothstep(.12,.62,dot(q,q)*1.7)*.42;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,depthTest:false,depthWrite:false});
 let k=1;const V=new THREE.Vector2();R.autoClear=false;
 const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,qc)};
 return{size(){R.getDrawingBufferSize(V);const h=Math.min(V.y,Math.max(220,Math.min(430,V.y*.5))),w=Math.round(V.x*h/V.y);A.setSize(w,Math.round(h));B.setSize(w,Math.round(h));k=h/430},
  soft:.4,
  render(){R.setRenderTarget(A);R.clear();R.render(far,cam);const s=this.soft*k;if(s>.05){blur.uniforms.t.value=A.texture;blur.uniforms.d.value.set(s/A.width,0);pass(blur,B);blur.uniforms.t.value=B.texture;blur.uniforms.d.value.set(0,s/A.height);pass(blur,A)}
   R.setRenderTarget(null);R.clear();pass(comp,null);R.render(near,cam)}}}
