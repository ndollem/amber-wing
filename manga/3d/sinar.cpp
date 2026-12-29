// Perender kecil untuk panel manga 3D: menelusuri bentuk jarak (SDF) dan menyimpan bahan, arah permukaan, letak, bayangan, dan celah tiap pixel.
// Pakai lewat ruang.py. Bangun: g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC sinar.cpp -o sinar.so
#include <cmath>
#include <cstdint>
#include <algorithm>
struct V { float x, y, z; }; static inline V operator+(V a, V b){ return {a.x+b.x,a.y+b.y,a.z+b.z}; } static inline V operator-(V a, V b){ return {a.x-b.x,a.y-b.y,a.z-b.z}; } static inline V operator*(V a, float k){ return {a.x*k,a.y*k,a.z*k}; }
static inline float dot(V a, V b){ return a.x*b.x+a.y*b.y+a.z*b.z; } static inline float len(V a){ return std::sqrt(dot(a,a)); } static inline V nrm(V a){ return a*(1.f/std::max(len(a),1e-9f)); }
static inline float kl(float x, float a, float b){ return x<a?a:x>b?b:x; }
static inline float hash(int x,int y,int z){ uint32_t h=x*374761393u+y*668265263u+z*2147483647u; h=(h^(h>>13))*1274126177u; return ((h^(h>>16))&0xffffff)/16777215.f; }
static float desah(V p){ int X=(int)std::floor(p.x),Y=(int)std::floor(p.y),Z=(int)std::floor(p.z); float u=p.x-X,v=p.y-Y,w=p.z-Z; u=u*u*(3-2*u); v=v*v*(3-2*v); w=w*w*(3-2*w); auto L=[](float a,float b,float t){return a+(b-a)*t;}; return L(L(L(hash(X,Y,Z),hash(X+1,Y,Z),u),L(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),L(L(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),L(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w); }
struct Prim { int jenis, op, sub, _; float k, q[7]; float m[12]; float s[3], lip; };   // m = dunia ke lokal (baris), s = skala lokal
struct Bagian { int mulai, n, bahan, ubah; float c[3], r; float m[12]; float u[8]; };   // c,r = bola pembungkus; m = dunia ke lokal bagian; u = angka ubahan permukaan
static inline V kali(const float*m, V p){ return {m[0]*p.x+m[1]*p.y+m[2]*p.z+m[3], m[4]*p.x+m[5]*p.y+m[6]*p.z+m[7], m[8]*p.x+m[9]*p.y+m[10]*p.z+m[11]}; }
static float prim(const Prim&P, V w){ V p=kali(P.m,w); p.x/=P.s[0]; p.y/=P.s[1]; p.z/=P.s[2]; const float*q=P.q; float d;
  switch(P.jenis){
    case 0: { V a{p.x/q[0],p.y/q[1],p.z/q[2]}, b{a.x/q[0],a.y/q[1],a.z/q[2]}; float k0=len(a),k1=len(b); d=k1<1e-6f?-std::min(q[0],std::min(q[1],q[2])):k0*(k0-1)/k1; break; }
    case 1: { float r1=q[0],r2=q[1],h=q[2]; float b=(r1-r2)/std::max(h,1e-4f); if(std::fabs(b)>=1){ d=std::min(len(p)-r1,len({p.x,p.y-h,p.z})-r2); break; } float a=std::sqrt(1-b*b), qx=std::sqrt(p.x*p.x+p.z*p.z), qy=p.y, k=-b*qx+a*qy; d=k<0?std::sqrt(qx*qx+qy*qy)-r1:k>a*h?std::sqrt(qx*qx+(qy-h)*(qy-h))-r2:qx*a+qy*b-r1; break; }
    case 2: { V a{std::fabs(p.x)-q[0]+q[3],std::fabs(p.y)-q[1]+q[3],std::fabs(p.z)-q[2]+q[3]}; V b{std::max(a.x,0.f),std::max(a.y,0.f),std::max(a.z,0.f)}; d=len(b)+std::min(std::max(a.x,std::max(a.y,a.z)),0.f)-q[3]; break; }
    case 3: { float a=std::sqrt(p.x*p.x+p.z*p.z)-q[0]; d=std::sqrt(a*a+p.y*p.y)-q[1]; break; }
    case 4: { float a=std::sqrt(p.x*p.x+p.z*p.z)-q[0]+q[2], b=std::fabs(p.y)-q[1]+q[2]; d=std::min(std::max(a,b),0.f)+std::sqrt(std::max(a,0.f)*std::max(a,0.f)+std::max(b,0.f)*std::max(b,0.f))-q[2]; break; }
    case 5: d=p.y; break;
    default: { float a=std::sqrt(p.x*p.x+p.z*p.z), h=q[2]; float t=kl(p.y/h,0,1), r=q[0]+(q[1]-q[0])*t, w_=q[3]; float e=std::fabs(a-r)-w_; float b=std::fabs(p.y-h*.5f)-h*.5f; d=std::max(e,b); }   // kerah atau lengan baju: tabung kerucut berongga
  } return d*P.lip; }
static float lipat(const Bagian&B, V p){ const float*u=B.u; switch(B.ubah){
    case 1: { float a=std::atan2(p.x,p.z)*u[1]; float r=std::fabs(std::sin(a+.5f*std::sin(p.y*.9f))); return -u[0]*std::pow(1-r,3.f)-u[0]*.35f*std::pow(std::fabs(std::sin(p.y*u[2]+a*.0f)),6.f); }  // rajutan
    case 2: { V q=p*u[1]; float n=desah({q.x+3*desah(q*.6f),q.y*1.6f,q.z}); float m=desah({q.x*2.3f+7,q.y*3.1f,q.z*2.3f}); return -u[0]*(std::pow(1-std::fabs(2*n-1),4.f)*.9f+.25f*std::pow(1-std::fabs(2*m-1),4.f)); }  // lipatan kain: parit tajam
    case 3: { V q=p*u[1]; return -u[0]*(desah(q)+.5f*desah(q*2.1f)+.25f*desah(q*4.3f)); }  // batu, roti
    case 4: { float a=std::atan2(p.x,p.z); float n=desah({a*u[1],p.y*.12f,3}); return -u[0]*std::pow(std::fabs(std::sin(a*u[1]*2+4*n)),.6f); }  // rambut
    case 5: { V q=p*u[1]; float s=q.y+1.2f*desah(q*.5f); float f=s-std::floor(s); return -u[0]*(std::pow(std::fabs(2*f-1),3.f)*.6f+desah(q*1.3f)+.5f*desah(q*2.9f)); }  // dinding batu berlapis
    case 6: { float L=u[1], r=std::sqrt(p.x*p.x+p.z*p.z)+1e-3f, sa=p.x/r, ca=p.z/r, n=desah({p.x*.13f+u[5],p.y*.07f,p.z*.13f}); float ph=(p.y+u[4]*(sa*.8f+ca*.35f)*r*.55f)/u[3]+n*2.2f; float f=ph-std::floor(ph), g=std::pow(1-std::fabs(2*f-1),2.2f); float e0=std::exp(-std::pow(p.y/(.30f*L),2.f)), e1=std::exp(-std::pow((p.y-L)/(.30f*L),2.f)); float m=desah({sa*1.7f+u[5]*3,p.y*.11f,ca*1.7f}); return -u[0]*g*(u[2]*e0+u[6]*e1+.10f)*kl(m*2.1f-.35f,0,1.3f); }  // lipatan lengan dan kaki: menajam di sendi, menipis ke tengah
    case 7: { V q{p.x*u[1],p.y*u[2],p.z*u[1]}; float n=desah({q.x+1.6f*desah(q*.7f)+u[3],q.y+q.x*.55f,q.z}); return -u[0]*std::pow(1-std::fabs(2*n-1),5.f); }  // kain yang jatuh: lipatan panjang
  } return 0; }
struct Hasil { float d; int b, s; };
static Hasil peta(const Bagian*B,int nb,const Prim*P,V p,float batas=1e9f){ Hasil h{batas,-1,0}; for(int i=0;i<nb;i++){ const Bagian&b=B[i]; float db=len({p.x-b.c[0],p.y-b.c[1],p.z-b.c[2]})-b.r; if(db>h.d) continue; if(db>b.r*.6f&&db>1.f){ h={db,i,0}; continue; } float d=1e9f, dk=1e9f; int s=0;
    for(int j=b.mulai;j<b.mulai+b.n;j++){ const Prim&q=P[j]; float e=prim(q,p); if(q.op==0){ if(e<dk){dk=e;s=q.sub;} if(q.k>0){ float t=std::max(q.k-std::fabs(d-e),0.f)/q.k; d=std::min(d,e)-t*t*q.k*.25f; } else d=std::min(d,e); } else if(q.op==1){ float t=q.k>0?std::max(q.k-std::fabs(d+e),0.f)/q.k:0; d=std::max(d,-e)+t*t*q.k*.25f; } else { float t=q.k>0?std::max(q.k-std::fabs(d-e),0.f)/q.k:0; d=std::max(d,e)+t*t*q.k*.25f; } }
    if(b.ubah&&d<4.f) d=(d+0)-lipat(b,kali(b.m,p))*1.f; if(b.ubah) d*=.72f; if(d<h.d) h={d,i,s}; } return h; }
extern "C" void lukis(const Bagian*B,int nb,const Prim*P,const float*cam /*mata3 kanan3 atas3 depan3 fokus cx cy jauh*/,int W,int H,const float*L,int nl,float*out /*H W 14: bahan sub nx ny nz x y z kedalaman bay0 bay1 celah bagian lx.. */,float eps){
  V o{cam[0],cam[1],cam[2]},R{cam[3],cam[4],cam[5]},U{cam[6],cam[7],cam[8]},F{cam[9],cam[10],cam[11]}; float f=cam[12],cx=cam[13],cy=cam[14],far_=cam[15];
  #pragma omp parallel for schedule(dynamic,4)
  for(int y=0;y<H;y++) for(int x=0;x<W;x++){ float*q=out+(y*W+x)*16; for(int i=0;i<16;i++)q[i]=0; q[0]=-1; V d=nrm(F+R*((x+.5f-cx)/f)+U*(-(y+.5f-cy)/f)); float t=0; Hasil h{0,-1,0}; int i=0; bool kena=false; for(;i<260&&t<far_;i++){ h=peta(B,nb,P,o+d*t); if(h.d<eps*(1+t*.0006f)){kena=true;break;} t+=h.d*.92f; }
    if(!kena) continue; V p=o+d*t; float e=eps*2.2f; auto D=[&](V a){return peta(B,nb,P,a).d;}; V n=nrm({D(p+V{e,0,0})-D(p-V{e,0,0}),D(p+V{0,e,0})-D(p-V{0,e,0}),D(p+V{0,0,e})-D(p-V{0,0,e})});
    h=peta(B,nb,P,p); q[0]=B[h.b].bahan; q[1]=h.s; q[2]=n.x;q[3]=n.y;q[4]=n.z;q[5]=p.x;q[6]=p.y;q[7]=p.z;q[8]=t; q[12]=h.b; V l=kali(B[h.b].m,p); q[13]=l.x;q[14]=l.y;q[15]=l.z;
    for(int k=0;k<nl&&k<2;k++){ V a{L[k*4],L[k*4+1],L[k*4+2]}; float s=eps*10, m=1; V b=p+n*(eps*16); for(int j=0;j<70&&s<L[k*4+3];j++){ float g=peta(B,nb,P,b+a*s).d; if(g<eps*.5f){m=0;break;} s+=std::max(g,eps*2); } q[9+k]=m; }
    float c=0; for(int j=1;j<=4;j++){ float g=.55f*j*j*eps*18*.25f; c+=(g-D(p+n*g))/g*(1.f/j); } q[11]=kl(c*.48f,0,1); } }
