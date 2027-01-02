// pelacak cahaya kecil: trace scene.bin out.f32 W H spp bounces
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <float.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);} static inline V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-20f));}
typedef struct{V a,e1,e2,n[3];V alb,emi;int type;int id;}T; // type 0 difus 1 kaca tipis 2 basah 3 cermin air
typedef struct{V lo,hi;int l,n;}N;
T*t;int*ix;N*nd;int nn=0;V*cen;
static float ax(V a,int k){return k==0?a.x:k==1?a.y:a.z;}
static int kx;static int cmp(const void*a,const void*b){float p=ax(cen[*(int*)a],kx),q=ax(cen[*(int*)b],kx);return p<q?-1:p>q;}
static float luas(V a,V b){V d=sub(b,a);return d.x<0?0:d.x*d.y+d.y*d.z+d.z*d.x;}
static V mn(V a,V b){return v(fminf(a.x,b.x),fminf(a.y,b.y),fminf(a.z,b.z));}static V mx(V a,V b){return v(fmaxf(a.x,b.x),fmaxf(a.y,b.y),fmaxf(a.z,b.z));}
static V*tlo,*thi;
#define BN 16
static void build(int i,int s,int n){V BIG=v(1e30,1e30,1e30),lo=BIG,hi=mul(BIG,-1),cl=BIG,ch=hi;for(int j=s;j<s+n;j++){lo=mn(lo,tlo[ix[j]]);hi=mx(hi,thi[ix[j]]);cl=mn(cl,cen[ix[j]]);ch=mx(ch,cen[ix[j]]);}
 nd[i].lo=lo;nd[i].hi=hi;if(n<=3){nd[i].l=s;nd[i].n=n;return;}float best=1e30;int ba=-1,bb=0;
 for(int k=0;k<3;k++){float a=ax(cl,k),w=ax(ch,k)-a;if(w<1e-9f)continue;V bl[BN],bh[BN];int c[BN]={0};for(int q=0;q<BN;q++){bl[q]=BIG;bh[q]=mul(BIG,-1);}for(int j=s;j<s+n;j++){int q=(ax(cen[ix[j]],k)-a)/w*(BN-1e-3f);if(q<0)q=0;if(q>BN-1)q=BN-1;c[q]++;bl[q]=mn(bl[q],tlo[ix[j]]);bh[q]=mx(bh[q],thi[ix[j]]);}
  float R[BN];V l=BIG,h=mul(BIG,-1);int m=0;for(int q=BN-1;q>0;q--){l=mn(l,bl[q]);h=mx(h,bh[q]);m+=c[q];R[q]=m?luas(l,h)*m:0;}l=BIG;h=mul(BIG,-1);m=0;for(int q=0;q<BN-1;q++){l=mn(l,bl[q]);h=mx(h,bh[q]);m+=c[q];if(!m||m==n)continue;float S=luas(l,h)*m+R[q+1];if(S<best){best=S;ba=k;bb=q;}}}
 int m;if(ba<0){m=n/2;}else{float a=ax(cl,ba),w=ax(ch,ba)-a;int p=s,e=s+n-1;while(p<=e){int q=(ax(cen[ix[p]],ba)-a)/w*(BN-1e-3f);if(q<=bb)p++;else{int z=ix[p];ix[p]=ix[e];ix[e--]=z;}}m=p-s;if(m<=0||m>=n)m=n/2;}
 int l=nn;nn+=2;nd[i].l=l;nd[i].n=0;build(l,s,m);build(l+1,s+m,n-m);}
