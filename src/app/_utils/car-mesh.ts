// A small, dependency-free 3D mesh renderer for the illustrative fallback.
// Shapes are deliberately stylised and are not manufacturer CAD data.
type V = [number,number,number];
type Face = {vertices:V[];color:string};
export interface ProjectedFace {points:string;fill:string;depth:number}
const circle=(n:number,i:number)=>i*2*Math.PI/n;
export function carMesh(model:string, color:string):Face[] {
 const suv=/model-y|model-x|ariya|enyaq|id-4|id-5|q[46]-|\/ix|ex[349]|ev9|ev5|mustang|atto|solterra|bz4x|eletre|g9|\/rz|\/eq[bc]|tavascan|i-pace|seal-ion|sealion/.test(model);
 const small=/zoe|spring|inster|t03|dolphin|a290|r5|r4|id-3|born|leaf|aceman|raval/.test(model);
 const van=/id-buzz|eqv|eqt/.test(model), sport=/taycan|e-tron-gt|cyberster|emeya|ioniq-6|model-s/.test(model);
 const l=small?1.82:van?2.45:sport?2.38:2.22, w=suv||van?0.98:small?0.83:0.94;
 const h=van?0.72:suv?0.58:sport?0.40:0.47, roof=van?1.30:suv?1.12:small?1.00:sport?0.80:0.92;
 const wheel=van?0.31:suv?0.34:small?0.27:0.30;
 const f:Face[]=[];const add=(vertices:V[],c:string)=>f.push({vertices,color:c});
 // Build a closed faceted body by sweeping an eight-sided cross-section along its length.
 const rings=(sections:number[][],colors:string[])=>{
  const verts:V[][]=sections.map(([x,half,bottom,top])=>[[x,bottom,-half*.79],[x,bottom,half*.79],[x,bottom+.10,half],[x,top-.10,half],[x,top,half*.74],[x,top,-half*.74],[x,top-.10,-half],[x,bottom+.10,-half]] as V[]);
  for(let i=0;i<verts.length-1;i++)for(let j=0;j<8;j++){const k=(j+1)%8;add([verts[i][j],verts[i+1][j],verts[i+1][k],verts[i][k]],colors[j]??color);}
  add(verts[0].slice().reverse(),color);add(verts[verts.length-1],color);
 };
 rings([[-l,w*.70,.24,h+.04],[-l*.86,w*.96,.15,h+.18],[-l*.48,w,.14,h+.20],[l*.46,w,.14,h+.20],[l*.84,w*.94,.18,h+.12],[l,w*.69,.28,h+.02]],['#19212b',color,color,color,color,color,color,color]);
 // Sloped glass cabin. Rear/front roof points differ between a hatch, SUV and fastback.
 const rear=van?-.88:small?-.77:sport?-.62:-.70, front=van?.62:small?.43:sport?.27:.39;
 const x0=-l*(van?.95:.82),x1=l*(van?.86:.55),z0=w*.83,z1=w*.64,y0=h+.18;
 const b:V[]=[[x0,y0,-z0],[x1,y0,-z0],[x1,y0,z0],[x0,y0,z0]];
 const t:V[]=[[l*rear,roof,-z1],[l*front,roof,-z1],[l*front,roof,z1],[l*rear,roof,z1]];
 add(t,color);for(let i=0;i<4;i++){const j=(i+1)%4;add([b[i],b[j],t[j],t[i]],'#243b4d');}
 // Side window pillars and door handles; black trim at the sill.
 for(const side of [-1,1]){
  const p=l*(rear+front)/2,z=side*(z0+z1)/2;
  add([[p-.035,y0,side*(z0+.004)],[p+.035,y0,side*(z0+.004)],[p+.035,roof,side*(z1+.004)],[p-.035,roof,side*(z1+.004)]],color);
  for(const x of [-l*.36,l*.12])add([[x-.10,h+.02,side*(w+.006)],[x+.10,h+.02,side*(w+.006)],[x+.10,h+.055,side*(w+.006)],[x-.10,h+.055,side*(w+.006)]],'#b4bec5');
 }
 // Cylindrical tyres with actual thickness, outer rim and hub.
 for(const x of [-l*.64,l*.64])for(const side of [-1,1]){
  const outer=side*(w+.08),inner=side*(w-.12),n=18;
  const ring=(r:number,z:number)=>Array.from({length:n},(_,i):V=>[x+Math.cos(circle(n,i))*r,wheel+Math.sin(circle(n,i))*r,z]);
  const a=ring(wheel,outer),b=ring(wheel,inner),rim=ring(wheel*.64,outer+side*.007),hub=ring(wheel*.21,outer+side*.012);
  for(let i=0;i<n;i++){const j=(i+1)%n;add([a[i],a[j],b[j],b[i]],'#14171b');add([a[i],a[j],rim[j],rim[i]],'#23272d');add([rim[i],rim[j],hub[j],hub[i]],i%3===0?'#d4dce4':'#626e7a');}
  add(hub,'#9aa7b0');add(b,'#171a1f');
 }
 for(const side of [-1,1]){
  const z=side*w*.43;
  add([[l+.005,h-.11,z-.18],[l+.005,h-.11,z+.18],[l+.005,h-.035,z+.18],[l+.005,h-.035,z-.18]],'#e4f9ff');
  add([[-l-.005,h-.10,z-.20],[-l-.005,h-.10,z+.20],[-l-.005,h-.02,z+.20],[-l-.005,h-.02,z-.20]],'#fa3438');
 }
 return f;
}
const rad=(v:number)=>v*Math.PI/180;
export function projectMesh(mesh:Face[],yaw:number,pitch:number,zoom:number):ProjectedFace[]{
 const a=rad(yaw),b=rad(pitch),c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),e=Math.sin(b);
 const rotate=([x,y,z]:V):V=>{y-=.55;const x1=x*c+z*s,z1=-x*s+z*c;return [x1,y*d-z1*e,y*e+z1*d];};
 const shade=(hex:string,k:number)=>{const v=parseInt(hex.slice(1),16);return '#'+[v>>16&255,v>>8&255,v&255].map(n=>Math.max(0,Math.min(255,Math.round(n*k))).toString(16).padStart(2,'0')).join('');};
 return mesh.map(f=>{const vs=f.vertices.map(rotate),p=vs[0],q=vs[1],r=vs[2];const u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i]);const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const norm=Math.hypot(...normal)||1;
 const light=.67+.36*Math.abs((normal[0]*-.36+normal[1]*.82+normal[2]*.44)/norm);
 return {points:vs.map(([x,y,z])=>{const k=64*zoom*8/(8-z);return `${(180+x*k).toFixed(2)},${(117-y*k).toFixed(2)}`;}).join(' '),fill:shade(f.color,light),depth:vs.reduce((s,v)=>s+v[2],0)/vs.length};}).sort((a,b)=>a.depth-b.depth);
}
