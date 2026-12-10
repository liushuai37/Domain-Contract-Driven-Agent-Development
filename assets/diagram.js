/* DCDAD v0.1 — native web component, fixed coordinates, no dependencies. */
(()=>{
"use strict";
const NS="http://www.w3.org/2000/svg", nodes=new Set("concept core-concept entity value-object state initial final component interface boundary module input output external process datastore note".split(" ")), edges=new Set("relation association aggregation composition inheritance dependency transition flow".split(" "));
let serial=0;
function svg(tag,attrs={},value){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(value!==undefined)el.textContent=value;return el;}
function num(el,key,def){const raw=el.getAttribute(key);if(raw===null&&def!==undefined)return def;if(raw===null||!raw.trim()||!Number.isFinite(Number(raw)))throw Error("Invalid "+key);return Number(raw);}
function text(g,x,y,label,cls=""){g.append(svg("text",{x,y,class:cls},label));}
function rect(g,x,y,w,h,cls="shape",rx=0){g.append(svg("rect",{x,y,width:w,height:h,rx,class:cls}));}
function line(g,x1,y1,x2,y2){g.append(svg("line",{x1,y1,x2,y2,class:"line"}));}
function circle(g,cx,cy,r,cls){g.append(svg("circle",{cx,cy,r,class:cls}));}
function node(el,W,H){
 const id=el.id,kind=el.getAttribute("kind"),label=el.getAttribute("label")||"",x=num(el,"x"),y=num(el,"y"),w=num(el,"w",140),h=num(el,"h",60);
 if(!id||!nodes.has(kind))throw Error("Invalid node "+id+" "+kind);
 if(w<=0||h<=0||x<0||y<0||x+w>W||y+h>H)throw Error("Node outside canvas: "+id);
 if(!label&&!["initial","final","boundary"].includes(kind))throw Error("Missing label: "+id);
 const fields=(el.getAttribute("fields")||"").split("|").filter(Boolean);
 if(fields.length&&!["entity","value-object"].includes(kind))throw Error("Invalid fields: "+id);
 if(["entity","value-object"].includes(kind)&&h<(kind==="value-object"?45:30)+fields.length*16+4)throw Error("Entity too short: "+id);
 if(["initial","final","interface"].includes(kind)&&w!==h)throw Error("Circular node needs w=h: "+id);
 return {id,kind,label,x,y,w,h,cx:x+w/2,cy:y+h/2,fields};
}
function drawNode(g,n){
 const {kind:k,x,y,w,h,cx,cy,label,fields}=n;
 if(["concept","core-concept"].includes(k))g.append(svg("ellipse",{cx,cy,rx:w/2,ry:h/2,class:k==="core-concept"?"shape soft":"shape"}));
 else if(k==="initial"||k==="final"){circle(g,cx,cy,w/2,k==="initial"?"shape solid":"shape");if(k==="final")circle(g,cx,cy,w/3,"solid");return;}
 else if(k==="interface"){circle(g,cx,cy,w/2,"shape");text(g,cx,y+h+12,label,"label");return;}
 else if(k==="boundary"){rect(g,x,y,w,h,"boundary",4);text(g,cx,y+12,label,"label");return;}
 else if(k==="datastore"){line(g,x,y,x+w,y);line(g,x,y+h,x+w,y+h);}
 else if(k==="entity"||k==="value-object"){
   rect(g,x,y,w,h);const head=k==="value-object"?45:30;
   if(k==="value-object")text(g,cx,y+11,"«value object»","label");
   text(g,cx,y+(head===45?29:15),label,"title");line(g,x,y+head,x+w,y+head);
   fields.forEach((f,i)=>text(g,x+9,y+head+11+i*16,f,"field"));return;
 }else{
   rect(g,x,y,w,h,["state","module"].includes(k)?"shape soft":"shape",["state","process"].includes(k)?12:0);
   if(k==="component"){rect(g,x+w-24,y+7,15,17);rect(g,x+w-28,y+10,8,4);rect(g,x+w-28,y+17,8,4);}
 }
 text(g,cx,cy,label,["module","core-concept"].includes(k)?"title":"");
}
function clip(n,p){
 const dx=p[0]-n.cx,dy=p[1]-n.cy;if(!dx&&!dy)throw Error("Edge points at node center: "+n.id);
 const rx=n.w/2,ry=n.h/2;
 const round=["concept","core-concept","initial","final","interface"].includes(n.kind);
 const t=round?1/Math.hypot(dx/rx,dy/ry):1/Math.max(Math.abs(dx)/rx,Math.abs(dy)/ry);
 return [n.cx+dx*t,n.cy+dy*t];
}
function marker(defs,id,k){
 const diamond=["aggregation","composition"].includes(k),triangle=k==="inheritance";
 const m=svg("marker",{id,viewBox:"0 0 12 12",refX:diamond?1:11,refY:6,markerWidth:12,markerHeight:12,markerUnits:"userSpaceOnUse",orient:"auto"});
 m.append(svg("path",{d:diamond?"M1 6 L6 1 L11 6 L6 11 Z":triangle?"M1 1 L11 6 L1 11 Z":"M1 1 L11 6 L1 11",stroke:"var(--ink)","stroke-width":1.2,fill:k==="composition"?"var(--ink)":diamond||triangle?"var(--paper)":"none"}));defs.append(m);
}
function vias(raw,W,H){return raw.trim()?raw.trim().split(/\s+/).map(s=>{const a=s.split(",");if(a.length!==2||a.some(v=>!v.trim()||!Number.isFinite(Number(v))))throw Error("Invalid via: "+s);const p=a.map(Number);if(p[0]<0||p[0]>W||p[1]<0||p[1]>H)throw Error("Via outside canvas");return p;}):[];}
function mid(p){const lengths=p.slice(1).map((v,i)=>Math.hypot(v[0]-p[i][0],v[1]-p[i][1]));let r=lengths.reduce((a,b)=>a+b,0)/2;if(!r)throw Error("Zero length edge");for(let i=0;i<lengths.length;i++){const l=lengths[i];if(l&&r<=l){const t=r/l;return [p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t];}r-=l;}return p.at(-1);}
function drawEdge(g,e,map,prefix,W,H){
 const a=map.get(e.getAttribute("from")),b=map.get(e.getAttribute("to")),k=e.getAttribute("kind")||"relation";
 if(!a||!b||!edges.has(k))throw Error("Invalid edge "+e.getAttribute("from")+" -> "+e.getAttribute("to"));
 const via=vias(e.getAttribute("via")||"",W,H);if(a===b&&!via.length)throw Error("Self-loop requires via");
 const p=[clip(a,via[0]||[b.cx,b.cy]),...via,clip(b,via.at(-1)||[a.cx,a.cy])], attrs={points:p.map(v=>v.join(",")).join(" "),class:"line"+(k==="dependency"?" dash":"")};
 if(["aggregation","composition"].includes(k))attrs["marker-start"]="url(#"+prefix+k+")";
 else if(k!=="association")attrs["marker-end"]="url(#"+prefix+(k==="inheritance"?"inheritance":"arrow")+")";
 g.append(svg("polyline",attrs));const m=mid(p),label=e.getAttribute("label");
 if(label)text(g,num(e,"label-x",m[0]),num(e,"label-y",m[1]-11),label,"label");
 for(const [attr,i,j] of [["from-card",0,1],["to-card",p.length-1,p.length-2]]){const val=e.getAttribute(attr);if(val){const u=p[i],v=p[j],dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||1;text(g,u[0]+18*dx/l-9*dy/l,u[1]+18*dy/l+9*dx/l,val,"cardinality");}}
}
class DiagramCanvas extends HTMLElement{
 connectedCallback(){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>this.render(),{once:true});else queueMicrotask(()=>this.render());}
 render(){
  this.querySelectorAll(":scope > svg, :scope > .error").forEach(e=>e.remove());
  try{
   const W=num(this,"width",800),H=num(this,"height",400);if(W<=0||H<=0)throw Error("Invalid canvas size");
   const map=new Map();for(const el of this.querySelectorAll(":scope > d-node")){const n=node(el,W,H);if(map.has(n.id))throw Error("Duplicate node "+n.id);map.set(n.id,n);}
   const label=this.getAttribute("label")||"Architecture diagram",root=svg("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":label}),defs=svg("defs"),prefix="dcdad-"+(++serial)+"-";
   root.append(svg("title",{},label));for(const k of ["arrow","inheritance","aggregation","composition"])marker(defs,prefix+k,k);root.append(defs);
   const bg=svg("g"),links=svg("g"),fg=svg("g");for(const n of map.values())drawNode(n.kind==="boundary"?bg:fg,n);for(const e of this.querySelectorAll(":scope > d-edge"))drawEdge(links,e,map,prefix,W,H);
   root.append(bg,links,fg);this.append(root);this.dataset.status="ok";
  }catch(e){const msg=document.createElement("div");msg.className="error";msg.textContent=e.message;this.append(msg);this.dataset.status="error";}
 }
}
if(!customElements.get("diagram-canvas"))customElements.define("diagram-canvas",DiagramCanvas);
})();