static inline float box(N*b,V o,V id,float tm){float a=(b->lo.x-o.x)*id.x,c=(b->hi.x-o.x)*id.x,mn=fminf(a,c),mx=fmaxf(a,c);a=(b->lo.y-o.y)*id.y;c=(b->hi.y-o.y)*id.y;mn=fmaxf(mn,fminf(a,c));mx=fminf(mx,fmaxf(a,c));a=(b->lo.z-o.z)*id.z;c=(b->hi.z-o.z)*id.z;mn=fmaxf(mn,fminf(a,c));mx=fminf(mx,fmaxf(a,c));return (mx>=fmaxf(mn,0)&&mn<tm)?fmaxf(mn,0):-1;}
typedef struct{float t,u,w;int i;}H;
static H hit(V o,V d,float tm,int any){H h={tm,0,0,-1};V id=v(1/d.x,1/d.y,1/d.z);int st[128],sp=0;float sd[128];sd[sp]=0;st[sp++]=0;while(sp){--sp;if(sd[sp]>=h.t)continue;N*b=nd+st[sp];if(!b->n){float p=box(nd+b->l,o,id,h.t),q=box(nd+b->l+1,o,id,h.t);int l=b->l,r=l+1;if(p>=0&&q>=0){if(p<q){sd[sp]=q;st[sp++]=r;sd[sp]=p;st[sp++]=l;}else{sd[sp]=p;st[sp++]=l;sd[sp]=q;st[sp++]=r;}}else if(p>=0){sd[sp]=p;st[sp++]=l;}else if(q>=0){sd[sp]=q;st[sp++]=r;}continue;}
 for(int j=b->l;j<b->l+b->n;j++){T*q=t+ix[j];if(any&&q->type==1)continue;V p=cross(d,q->e2);float D=dot(q->e1,p);if(fabsf(D)<1e-12f)continue;float iD=1/D;V s=sub(o,q->a);float u=dot(s,p)*iD;if(u<0||u>1)continue;V r=cross(s,q->e1);float w=dot(d,r)*iD;if(w<0||u+w>1)continue;float k=dot(q->e2,r)*iD;if(k>1e-4f&&k<h.t){h.t=k;h.u=u;h.w=w;h.i=ix[j];if(any)return h;}}}return h;}
static inline float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return (*s>>8)*(1.f/16777216.f);}
typedef struct{V o,fw,rt,up;float f,cx,cy;V sky0,sky1,skyh;V sun,sunc;float sunr;float fog;V fogc;V sp,sd;float si,sc,sv;}C;C c;
static V sky(V d){float y=d.y;V s=y>0?add(mul(c.skyh,powf(1-y,4)),mul(c.sky1,1-powf(1-y,4))):c.sky0;return s;}
static V hemi(V n,unsigned*s){float a=6.2831853f*rnd(s),r=rnd(s),q=sqrtf(r);V x=fabsf(n.x)>.5f?v(0,1,0):v(1,0,0);V tt=nrm(cross(n,x)),b=cross(n,tt);return nrm(add(add(mul(tt,cosf(a)*q),mul(b,sinf(a)*q)),mul(n,sqrtf(fmaxf(0,1-r)))));}
static inline float sorot(V p,V*w,float*D){V e=sub(c.sp,p);float q=dot(e,e);*D=sqrtf(q);*w=mul(e,1/(*D+1e-9f));float k=-dot(*w,c.sd);float z=(k-c.sc)/fmaxf(.02f*(1-c.sc),1e-5f);z=z<0?0:z>1?1:z;return c.si*z/q;}
static V jalan(V o,V d,int nb,unsigned*s){V L=v(0,0,0),T1=v(1,1,1);int kaca=0;for(int b=0;b<=nb;b++){H h=hit(o,d,1e9f,0);
  if(b==0&&c.fog>0){float q=1-expf(-c.fog*(h.i<0?1e4f:h.t));L=add(L,mul(c.fogc,q));T1=mul(T1,1-q);}
  if(b==0&&c.sv>0){float m=h.i<0?200:fminf(h.t,200);float u=rnd(s)*m;V p=add(o,mul(d,u)),w;float D,i=sorot(p,&w,&D);if(i>0&&hit(p,w,D-.02f,1).i<0)L=add(L,mul(v(1,1,1),fminf(i,c.si/4)*c.sv*m));}
  if(h.i<0){L=add(L,had(T1,sky(d)));return L;}
  T*q=t+h.i;V g=nrm(cross(q->e1,q->e2));V n=nrm(add(add(mul(q->n[0],1-h.u-h.w),mul(q->n[1],h.u)),mul(q->n[2],h.w)));if(dot(g,d)>0)g=mul(g,-1);if(dot(n,g)<0)n=mul(n,-1);if(dot(n,d)>0)n=g;
  V p=add(o,mul(d,h.t));L=add(L,had(T1,q->emi));
  if(q->type==1){float f=.04f+.96f*powf(1-fabsf(dot(n,d)),5);if(rnd(s)<f*.8f){d=sub(d,mul(n,2*dot(n,d)));o=add(p,mul(g,2e-3f));}else{T1=had(T1,q->alb);o=add(p,mul(d,2e-3f));}if(kaca++<8)b--;continue;}
  if(q->type==3||(q->type==2&&rnd(s)<.08f+.9f*powf(1-fabsf(dot(n,d)),4))){V r=sub(d,mul(n,2*dot(n,d)));if(q->type==2)r=nrm(add(r,mul(hemi(n,s),.06f)));if(dot(r,g)<=0)r=sub(d,mul(g,2*dot(g,d)));if(q->type==3)T1=had(T1,q->alb);d=r;o=add(p,mul(g,2e-3f));continue;}
  if(q->alb.x+q->alb.y+q->alb.z<=0)return L;
  T1=had(T1,q->alb);
  if(c.sunc.x+c.sunc.y+c.sunc.z>0){V sd=nrm(add(c.sun,mul(hemi(c.sun,s),c.sunr)));float k=dot(n,sd);if(k>0&&dot(g,sd)>0){H z=hit(add(p,mul(g,2e-3f)),sd,1e9f,1);if(z.i<0)L=add(L,mul(had(T1,c.sunc),k));}}
  if(c.si>0){V w;float D,i=sorot(p,&w,&D);float k=dot(n,w);if(i>0&&k>0&&dot(g,w)>0&&hit(add(p,mul(g,2e-3f)),w,D-.02f,1).i<0)L=add(L,mul(T1,i*k));}
  d=hemi(n,s);if(dot(d,g)<0)d=sub(d,mul(g,2*dot(d,g)));o=add(p,mul(g,2e-3f));
  if(b>1){float m=fmaxf(T1.x,fmaxf(T1.y,T1.z));if(rnd(s)>m)return L;T1=mul(T1,1/m);}
 }return L;}
