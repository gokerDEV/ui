var E=1000,M=600,v=0;function G(b){v+=1;let f=Math.random().toString(36).slice(2,7);return`${b}-${Date.now().toString(36)}-${v.toString(36)}-${f}`}function V(b){let f=0;for(let F of b)if(F.seq>f)f=F.seq;return f+1}function n(b,f){let F=new Map;for(let X of b)F.set(X.id,X);for(let X of f)F.set(X.id,X);return Array.from(F.values()).sort((X,Y)=>{if(X.seq!==Y.seq)return X.seq-Y.seq;if(X.ts!==Y.ts)return X.ts-Y.ts;if(X.authorId!==Y.authorId)return X.authorId.localeCompare(Y.authorId);return X.id.localeCompare(Y.id)})}function q(b,f=1.6){if(b.length<=2)return[...b];let F=f*f,X=[b[0]];for(let Y=1;Y<b.length-1;Y++){let Z=X[X.length-1],Q=b[Y],$=Q[0]-Z[0],J=Q[1]-Z[1];if($*$+J*J>=F)X.push(Q)}return X.push(b[b.length-1]),X}function D(b,f=b.length){let F=Math.max(0,Math.min(b.length,Math.floor(f))),X=new Set,Y=-1;for(let Q=0;Q<F;Q++){let $=b[Q];if($.type==="clear")Y=Q,X.clear();else if($.type==="undo")X.add($.targetOpId);else if($.type==="redo")X.delete($.targetOpId)}let Z=[];for(let Q=Y+1;Q<F;Q++){let $=b[Q];if($.type==="stroke"||$.type==="shape"||$.type==="text"){if(!X.has($.id))Z.push($)}}return Z}function L(b,f){let F=new Set,X=-1;for(let Y=0;Y<b.length;Y++){let Z=b[Y];if(Z.type==="clear")X=Y,F.clear();else if(Z.type==="undo")F.add(Z.targetOpId);else if(Z.type==="redo")F.delete(Z.targetOpId)}for(let Y=b.length-1;Y>X;Y--){let Z=b[Y];if(Z.authorId===f&&(Z.type==="stroke"||Z.type==="shape"||Z.type==="text")&&!F.has(Z.id))return Z.id}return null}function C(b,f){let F=[];for(let X of b)if(X.type==="clear")F.length=0;else if(X.authorId===f&&X.type==="undo")F.push(X.targetOpId);else if(X.authorId===f&&X.type==="redo"){let Y=F.lastIndexOf(X.targetOpId);if(Y!==-1)F.splice(Y,1)}else if(X.authorId===f&&(X.type==="stroke"||X.type==="shape"||X.type==="text"))F.length=0;return F.length>0?F[F.length-1]??null:null}function O(b){return JSON.stringify({format:"goker-blackboard-linear-log",version:4,logicalSize:[1000,600],ops:b})}function w(b){let f=b;if(typeof b==="string")try{f=JSON.parse(b)}catch{return[]}let F=Array.isArray(f)?f:f&&typeof f==="object"&&Array.isArray(f.ops)?f.ops:[],X=[];for(let Y of F){if(!Y||typeof Y!=="object")continue;let Z=Y;if(typeof Z.id!=="string"||typeof Z.seq!=="number"||typeof Z.authorId!=="string")continue;if(Z.type==="stroke"||Z.type==="shape"||Z.type==="text"||Z.type==="undo"||Z.type==="redo"||Z.type==="clear")X.push(Y)}return n([],X)}function A(b,f="#141917",F=b.length){let X=D(b,F),Y=(Q)=>Q.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Z=[`<rect width="1000" height="600" fill="${Y(f)}"/>`];for(let Q of X)if(Q.type==="stroke"&&Q.points.length>0){let $=Q.tool==="eraser"?f:Q.color,J=S(Q.points);Z.push(`<path d="${J}" fill="none" stroke="${Y($)}" stroke-width="${Q.size}" stroke-linecap="round" stroke-linejoin="round" opacity="${Q.opacity}"/>`)}else if(Q.type==="shape"){if(Q.shape==="rect"){let $=Math.min(Q.x1,Q.x2),J=Math.min(Q.y1,Q.y2),j=Math.abs(Q.x2-Q.x1),N=Math.abs(Q.y2-Q.y1);Z.push(`<rect x="${$.toFixed(1)}" y="${J.toFixed(1)}" width="${j.toFixed(1)}" height="${N.toFixed(1)}" rx="4" fill="none" stroke="${Y(Q.color)}" stroke-width="${Q.size}"/>`)}else if(Q.shape==="ellipse"){let $=(Q.x1+Q.x2)/2,J=(Q.y1+Q.y2)/2,j=Math.abs(Q.x2-Q.x1)/2,N=Math.abs(Q.y2-Q.y1)/2;Z.push(`<ellipse cx="${$.toFixed(1)}" cy="${J.toFixed(1)}" rx="${j.toFixed(1)}" ry="${N.toFixed(1)}" fill="none" stroke="${Y(Q.color)}" stroke-width="${Q.size}"/>`)}else if(Q.shape==="arrow"){let $=Math.atan2(Q.y2-Q.y1,Q.x2-Q.x1),J=Math.max(10,Q.size*3.5),j=Q.x2-J*Math.cos($-Math.PI/6),N=Q.y2-J*Math.sin($-Math.PI/6),_=Q.x2-J*Math.cos($+Math.PI/6),K=Q.y2-J*Math.sin($+Math.PI/6);Z.push(`<path d="M${Q.x1.toFixed(1)} ${Q.y1.toFixed(1)} L${Q.x2.toFixed(1)} ${Q.y2.toFixed(1)} M${j.toFixed(1)} ${N.toFixed(1)} L${Q.x2.toFixed(1)} ${Q.y2.toFixed(1)} L${_.toFixed(1)} ${K.toFixed(1)}" fill="none" stroke="${Y(Q.color)}" stroke-width="${Q.size}" stroke-linecap="round" stroke-linejoin="round"/>`)}}else if(Q.type==="text")Z.push(`<text x="${Q.x.toFixed(1)}" y="${Q.y.toFixed(1)}" fill="${Y(Q.color)}" font-family="Outfit,system-ui,sans-serif" font-size="${Q.fontSize}" font-weight="500">${Y(Q.text)}</text>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600">${Z.join("")}</svg>`}function S(b){if(b.length===1){let Y=b[0];return`M${Y[0].toFixed(1)} ${Y[1].toFixed(1)} l0.1 0`}let f=b[0],F=`M${f[0].toFixed(1)} ${f[1].toFixed(1)}`;for(let Y=1;Y<b.length-1;Y++){let Z=b[Y],Q=b[Y+1],$=((Z[0]+Q[0])/2).toFixed(1),J=((Z[1]+Q[1])/2).toFixed(1);F+=` Q${Z[0].toFixed(1)} ${Z[1].toFixed(1)} ${$} ${J}`}let X=b[b.length-1];return F+=` L${X[0].toFixed(1)} ${X[1].toFixed(1)}`,F}function T(b,f){let F=L(b,f.authorId);if(!F)return null;return{id:G(f.authorId),seq:V(b),ts:Date.now(),authorId:f.authorId,authorName:f.authorName,authorColor:f.authorColor,type:"undo",targetOpId:F}}function B(b,f){let F=C(b,f.authorId);if(!F)return null;return{id:G(f.authorId),seq:V(b),ts:Date.now(),authorId:f.authorId,authorName:f.authorName,authorColor:f.authorColor,type:"redo",targetOpId:F}}var U=`:host {
  --bb-bg: #ffffff;
  --bb-board-bg: #fcfcfc;
  --bb-grid: rgba(17, 17, 19, 0.08);
  --bb-surface: #f4f4f6;
  --bb-border: #e4e4e7;
  --bb-border-strong: #d4d4d8;
  --bb-fg: #111113;
  --bb-muted: #6e6e77;
  --bb-accent: #111113;
  --bb-accent-fg: #ffffff;
  --bb-radius: 12px;
  --bb-font: 'Outfit', system-ui, -apple-system, sans-serif;
  --bb-mono: 'Paper Mono', ui-monospace, SFMono-Regular, monospace;

  display: block;
  width: 100%;
  font-family: var(--bb-font);
  color: var(--bb-fg);
  box-sizing: border-box;
}

:host *,
:host *::before,
:host *::after {
  box-sizing: border-box;
}

.shell {
  background: var(--bb-bg);
  border: 1px solid var(--bb-border);
  border-radius: var(--bb-radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-block-end: 1px solid var(--bb-border);
  background: var(--bb-bg);
}

.group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.peer-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  border: 1px solid var(--bb-border);
  background: var(--bb-surface);
  font-family: var(--bb-mono);
  font-size: 10.5px;
  color: var(--bb-fg);
}

.peer-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  display: inline-block;
}

.tool-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  block-size: 28px;
  padding-inline: 10px;
  border-radius: 9999px;
  border: 1px solid var(--bb-border);
  background: transparent;
  color: var(--bb-muted);
  font-family: var(--bb-font);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
}

.tool-btn:hover:not(:disabled) {
  color: var(--bb-fg);
  border-color: var(--bb-border-strong);
  background: var(--bb-surface);
}

.tool-btn.is-active,
.tool-btn.is-primary {
  background: var(--bb-accent);
  color: var(--bb-accent-fg);
  border-color: var(--bb-accent);
}

.tool-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.swatch {
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
}

.swatch.is-active {
  border-color: var(--bb-fg);
  transform: scale(1.1);
}

.size-input {
  width: 66px;
  accent-color: var(--bb-accent);
  cursor: pointer;
}

/* ── Drawing Surface ──────────────────────────────────────────────────────── */

.stage {
  position: relative;
  width: 100%;
  aspect-ratio: 5 / 3;
  min-height: 210px;
  background-color: var(--bb-board-bg);
  background-image: radial-gradient(var(--bb-grid) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
  touch-action: none;
  overflow: hidden;
  cursor: crosshair;
}

.board-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.cursor-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.remote-cursor {
  position: absolute;
  top: 0;
  left: 0;
  transform: translate(-2px, -2px);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  pointer-events: none;
  transition: transform 40ms linear;
}

.remote-cursor-dot {
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
}

.remote-cursor-tag {
  padding: 2px 7px;
  border-radius: 9999px;
  color: #ffffff;
  font-family: var(--bb-mono);
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.text-input-float {
  position: absolute;
  z-index: 8;
  min-width: 120px;
  padding: 4px 8px;
  border: 1.5px solid var(--bb-accent);
  border-radius: 6px;
  background: rgba(17, 17, 19, 0.85);
  color: #ffffff;
  font-family: var(--bb-font);
  font-size: 18px;
  outline: none;
}

/* ── Linear Timeline Replay & Export Footer ───────────────────────────────── */

.bottombar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  border-block-start: 1px solid var(--bb-border);
  background: var(--bb-surface);
}

.replay-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 200px;
}

.replay-range {
  flex: 1;
  min-width: 80px;
  accent-color: var(--bb-accent);
  cursor: pointer;
}

.log-meta {
  font-family: var(--bb-mono);
  font-size: 10.5px;
  color: var(--bb-muted);
  white-space: nowrap;
}

/* ── Skin: classic-2013 (authentic green-black matte chalkboard) ────────────── */

:host([skin='classic-2013']) .stage {
  background-color: #141b18;
  background-image: radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size: 24px 24px;
}

/* ── Skin: minimal (compact embedded board for cards & sidebars) ──────────── */

:host([skin='minimal']) .stage {
  min-height: 170px;
}

:host([skin='minimal']) .btn-shape,
:host([skin='minimal']) .btn-export,
:host([skin='minimal']) .size-input {
  display: none;
}

:host([skin='minimal']) .topbar,
:host([skin='minimal']) .bottombar {
  padding: 7px 10px;
}
`;var W=null;function R(b){try{if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype&&"adoptedStyleSheets"in b){if(!W)W=new CSSStyleSheet,W.replaceSync(U);b.adoptedStyleSheets=[W];return}}catch{}let f=document.createElement("style");f.textContent=U,b.appendChild(f)}class H{#X=null;#F=new Set;constructor(b){if(typeof BroadcastChannel<"u")this.#X=new BroadcastChannel(`goker-blackboard:${b}`),this.#X.onmessage=(f)=>{if(!f.data||typeof f.data!=="object")return;for(let F of this.#F)F(f.data)}}send(b){try{this.#X?.postMessage(b)}catch{}}subscribe(b){return this.#F.add(b),()=>{this.#F.delete(b)}}close(){this.#F.clear(),this.#X?.close(),this.#X=null}}class z{#X;#F=null;#V=new Set;#j=[];#n=!1;#Q=null;constructor(b){this.#X=b,this.#b()}#b(){if(this.#n||typeof WebSocket>"u")return;try{let b=new WebSocket(this.#X);this.#F=b,b.onopen=()=>{while(this.#j.length>0&&b.readyState===WebSocket.OPEN)b.send(this.#j.shift())},b.onmessage=(f)=>{try{let F=JSON.parse(String(f.data));if(!F||typeof F!=="object")return;for(let X of this.#V)X(F)}catch{}},b.onclose=()=>{if(this.#F===b)this.#F=null;if(!this.#n)this.#Q=setTimeout(()=>this.#b(),1500)}}catch{if(!this.#n)this.#Q=setTimeout(()=>this.#b(),2000)}}send(b){let f=JSON.stringify(b);if(this.#F&&this.#F.readyState===WebSocket.OPEN)this.#F.send(f);else if(b.kind==="op"||b.kind==="sync-request"){if(this.#j.length<200)this.#j.push(f)}}subscribe(b){return this.#V.add(b),()=>{this.#V.delete(b)}}close(){if(this.#n=!0,this.#Q!==null)clearTimeout(this.#Q),this.#Q=null;this.#V.clear(),this.#F?.close(),this.#F=null}}class x{#X=new Set;createPeer(){let b=new Set,f=(F)=>{for(let X of b)X(F)};return this.#X.add(f),{send:(F)=>{for(let X of this.#X)if(X!==f)X(F)},subscribe:(F)=>{return b.add(F),()=>{b.delete(F)}},close:()=>{b.clear(),this.#X.delete(f)}}}}var I=typeof HTMLElement<"u"?HTMLElement:class{},g=["#f4f4f5","#f97316","#38bdf8","#22c55e","#facc15","#ec4899"],y=["#111113","#ef4444","#2563eb","#16a34a","#d97706","#9333ea"];class k extends I{static observedAttributes=["room","user","author-id","color","ws-url","skin","readonly"];#X=null;#F=null;#V=null;#j=!1;#n=null;#Q=`peer-${Math.random().toString(36).slice(2,8)}`;#b=[];#Z=null;#k=null;#f="pen";#N="#f4f4f5";#$=4;#P=!1;#O="";#K=[];#E=null;#M=null;#y=0;#w=new Map;#R=new Map;#D=[];#_=0;#U=0;#J;#H;#L;#C;#S;#A;#x;#h;#d;#u;#T;#v;#c;#m;#l;constructor(){super();let b=this.attachShadow({mode:"open"});R(b),b.innerHTML=`
      <div class="shell">
        <div class="topbar" part="toolbar">
          <div class="group">
            <span class="peer-pill"><span class="peer-dot"></span><span class="peer-name">You</span></span>
            <button type="button" class="tool-btn is-active" data-tool="pen">Pen</button>
            <button type="button" class="tool-btn" data-tool="highlighter">Mark</button>
            <button type="button" class="tool-btn btn-shape" data-tool="arrow">Arrow</button>
            <button type="button" class="tool-btn btn-shape" data-tool="rect">Rect</button>
            <button type="button" class="tool-btn btn-shape" data-tool="text">Text</button>
            <button type="button" class="tool-btn" data-tool="laser">Laser</button>
            <button type="button" class="tool-btn" data-tool="eraser">Erase</button>
          </div>
          <div class="group">
            <div class="group swatches"></div>
            <input type="range" class="size-input" min="2" max="18" value="4" aria-label="Brush size" />
            <button type="button" class="tool-btn btn-undo" title="Undo your last stroke">Undo</button>
            <button type="button" class="tool-btn btn-redo" title="Redo">Redo</button>
            <button type="button" class="tool-btn btn-clear" title="Clear board">Clear</button>
          </div>
        </div>

        <div class="stage" part="stage">
          <canvas class="board-canvas"></canvas>
          <div class="cursor-layer"></div>
        </div>

        <div class="bottombar" part="timeline">
          <div class="replay-group">
            <button type="button" class="tool-btn btn-replay">Replay</button>
            <input type="range" class="replay-range" min="0" max="0" value="0" aria-label="Linear history scrubber" />
            <span class="log-meta">0 ops · live</span>
          </div>
          <div class="group btn-export">
            <button type="button" class="tool-btn btn-svg">SVG</button>
            <button type="button" class="tool-btn btn-json">JSON Log</button>
          </div>
        </div>
      </div>
    `;let f=(F)=>b.querySelector(F);this.#J=f(".stage"),this.#H=f(".board-canvas"),this.#L=f(".cursor-layer"),this.#C=f(".peer-pill"),this.#S=Array.from(b.querySelectorAll("[data-tool]")),this.#A=f(".swatches"),this.#x=f(".size-input"),this.#h=f(".btn-undo"),this.#d=f(".btn-redo"),this.#u=f(".btn-clear"),this.#T=f(".btn-replay"),this.#v=f(".replay-range"),this.#c=f(".log-meta"),this.#m=f(".btn-svg"),this.#l=f(".btn-json")}connectedCallback(){if(this.#X)return;this.#X=new AbortController;let{signal:b}=this.#X;if(this.getAttribute("author-id"))this.#Q=this.getAttribute("author-id");if(this.#bb(),this.#e(),this.#p(),typeof ResizeObserver<"u")this.#n=new ResizeObserver(()=>this.#Y()),this.#n.observe(this.#J);for(let f of this.#S)f.addEventListener("click",()=>{let F=f.dataset.tool;if(!F)return;this.#f=F,this.#S.forEach((X)=>X.classList.toggle("is-active",X===f))},{signal:b});this.#x.addEventListener("input",()=>{this.#$=Number(this.#x.value)||4},{signal:b}),this.#h.addEventListener("click",()=>this.undo(),{signal:b}),this.#d.addEventListener("click",()=>this.redo(),{signal:b}),this.#u.addEventListener("click",()=>this.clear(),{signal:b}),this.#v.addEventListener("input",()=>{this.#q();let f=Number(this.#v.value);this.#Z=f>=this.#b.length?null:f,this.#G(),this.#Y()},{signal:b}),this.#T.addEventListener("click",()=>this.#Zb(),{signal:b}),this.#m.addEventListener("click",()=>this.#$b(),{signal:b}),this.#l.addEventListener("click",()=>this.#Jb(),{signal:b}),this.#J.addEventListener("pointerdown",(f)=>this.#fb(f),{signal:b}),this.#J.addEventListener("pointermove",(f)=>this.#Fb(f),{signal:b}),this.#J.addEventListener("pointerup",(f)=>this.#o(f),{signal:b}),this.#J.addEventListener("pointercancel",(f)=>this.#o(f),{signal:b}),this.#G(),this.#Y()}disconnectedCallback(){if(this.#X?.abort(),this.#X=null,this.#n?.disconnect(),this.#n=null,this.#q(),this.#U)cancelAnimationFrame(this.#U),this.#U=0;if(this.#_)cancelAnimationFrame(this.#_),this.#_=0;this.#I()}attributeChangedCallback(b,f,F){if(f===F||!this.isConnected)return;if(b==="author-id"&&F)this.#Q=F;if(b==="user"||b==="color")this.#e();if(b==="skin")this.#bb(),this.#Y();if((b==="room"||b==="ws-url")&&this.#j)this.#p()}get room(){return this.getAttribute("room")||"default"}set room(b){this.setAttribute("room",b)}get user(){return this.getAttribute("user")||"Guest"}set user(b){this.setAttribute("user",b)}get authorColor(){return this.getAttribute("color")||"#38bdf8"}get skin(){return this.getAttribute("skin")||"classic-2013"}set skin(b){this.setAttribute("skin",b)}get authorId(){return this.#Q}setSyncAdapter(b){if(this.#I(),!b)return;this.#F=b,this.#j=!1,this.#V=b.subscribe((f)=>this.#i(f)),b.send({kind:"sync-request",room:this.room,authorId:this.#Q})}getLinearLog(){return[...this.#b]}loadLinearLog(b){let f=Array.isArray(b)?n([],b):w(b);this.#b=n(this.#b,f),this.#Z=null,this.#G(),this.#Y()}exportJson(){return O(this.#b)}exportSvg(){let b=this.skin==="classic-2013"?"#141b18":"#fcfcfc";return A(this.#b,b,this.#Z??this.#b.length)}undo(){let b=T(this.#b,this.#W());if(b)this.#z(b)}redo(){let b=B(this.#b,this.#W());if(b)this.#z(b)}clear(){let b={id:G(this.#Q),seq:V(this.#b),ts:Date.now(),...this.#W(),type:"clear"};this.#z(b)}#W(){return{authorId:this.#Q,authorName:this.user,authorColor:this.authorColor}}#p(){this.#I();let b=this.getAttribute("ws-url")?.trim(),f=b?new z(b):new H(this.room);this.#F=f,this.#j=!0,this.#V=f.subscribe((F)=>this.#i(F)),f.send({kind:"sync-request",room:this.room,authorId:this.#Q})}#I(){if(this.#V?.(),this.#V=null,this.#j)this.#F?.close();this.#F=null,this.#j=!1}#z(b){this.#b=n(this.#b,[b]),this.#Z=null,this.#F?.send({kind:"op",room:this.room,op:b}),this.#G(),this.#Y(),this.dispatchEvent(new CustomEvent("bb:op",{detail:{op:b,count:this.#b.length},bubbles:!0,composed:!0}))}#i(b){if(b.room!==this.room)return;if(b.kind==="op"){if(b.op.authorId===this.#Q)return;this.#w.delete(b.op.authorId),this.#b=n(this.#b,[b.op]),this.#G(),this.#Y();return}if(b.kind==="live"){if(b.authorId===this.#Q)return;if(b.stroke)if(b.stroke.tool==="laser")this.#D.push({points:b.stroke.points,color:b.stroke.color,createdAt:Date.now()}),this.#a();else this.#w.set(b.authorId,b.stroke);else this.#w.delete(b.authorId);this.#Y();return}if(b.kind==="cursor"){if(b.cursor.authorId===this.#Q)return;this.#R.set(b.cursor.authorId,b.cursor),this.#Yb();return}if(b.kind==="sync-request"&&b.authorId!==this.#Q&&this.#b.length>0){this.#F?.send({kind:"sync-snapshot",room:this.room,authorId:this.#Q,ops:this.#b});return}if(b.kind==="sync-snapshot"&&b.authorId!==this.#Q)this.#b=n(this.#b,b.ops),this.#G(),this.#Y()}#r(b){let f=this.#J.getBoundingClientRect(),F=Math.max(1,f.width),X=Math.max(1,f.height),Y=Math.round((b.clientX-f.left)/F*E*10)/10,Z=Math.round((b.clientY-f.top)/X*M*10)/10;return[Y,Z]}#fb(b){if(this.hasAttribute("readonly")||b.button!==0)return;if(b.target?.tagName==="INPUT")return;this.#q(),this.#Z=null;let[f,F]=this.#r(b);if(this.#f==="text"){this.#Qb(f,F,b);return}if(this.#J.setPointerCapture?.(b.pointerId),this.#P=!0,this.#O=G(this.#Q),this.#f==="arrow"||this.#f==="rect"||this.#f==="ellipse")this.#E={x:f,y:F},this.#M={x:f,y:F};else this.#K=[[f,F,Math.round((b.pressure||0.5)*100)/100]];this.#Y()}#Fb(b){let[f,F]=this.#r(b),X=Date.now();if(X-this.#y>=32)this.#y=X,this.#F?.send({kind:"cursor",room:this.room,cursor:{...this.#W(),x:f,y:F,tool:this.#f,updatedAt:X}});if(!this.#P)return;if(this.#E){this.#M={x:f,y:F},this.#Y();return}let Y=[f,F,Math.round((b.pressure||0.5)*100)/100];if(this.#K.push(Y),this.#f==="laser")this.#D.push({points:this.#K.slice(-14),color:"#ef4444",createdAt:X}),this.#a();if(this.#F&&(this.#K.length%2===0||this.#f==="laser")){let Z={id:this.#O,...this.#W(),tool:this.#f==="highlighter"?"highlighter":this.#f==="eraser"?"eraser":this.#f==="laser"?"laser":"pen",color:this.#f==="laser"?"#ef4444":this.#N,size:this.#f==="highlighter"?this.#$*3.2:this.#f==="eraser"?this.#$*3.5:this.#$,opacity:this.#f==="highlighter"?0.34:1,points:this.#f==="laser"?this.#K.slice(-14):this.#K};this.#F.send({kind:"live",room:this.room,authorId:this.#Q,stroke:Z})}this.#Y()}#o(b){if(!this.#P)return;if(this.#P=!1,this.#E&&this.#M){let{x:F,y:X}=this.#E,{x:Y,y:Z}=this.#M;if(this.#E=null,this.#M=null,Math.hypot(Y-F,Z-X)>=4)this.#z({id:this.#O,seq:V(this.#b),ts:Date.now(),...this.#W(),type:"shape",shape:this.#f,color:this.#N,size:this.#$,x1:F,y1:X,x2:Y,y2:Z});return}if(this.#F?.send({kind:"live",room:this.room,authorId:this.#Q,stroke:null}),this.#f==="laser"){this.#K=[];return}let f=q(this.#K);if(this.#K=[],f.length===0)return;this.#z({id:this.#O,seq:V(this.#b),ts:Date.now(),...this.#W(),type:"stroke",tool:this.#f==="highlighter"?"highlighter":this.#f==="eraser"?"eraser":"pen",color:this.#N,size:this.#f==="highlighter"?this.#$*3.2:this.#f==="eraser"?this.#$*3.5:this.#$,opacity:this.#f==="highlighter"?0.34:1,points:f})}#Qb(b,f,F){let X=this.#J.getBoundingClientRect(),Y=document.createElement("input");Y.type="text",Y.className="text-input-float",Y.placeholder="Type chalk note…",Y.style.left=`${Math.max(8,Math.min(X.width-140,F.clientX-X.left))}px`,Y.style.top=`${Math.max(8,Math.min(X.height-40,F.clientY-X.top-14))}px`,this.#J.appendChild(Y),Y.focus();let Z=!1,Q=()=>{if(Z)return;Z=!0;let $=Y.value.trim();if(Y.remove(),!$)return;this.#z({id:G(this.#Q),seq:V(this.#b),ts:Date.now(),...this.#W(),type:"text",x:b,y:f,text:$,color:this.#N,fontSize:Math.max(18,this.#$*5)})};Y.addEventListener("keydown",($)=>{if($.key==="Enter")Q();if($.key==="Escape")Z=!0,Y.remove()}),Y.addEventListener("blur",Q)}#Y(){if(this.#U)return;if(typeof requestAnimationFrame>"u"){this.#g();return}this.#U=requestAnimationFrame(()=>{this.#U=0,this.#g()})}#a(){if(this.#_||typeof requestAnimationFrame>"u")return;let b=()=>{let f=Date.now();if(this.#D=this.#D.filter((F)=>f-F.createdAt<1100),this.#g(),this.#D.length>0)this.#_=requestAnimationFrame(b);else this.#_=0};this.#_=requestAnimationFrame(b)}#g(){let b=this.#J.getBoundingClientRect(),f=Math.max(1,b.width||600),F=Math.max(1,b.height||360),X=typeof window<"u"?Math.min(window.devicePixelRatio||1,2):1,Y=Math.round(f*X),Z=Math.round(F*X);if(this.#H.width!==Y||this.#H.height!==Z)this.#H.width=Y,this.#H.height=Z;let Q=this.#H.getContext("2d");if(!Q)return;let $=f/E,J=F/M,j=this.skin==="classic-2013"?"#141b18":getComputedStyle(this.#J).backgroundColor||"#fcfcfc";Q.save(),Q.scale(X,X),Q.clearRect(0,0,f,F),Q.scale($,J);let N=D(this.#b,this.#Z??this.#b.length);for(let K of N)this.#Xb(Q,K,j);if(this.#Z===null)for(let K of this.#w.values())this.#B(Q,K.points,K.tool==="eraser"?j:K.color,K.size,K.opacity);if(this.#P){if(this.#E&&this.#M)this.#s(Q,this.#f,this.#N,this.#$,this.#E.x,this.#E.y,this.#M.x,this.#M.y);else if(this.#K.length>0&&this.#f!=="laser"){let K=this.#f==="highlighter"?this.#$*3.2:this.#f==="eraser"?this.#$*3.5:this.#$;this.#B(Q,this.#K,this.#f==="eraser"?j:this.#N,K,this.#f==="highlighter"?0.34:1)}}let _=Date.now();for(let K of this.#D){let P=(_-K.createdAt)/1100;if(P>=1)continue;this.#B(Q,K.points,K.color,5,Math.max(0,1-P))}Q.restore()}#Xb(b,f,F){if(f.type==="stroke")this.#B(b,f.points,f.tool==="eraser"?F:f.color,f.size,f.opacity);else if(f.type==="shape")this.#s(b,f.shape,f.color,f.size,f.x1,f.y1,f.x2,f.y2);else if(f.type==="text")b.save(),b.fillStyle=f.color,b.font=`600 ${f.fontSize}px Outfit, system-ui, sans-serif`,b.fillText(f.text,f.x,f.y),b.restore()}#B(b,f,F,X,Y){if(f.length===0)return;if(b.save(),b.globalAlpha=Y,b.strokeStyle=F,b.fillStyle=F,b.lineWidth=X,b.lineCap="round",b.lineJoin="round",f.length===1){let Q=f[0];b.beginPath(),b.arc(Q[0],Q[1],X/2,0,Math.PI*2),b.fill(),b.restore();return}b.beginPath(),b.moveTo(f[0][0],f[0][1]);for(let Q=1;Q<f.length-1;Q++){let $=f[Q],J=f[Q+1];b.quadraticCurveTo($[0],$[1],($[0]+J[0])/2,($[1]+J[1])/2)}let Z=f[f.length-1];b.lineTo(Z[0],Z[1]),b.stroke(),b.restore()}#s(b,f,F,X,Y,Z,Q,$){if(b.save(),b.strokeStyle=F,b.lineWidth=X,b.lineCap="round",b.lineJoin="round",b.beginPath(),f==="rect")b.strokeRect(Math.min(Y,Q),Math.min(Z,$),Math.abs(Q-Y),Math.abs($-Z));else if(f==="ellipse")b.ellipse((Y+Q)/2,(Z+$)/2,Math.max(1,Math.abs(Q-Y)/2),Math.max(1,Math.abs($-Z)/2),0,0,Math.PI*2),b.stroke();else{let J=Math.atan2($-Z,Q-Y),j=Math.max(12,X*3.5);b.moveTo(Y,Z),b.lineTo(Q,$),b.moveTo(Q-j*Math.cos(J-Math.PI/6),$-j*Math.sin(J-Math.PI/6)),b.lineTo(Q,$),b.lineTo(Q-j*Math.cos(J+Math.PI/6),$-j*Math.sin(J+Math.PI/6)),b.stroke()}b.restore()}#Yb(){let b=Date.now();this.#L.replaceChildren();for(let[f,F]of this.#R.entries()){if(b-F.updatedAt>6000){this.#R.delete(f);continue}let X=document.createElement("div");X.className="remote-cursor",X.style.left=`${F.x/E*100}%`,X.style.top=`${F.y/M*100}%`;let Y=document.createElement("span");Y.className="remote-cursor-dot",Y.style.background=F.authorColor;let Z=document.createElement("span");Z.className="remote-cursor-tag",Z.style.background=F.authorColor,Z.textContent=F.authorName,X.append(Y,Z),this.#L.appendChild(X)}}#G(){let b=this.#b.length,f=this.#Z??b;this.#v.max=String(b),this.#v.value=String(f),this.#c.textContent=this.#Z===null?`${b} ops · live`:`replay ${f} / ${b}`}#Zb(){if(this.#k!==null){this.#q();return}if(this.#b.length===0)return;this.#Z=0,this.#T.textContent="Stop",this.#G(),this.#Y(),this.#k=setInterval(()=>{let b=(this.#Z??0)+1;if(b>=this.#b.length){this.#Z=null,this.#q(),this.#G(),this.#Y();return}this.#Z=b,this.#G(),this.#Y()},280)}#q(){if(this.#k!==null)clearInterval(this.#k),this.#k=null;this.#T.textContent="Replay"}#$b(){let b=new Blob([this.exportSvg()],{type:"image/svg+xml"});this.#t(b,`blackboard-${this.room}.svg`)}#Jb(){let b=new Blob([this.exportJson()],{type:"application/json"});this.#t(b,`blackboard-${this.room}-linear-log.json`)}#t(b,f){let F=URL.createObjectURL(b),X=document.createElement("a");X.href=F,X.download=f,X.click(),setTimeout(()=>URL.revokeObjectURL(F),1000)}#e(){let b=this.#C.querySelector(".peer-dot"),f=this.#C.querySelector(".peer-name");if(b)b.style.background=this.authorColor;if(f)f.textContent=this.user}#bb(){let b=this.skin==="classic-2013"?g:y;if(!b.includes(this.#N))this.#N=b[0];this.#A.replaceChildren();for(let f of b){let F=document.createElement("button");F.type="button",F.className="swatch",F.style.background=f,F.setAttribute("aria-label",`Color ${f}`),F.classList.toggle("is-active",f===this.#N),F.addEventListener("click",()=>{this.#N=f,this.#A.querySelectorAll(".swatch").forEach((X)=>X.classList.remove("is-active")),F.classList.add("is-active")}),this.#A.appendChild(F)}}}function h(b="black-board"){if(typeof customElements<"u"&&!customElements.get(b))customElements.define(b,k);return k}h();export{h as registerBlackBoard,k as BlackBoardElement};

//# debugId=8759E35E94F212AE64756E2164756E21
