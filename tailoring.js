// Tailored wool hanging on a curved wooden hanger. Coordinates face local -Z.
import * as T from 'three';
export function tailorCoat(stand,hat,brass,walnut){
 const PI=Math.PI,TAU=2*PI,{sin,cos,exp,sqrt,abs,pow}=Math;
 const pt=(...p)=>new T.Vector3(...p);
 const m=(color,roughness,extra={})=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide,...extra});
 const felt=m('#1b1a1d',.88),ink=m('#161619',.47),satin=m('#32323a',.47),button=m('#15161a',.23),thread=m('#3a3940',.76);
 const wool=new T.MeshPhysicalMaterial({color:'#373840',roughness:.72,sheen:.74,sheenRoughness:.63,sheenColor:new T.Color('#656674'),side:T.DoubleSide,vertexColors:true});
 function add(root,geo,mat,pos){
   const obj=new T.Mesh(geo,mat);if(pos)obj.position.copy(pos);
   obj.castShadow=true;obj.receiveShadow=true;root.add(obj);return obj
 }
 function grid(root,mat,w,h,F){
   const g=new T.BufferGeometry(),p=[],uv=[],colors=[],idx=[];
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     const u=i/w,v=j/h,[x,y,z,a=1]=F(u,v);p.push(x,y,z);colors.push(a,a,a);uv.push(u,1-v);
     if(i*j){const k=j*(w+1)+i;idx.push(k-w-2,k-w-1,k,k,k-1,k-w-2)}
   }
   for(const [key,arr,s] of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,s));
   g.setIndex(idx);g.computeVertexNormals();return add(root,g,mat)
 }
 function line(root,mat,points,r,closed=false){
   const c=new T.CatmullRomCurve3(points.map(p=>pt(...p)),closed);
   return add(root,new T.TubeGeometry(c,Math.max(12,points.length*2),r,6,closed),mat);
 }
 function run(n,f){return Array.from({length:n},(_,i)=>f(i/(n-1)))}
 const brim=(u,v)=>{const a=u*TAU;return [(.098+.062*v)*cos(a),(.016*cos(2*a)+.007*sin(a)-.003)*v*v,.006+(.113+.075*v)*sin(a)]};
 grid(hat,felt,72,8,brim);
 line(hat,ink,run(37,t=>brim(t,1)).slice(0,-1),.002,true);
 grid(hat,felt,80,24,(u,v)=>{
    const a=u*TAU,r=(1-.108*v)*sqrt(1-Math.pow(v,9));
    const pinch=.18*exp(-((abs(cos(a))-.5)**2)/.04-((v-.78)**2)/.07)*Math.max(0,-sin(a));
    return [.102*r*cos(a)*(1-pinch),.126*v-.032*Math.pow(v,25)+.009*v*cos(2*a),.006+.118*r*sin(a)]
 });
 grid(hat,ink,64,3,(u,v)=>[.103*(1-.027*v)*cos(u*TAU),.004+.029*v,.006+.119*(1-.027*v)*sin(u*TAU)]);
 const garment=new T.Group();garment.position.set(0,1.702,-.158);garment.rotation.z=-.009;stand.add(garment);
 // The hook bears directly on the horizontal brass peg.
 line(stand,brass,[[0,1.706,0],[0,1.766,-.052],[0,1.767,-.159],[0,1.77,-.185]],.007);
 add(stand,new T.SphereGeometry(.011,20,12),brass,pt(0,1.77,-.185));
 line(garment,brass,[[0,.051,.018],[0,.064,.016],[0,.074,0],[0,.064,-.016],[0,.046,0],[0,-.023,0]],.003);
 line(garment,walnut,[[-.204,-.083,0],[-.11,-.044,0],[0,-.019,0],[.11,-.044,0],[.204,-.083,0]],.011);
 // Warp each side of the coat around the shoulder line and the fall of the hem.
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 function cloth(u,v,front=1){
   const edge=abs(u),side=u<0?-1:1;
   const width=.194+.016*exp(-((v-.093)**2)/.008)-.035*sin(PI*v)+.031*v*v;
   const x=u*width+.01*v*sin(5*v);
   const y=-v*1.115-(.084*pow(edge,1.31)+.002*u)*(1-v)+.008*pow(v,6)*cos(11*u);
   const fold=sin(13*u+1.7*v+.34*sin(6*v))+.36*sin(27*u+2*v)+.23*cos(36*u-4*v);
   const depth=(.028+.03*smooth(v*7)+.008*sin(v*9)+(.002+.014*v)*fold)*sqrt(1-pow(edge,5));
   return [x,y,-front*depth+.012*v,.86+.106*fold-.26*edge**5-.39*exp(-v*21)]
 }
 for(const d of [-1,1])grid(garment,wool,60,48,(x,t)=>cloth((2*x-1)*d,t,d));
 const front=(u,v,off=.002)=>{const [x,y,z]=cloth(u,v);return [x,y,z-off]};
 // Back faces the room. Join the panel edges over the hanger with a rounded shoulder seam.
 grid(garment,wool,64,12,(x,v)=>{
   const u=x*2-1,[px,py,z]=cloth(u,0);
   return [px,py-.77*z*sin(v*PI),z*cos(v*PI),.84+.11*cos(v*PI)]
 });
 line(garment,ink,run(54,t=>front(.005,.008+.987*t)),.00105);
 line(garment,ink,run(22,t=>front(.042,.636+.358*t)),.00135);
 line(garment,ink,run(46,t=>front(t*1.94-.97,.993)),.0014);
 grid(garment,satin,48,7,(u,v)=>{
   const a=TAU*u;return [(.056+v*.017)*cos(a),.027-.05*v+.007*sin(a),(.039+.007*v)*sin(a)]
 });
 for(const d of [-1,1]){
   line(garment,thread,run(18,t=>front(d*(.39+.555*t),.007+.067*t*t)),.00074);
   const sleeve=(u,v)=>{
     const a=TAU*u,r=.05-.015*v+.003*sin(v*17);
     const roll=1+.05*sin(4*a+v*4)+.074*exp(-((v-.61)**2)/.019)*sin(79*v+2.3*sin(a));
     const x=d*(.184+.026*sin(PI*v)+.002*v+.004*d*v+r*cos(a)*roll);
     return [x,-.082-.619*v-.006*d*v+.021*cos(a)*(v-1),.006+.049*v*v+r*.82*sin(a)*roll,.76+.18*cos(3*a+v)+.09*sin(79*v+2.3*sin(a))*exp(-((v-.61)**2)/.019)]
   };
   grid(garment,wool,28,44,sleeve);
   grid(garment,wool,28,8,(u,v)=>{const [x,y,z]=sleeve(u,0),q=cos(v*PI/2);return [d*.142+(x-d*.142)*q,y+.036*sin(PI*v/2),.006+(z-.006)*q,.85]});
   for(const level of [.97,.997])line(garment,ink,run(25,t=>sleeve(t,level)).slice(0,-1),.0017,true);
 }
}