int main(int a,char**A){FILE*f=fopen(A[1],"rb");int n;fread(&n,4,1,f);fread(&c,sizeof c,1,f);float*B=malloc((size_t)n*26*4);fread(B,4,(size_t)n*26,f);fclose(f);t=malloc(n*sizeof(T));cen=malloc(n*sizeof(V));ix=malloc(n*4);nd=malloc(2*n*sizeof(N)+64);
 for(int i=0;i<n;i++){float*q=B+26*i;V p[3];for(int k=0;k<3;k++)p[k]=v(q[3*k],q[3*k+1],q[3*k+2]);t[i].a=p[0];t[i].e1=sub(p[1],p[0]);t[i].e2=sub(p[2],p[0]);for(int k=0;k<3;k++)t[i].n[k]=v(q[9+3*k],q[10+3*k],q[11+3*k]);t[i].alb=v(q[18],q[19],q[20]);t[i].emi=v(q[21],q[22],q[23]);t[i].type=(int)q[24];t[i].id=(int)q[25];cen[i]=mul(add(add(p[0],p[1]),p[2]),1/3.f);ix[i]=i;}
 tlo=malloc(n*sizeof(V));thi=malloc(n*sizeof(V));for(int i=0;i<n;i++){V a=t[i].a,b=add(a,t[i].e1),d=add(a,t[i].e2);tlo[i]=mn(a,mn(b,d));thi[i]=mx(a,mx(b,d));}nn=1;build(0,0,n);int W=atoi(A[3]),Hh=atoi(A[4]),S=atoi(A[5]),nb=atoi(A[6]);float*O=malloc((size_t)W*Hh*5*4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){unsigned s=(y*7919u+x*104729u+1)*2654435761u|1;V L=v(0,0,0);int id=-1;float z=0;for(int k=0;k<S;k++){float u=x+(k?rnd(&s):.5f),w=y+(k?rnd(&s):.5f);V d=nrm(add(add(mul(c.rt,(u/W-c.cx)*1.f),mul(c.up,(c.cy-w/Hh)*((float)Hh/W))),mul(c.fw,c.f)));
   if(!k){V o=c.o;for(int q=0;q<6;q++){H h=hit(o,d,1e9f,0);if(h.i<0)break;z+=h.t;if(t[h.i].type==1){o=add(o,mul(d,h.t+2e-3f));continue;}id=t[h.i].id;break;}if(id<0)z=1e9f;}
   V q=jalan(c.o,d,nb,&s);float m=fmaxf(q.x,fmaxf(q.y,q.z));if(m>12)q=mul(q,12/m);if(m==m)L=add(L,q);}
  float*o=O+5*((size_t)y*W+x);o[0]=L.x/S;o[1]=L.y/S;o[2]=L.z/S;o[3]=id;o[4]=z;}
 f=fopen(A[2],"wb");fwrite(O,4,(size_t)W*Hh*5,f);fclose(f);return 0;}
