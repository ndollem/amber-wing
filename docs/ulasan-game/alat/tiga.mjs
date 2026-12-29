// Pengganti kecil (bukan three.js) untuk matematika yang dipakai aturan misi: titik dan kurva Catmull-Rom sentripetal.
export class Vector3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this} copy(v){return this.set(v.x,v.y,v.z)} clone(){return new Vector3(this.x,this.y,this.z)}
 add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this} sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this} addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this}
 subVectors(a,b){return this.set(a.x-b.x,a.y-b.y,a.z-b.z)} addVectors(a,b){return this.set(a.x+b.x,a.y+b.y,a.z+b.z)}
 multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this} divideScalar(s){return this.multiplyScalar(1/s)} dot(v){return this.x*v.x+this.y*v.y+this.z*v.z}
 cross(b){const{x,y,z}=this;return this.set(y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x)}
 length(){return Math.hypot(this.x,this.y,this.z)} lengthSq(){return this.dot(this)} normalize(){return this.divideScalar(this.length()||1)} setLength(l){return this.normalize().multiplyScalar(l)}
 distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z)} distanceToSquared(v){return this.distanceTo(v)**2} lerp(v,t){this.x+=(v.x-this.x)*t;this.y+=(v.y-this.y)*t;this.z+=(v.z-this.z)*t;return this}
 lerpVectors(a,b,t){return this.copy(a).lerp(b,t)} setScalar(s){return this.set(s,s,s)} applyAxisAngle(k,a){const c=Math.cos(a),s=Math.sin(a),d=k.dot(this)*(1-c),q=k.clone().cross(this);return this.set(this.x*c+q.x*s+k.x*d,this.y*c+q.y*s+k.y*d,this.z*c+q.z*s+k.z*d)} }
const poly=(x0,x1,t0,t1)=>{const c2=-3*x0+3*x1-2*t0-t1,c3=2*x0-2*x1+t0+t1;return t=>x0+t0*t+c2*t*t+c3*t*t*t}
const non=(x0,x1,x2,x3,d0,d1,d2)=>poly(x1,x2,((x1-x0)/d0-(x2-x0)/(d0+d1)+(x2-x1)/d1)*d1,((x2-x1)/d1-(x3-x1)/(d1+d2)+(x3-x2)/d2)*d1)
export class CatmullRomCurve3 { constructor(p,closed=false,type='centripetal',tension=0.5){this.points=p;this.closed=closed;this.type=type;this.tension=tension;this.arcLengthDivisions=200}
 getPoint(t,o=new Vector3()){const P=this.points,l=P.length,p=(l-(this.closed?0:1))*t;let i=Math.floor(p),w=p-i;if(this.closed)i+=i>0?0:(Math.floor(Math.abs(i)/l)+1)*l;else if(w===0&&i===l-1){i=l-2;w=1}
  const p0=this.closed||i>0?P[(i-1+l)%l]:P[0].clone().multiplyScalar(2).sub(P[1]),p1=P[i%l],p2=P[(i+1)%l],p3=this.closed||i+2<l?P[(i+2)%l]:P[l-1].clone().multiplyScalar(2).sub(P[l-2]);
  if(this.type==='catmullrom'){const k=this.tension,f=a=>poly(p1[a],p2[a],k*(p2[a]-p0[a]),k*(p3[a]-p1[a]))(w);return o.set(f('x'),f('y'),f('z'))}
  const e=this.type==='chordal'?0.5:0.25;let d0=p0.distanceToSquared(p1)**e,d1=p1.distanceToSquared(p2)**e,d2=p2.distanceToSquared(p3)**e;if(d1<1e-4)d1=1;if(d0<1e-4)d0=d1;if(d2<1e-4)d2=d1;
  const f=a=>non(p0[a],p1[a],p2[a],p3[a],d0,d1,d2)(w);return o.set(f('x'),f('y'),f('z'))}
 getLengths(n=this.arcLengthDivisions){if(this.c&&this.c.length===n+1)return this.c;const c=[0];let q=this.getPoint(0),s=0;for(let i=1;i<=n;i++){const r=this.getPoint(i/n);s+=r.distanceTo(q);c.push(s);q=r}return this.c=c}
 getLength(){const c=this.getLengths();return c[c.length-1]}
 getUtoTmapping(u){const c=this.getLengths(),m=c.length,T=u*c[m-1];let lo=0,hi=m-1,i;while(lo<=hi){i=Math.floor(lo+(hi-lo)/2);const d=c[i]-T;if(d<0)lo=i+1;else if(d>0)hi=i-1;else{hi=i;break}}i=hi;if(c[i]===T)return i/(m-1);return(i+(T-c[i])/(c[i+1]-c[i]))/(m-1)}
 getPointAt(u,o){return this.getPoint(this.getUtoTmapping(u),o)} getSpacedPoints(n=5){const p=[];for(let d=0;d<=n;d++)p.push(this.getPointAt(d/n));return p} getPoints(n=5){const p=[];for(let d=0;d<=n;d++)p.push(this.getPoint(d/n));return p}
 getTangent(t,o=new Vector3()){const a=Math.max(0,t-1e-4),b=Math.min(1,t+1e-4);return o.copy(this.getPoint(b)).sub(this.getPoint(a)).normalize()} getTangentAt(u,o){return this.getTangent(this.getUtoTmapping(u),o)} }
export class DataTexture{} export const DataUtils={toHalfFloat:()=>0}
export const RedFormat=0,RGBAFormat=0,HalfFloatType=0,RepeatWrapping=0,LinearFilter=0,LinearMipmapLinearFilter=0,NearestFilter=0
/** hanya urutan YXZ, yang dipakai aturan misi */
export class Euler { constructor(x=0,y=0,z=0,order='XYZ'){this.x=x;this.y=y;this.z=z;this.order=order} set(x,y,z){this.x=x;this.y=y;this.z=z;return this} }
Vector3.prototype.applyEuler=function(e){if(e.order!=='YXZ')throw Error('Euler '+e.order);let{x,y,z}=this,c=Math.cos(e.z),s=Math.sin(e.z);[x,y]=[x*c-y*s,x*s+y*c];c=Math.cos(e.x);s=Math.sin(e.x);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(e.y);s=Math.sin(e.y);[x,z]=[x*c+z*s,-x*s+z*c];return this.set(x,y,z)}
Vector3.prototype.setY=function(y){this.y=y;return this};Vector3.prototype.setX=function(x){this.x=x;return this};Vector3.prototype.setZ=function(z){this.z=z;return this}

export class Vector2 { constructor(x = 0, y = 0) { this.x = x; this.y = y } set(x, y) { this.x = x; this.y = y; return this } copy(o) { return this.set(o.x, o.y) } }