// A quilted leather cushion with eased edges and tension folds at the stitch line.
export function chairPad(width,height,depth,seed){
 const nx=56,ny=36;
 const g=new T.PlaneGeometry(width,height,nx,ny),a=g.attributes.position,cols=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const idx=i+j*(nx+1),u=2*i/nx-1,v=1-2*j/ny;
   const edge=Math.max(Math.abs(u),Math.abs(v)),corner=Math.abs(u*v)**5;
   const seam=Math.pow((1-u*u)*(1-v*v),.54);
   const tension=(.0037*Math.sin(21*u+v*2+seed)+.0025*Math.cos(35*u-2*v)+.0019*Math.sin(49*u+v*4))*Math.pow(Math.abs(v),2.6);
   const roll=.016*(1-edge**9)+depth*seam+.024*u*u+.003*Math.cos(7*u+seed)*seam;
   const z=roll+tension+.0023*Math.sin(17*v+2*u)*u**6;
   a.setXYZ(idx,u*width*.5*(1-.046*corner),v*height*.5*(1-.178*corner),z);
   const c=.57+.54*seam+.13*v+22*tension-.11*corner;
   cols.push(c,c,c);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 // The sides, sewn down into the panel behind, so the cushion is closed when seen from the side.
 const ring=[];
 for(let i=0;i<=nx;i++)ring.push(i);
 for(let j=1;j<=ny;j++)ring.push(nx+j*(nx+1));
 for(let i=nx-1;i>=0;i--)ring.push(i+ny*(nx+1));
 for(let j=ny-1;j>=1;j--)ring.push(j*(nx+1));
 const P=[...a.array],UV=[...g.attributes.uv.array],C=[...cols],I=[...g.index.array],base=a.count,D=.03;
 for(const k of ring){
   const x=a.getX(k),y=a.getY(k),z=a.getZ(k),u=g.attributes.uv.getX(k),v=g.attributes.uv.getY(k);
   P.push(x,y,z,x,y,-D);UV.push(u,v,u,v);C.push(.5,.5,.5,.44,.44,.44);
 }
 for(let r=0;r<ring.length;r++){
   const t0=base+2*r,b0=t0+1,t1=base+2*((r+1)%ring.length),b1=t1+1;
   I.push(t0,t1,b1,t0,b1,b0);
 }
 const out=new T.BufferGeometry();
 out.setAttribute('position',new T.Float32BufferAttribute(P,3));out.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
 out.setAttribute('color',new T.Float32BufferAttribute(C,3));out.setIndex(I);out.computeVertexNormals();
 g.dispose();return out;
}
