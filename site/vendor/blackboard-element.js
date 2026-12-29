var G=1000,W=600,q=0;function E(b){q+=1;let f=Math.random().toString(36).slice(2,7);return`${b}-${Date.now().toString(36)}-${q.toString(36)}-${f}`}function V(b){let f=0;for(let Q of b)if(Q.seq>f)f=Q.seq;return f+1}function n(b,f){let Q=new Map;for(let Y of b)Q.set(Y.id,Y);for(let Y of f)Q.set(Y.id,Y);return Array.from(Q.values()).sort((Y,$)=>{if(Y.seq!==$.seq)return Y.seq-$.seq;if(Y.ts!==$.ts)return Y.ts-$.ts;if(Y.authorId!==$.authorId)return Y.authorId.localeCompare($.authorId);return Y.id.localeCompare($.id)})}function z(b,f=1.6){if(b.length<=2)return[...b];let Q=f*f,Y=[b[0]];for(let $=1;$<b.length-1;$++){let Z=Y[Y.length-1],X=b[$],J=X[0]-Z[0],K=X[1]-Z[1];if(J*J+K*K>=Q)Y.push(X)}return Y.push(b[b.length-1]),Y}function _(b,f=b.length){let Q=Math.max(0,Math.min(b.length,Math.floor(f))),Y=new Set,$=-1;for(let X=0;X<Q;X++){let J=b[X];if(J.type==="clear")$=X,Y.clear();else if(J.type==="undo")Y.add(J.targetOpId);else if(J.type==="redo")Y.delete(J.targetOpId)}let Z=[];for(let X=$+1;X<Q;X++){let J=b[X];if(J.type==="stroke"||J.type==="shape"||J.type==="text"){if(!Y.has(J.id))Z.push(J)}}return Z}function T(b,f){let Q=new Set,Y=-1;for(let $=0;$<b.length;$++){let Z=b[$];if(Z.type==="clear")Y=$,Q.clear();else if(Z.type==="undo")Q.add(Z.targetOpId);else if(Z.type==="redo")Q.delete(Z.targetOpId)}for(let $=b.length-1;$>Y;$--){let Z=b[$];if(Z.authorId===f&&(Z.type==="stroke"||Z.type==="shape"||Z.type==="text")&&!Q.has(Z.id))return Z.id}return null}function C(b,f){let Q=[];for(let Y of b)if(Y.type==="clear")Q.length=0;else if(Y.authorId===f&&Y.type==="undo")Q.push(Y.targetOpId);else if(Y.authorId===f&&Y.type==="redo"){let $=Q.lastIndexOf(Y.targetOpId);if($!==-1)Q.splice($,1)}else if(Y.authorId===f&&(Y.type==="stroke"||Y.type==="shape"||Y.type==="text"))Q.length=0;return Q.length>0?Q[Q.length-1]??null:null}function w(b){return JSON.stringify({format:"goker-blackboard-linear-log",version:4,logicalSize:[1000,600],ops:b})}function O(b){let f=b;if(typeof b==="string")try{f=JSON.parse(b)}catch{return[]}let Q=Array.isArray(f)?f:f&&typeof f==="object"&&Array.isArray(f.ops)?f.ops:[],Y=[];for(let $ of Q){if(!$||typeof $!=="object")continue;let Z=$;if(typeof Z.id!=="string"||typeof Z.seq!=="number"||typeof Z.authorId!=="string")continue;if(Z.type==="stroke"||Z.type==="shape"||Z.type==="text"||Z.type==="undo"||Z.type==="redo"||Z.type==="clear")Y.push($)}return n([],Y)}function v(b,f="#141917",Q=b.length){let Y=_(b,Q),$=(X)=>X.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Z=[`<rect width="1000" height="600" fill="${$(f)}"/>`];for(let X of Y)if(X.type==="stroke"&&X.points.length>0){let J=X.tool==="eraser"?f:X.color,K=L(X.points);Z.push(`<path d="${K}" fill="none" stroke="${$(J)}" stroke-width="${X.size}" stroke-linecap="round" stroke-linejoin="round" opacity="${X.opacity}"/>`)}else if(X.type==="shape"){if(X.shape==="rect"){let J=Math.min(X.x1,X.x2),K=Math.min(X.y1,X.y2),j=Math.abs(X.x2-X.x1),N=Math.abs(X.y2-X.y1);Z.push(`<rect x="${J.toFixed(1)}" y="${K.toFixed(1)}" width="${j.toFixed(1)}" height="${N.toFixed(1)}" rx="4" fill="none" stroke="${$(X.color)}" stroke-width="${X.size}"/>`)}else if(X.shape==="ellipse"){let J=(X.x1+X.x2)/2,K=(X.y1+X.y2)/2,j=Math.abs(X.x2-X.x1)/2,N=Math.abs(X.y2-X.y1)/2;Z.push(`<ellipse cx="${J.toFixed(1)}" cy="${K.toFixed(1)}" rx="${j.toFixed(1)}" ry="${N.toFixed(1)}" fill="none" stroke="${$(X.color)}" stroke-width="${X.size}"/>`)}else if(X.shape==="arrow"){let J=Math.atan2(X.y2-X.y1,X.x2-X.x1),K=Math.max(10,X.size*3.5),j=X.x2-K*Math.cos(J-Math.PI/6),N=X.y2-K*Math.sin(J-Math.PI/6),F=X.x2-K*Math.cos(J+Math.PI/6),M=X.y2-K*Math.sin(J+Math.PI/6);Z.push(`<path d="M${X.x1.toFixed(1)} ${X.y1.toFixed(1)} L${X.x2.toFixed(1)} ${X.y2.toFixed(1)} M${j.toFixed(1)} ${N.toFixed(1)} L${X.x2.toFixed(1)} ${X.y2.toFixed(1)} L${F.toFixed(1)} ${M.toFixed(1)}" fill="none" stroke="${$(X.color)}" stroke-width="${X.size}" stroke-linecap="round" stroke-linejoin="round"/>`)}}else if(X.type==="text"){let J=X.fontFamily?`${X.fontFamily}, system-ui, sans-serif`:"Outfit, system-ui, sans-serif";Z.push(`<text x="${X.x.toFixed(1)}" y="${X.y.toFixed(1)}" fill="${$(X.color)}" font-family="${$(J)}" font-size="${X.fontSize}" font-weight="500">${$(X.text)}</text>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600">${Z.join("")}</svg>`}function L(b){if(b.length===1){let $=b[0];return`M${$[0].toFixed(1)} ${$[1].toFixed(1)} l0.1 0`}let f=b[0],Q=`M${f[0].toFixed(1)} ${f[1].toFixed(1)}`;for(let $=1;$<b.length-1;$++){let Z=b[$],X=b[$+1],J=((Z[0]+X[0])/2).toFixed(1),K=((Z[1]+X[1])/2).toFixed(1);Q+=` Q${Z[0].toFixed(1)} ${Z[1].toFixed(1)} ${J} ${K}`}let Y=b[b.length-1];return Q+=` L${Y[0].toFixed(1)} ${Y[1].toFixed(1)}`,Q}function A(b,f){let Q=T(b,f.authorId);if(!Q)return null;return{id:E(f.authorId),seq:V(b),ts:Date.now(),authorId:f.authorId,authorName:f.authorName,authorColor:f.authorColor,type:"undo",targetOpId:Q}}function B(b,f){let Q=C(b,f.authorId);if(!Q)return null;return{id:E(f.authorId),seq:V(b),ts:Date.now(),authorId:f.authorId,authorName:f.authorName,authorColor:f.authorColor,type:"redo",targetOpId:Q}}var H=`:host {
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

.size-wrap {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.size-input {
  width: 66px;
  accent-color: var(--bb-accent);
  cursor: pointer;
}

.size-label {
  font-family: var(--bb-mono);
  font-size: 10.5px;
  color: var(--bb-muted);
  min-width: 34px;
  text-align: right;
}

.font-select {
  block-size: 28px;
  padding-inline: 10px;
  border-radius: 9999px;
  border: 1px solid var(--bb-border);
  background: var(--bb-surface);
  color: var(--bb-fg);
  font-family: var(--bb-font);
  font-size: 11.5px;
  font-weight: 500;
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
  min-width: 150px;
  padding: 4px 10px;
  border: 1.5px dashed rgba(255, 255, 255, 0.55);
  border-radius: 8px;
  background: rgba(17, 17, 19, 0.72);
  color: #ffffff;
  font-family: var(--bb-font);
  font-size: 24px;
  line-height: 1.2;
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
:host([skin='minimal']) .font-select,
:host([skin='minimal']) .size-wrap {
  display: none;
}

:host([skin='minimal']) .topbar,
:host([skin='minimal']) .bottombar {
  padding: 7px 10px;
}
`;var U=null;function R(b){try{if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype&&"adoptedStyleSheets"in b){if(!U)U=new CSSStyleSheet,U.replaceSync(H);b.adoptedStyleSheets=[U];return}}catch{}let f=document.createElement("style");f.textContent=H,b.appendChild(f)}class D{#Y=null;#Q=new Set;constructor(b){if(typeof BroadcastChannel<"u")this.#Y=new BroadcastChannel(`goker-blackboard:${b}`),this.#Y.onmessage=(f)=>{if(!f.data||typeof f.data!=="object")return;for(let Q of this.#Q)Q(f.data)}}send(b){try{this.#Y?.postMessage(b)}catch{}}subscribe(b){return this.#Q.add(b),()=>{this.#Q.delete(b)}}close(){this.#Q.clear(),this.#Y?.close(),this.#Y=null}}class P{#Y;#Q=null;#n=new Set;#V=[];#G=!1;#X=null;constructor(b){this.#Y=b,this.#b()}#b(){if(this.#G||typeof WebSocket>"u")return;try{let b=new WebSocket(this.#Y);this.#Q=b,b.onopen=()=>{while(this.#V.length>0&&b.readyState===WebSocket.OPEN)b.send(this.#V.shift())},b.onmessage=(f)=>{try{let Q=JSON.parse(String(f.data));if(!Q||typeof Q!=="object")return;for(let Y of this.#n)Y(Q)}catch{}},b.onclose=()=>{if(this.#Q===b)this.#Q=null;if(!this.#G)this.#X=setTimeout(()=>this.#b(),1500)}}catch{if(!this.#G)this.#X=setTimeout(()=>this.#b(),2000)}}send(b){let f=JSON.stringify(b);if(this.#Q&&this.#Q.readyState===WebSocket.OPEN)this.#Q.send(f);else if(b.kind==="op"||b.kind==="sync-request"){if(this.#V.length<200)this.#V.push(f)}}subscribe(b){return this.#n.add(b),()=>{this.#n.delete(b)}}close(){if(this.#G=!0,this.#X!==null)clearTimeout(this.#X),this.#X=null;this.#n.clear(),this.#Q?.close(),this.#Q=null}}class S{#Y=new Set;createPeer(){let b=new Set,f=(Q)=>{for(let Y of b)Y(Q)};return this.#Y.add(f),{send:(Q)=>{for(let Y of this.#Y)if(Y!==f)Y(Q)},subscribe:(Q)=>{return b.add(Q),()=>{b.delete(Q)}},close:()=>{b.clear(),this.#Y.delete(f)}}}}var g=typeof HTMLElement<"u"?HTMLElement:class{},x=["#f4f4f5","#f97316","#38bdf8","#22c55e","#facc15","#ec4899"],h=["#111113","#ef4444","#2563eb","#16a34a","#d97706","#9333ea"];class k extends g{static observedAttributes=["room","user","author-id","color","ws-url","skin","readonly"];#Y=null;#Q=null;#n=null;#V=!1;#G=null;#X=`peer-${Math.random().toString(36).slice(2,8)}`;#b=[];#J=null;#z=null;#f="pen";#F="#f4f4f5";#$=4;#R="Caveat";#w=32;#K=null;#O=!1;#T="";#N=[];#W=null;#U=null;#c=0;#C=new Map;#h=new Map;#D=[];#H=0;#P=0;#j;#k;#I;#y;#d;#L;#S;#E;#v;#p;#r;#i;#g;#A;#o;#a;#s;constructor(){super();let b=this.attachShadow({mode:"open"});R(b),b.innerHTML=`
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
            <select class="font-select" aria-label="Text font" title="Font family">
              <option value="Caveat">Chalk (Caveat)</option>
              <option value="Outfit">Sans (Outfit)</option>
              <option value="Paper Mono">Mono</option>
              <option value="Georgia">Serif</option>
            </select>
            <label class="size-wrap" title="Brush or text size">
              <input type="range" class="size-input" min="2" max="18" value="4" aria-label="Brush or text size" />
              <span class="size-label">4px</span>
            </label>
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
    `;let f=(Q)=>b.querySelector(Q);this.#j=f(".stage"),this.#k=f(".board-canvas"),this.#I=f(".cursor-layer"),this.#y=f(".peer-pill"),this.#d=Array.from(b.querySelectorAll("[data-tool]")),this.#L=f(".swatches"),this.#S=f(".font-select"),this.#E=f(".size-input"),this.#v=f(".size-label"),this.#p=f(".btn-undo"),this.#r=f(".btn-redo"),this.#i=f(".btn-clear"),this.#g=f(".btn-replay"),this.#A=f(".replay-range"),this.#o=f(".log-meta"),this.#a=f(".btn-svg"),this.#s=f(".btn-json")}connectedCallback(){if(this.#Y)return;this.#Y=new AbortController;let{signal:b}=this.#Y;if(this.getAttribute("author-id"))this.#X=this.getAttribute("author-id");if(this.#Jb(),this.#$b(),this.#t(),typeof ResizeObserver<"u")this.#G=new ResizeObserver(()=>this.#Z()),this.#G.observe(this.#j);for(let f of this.#d)f.addEventListener("click",()=>{let Q=f.dataset.tool;if(!Q)return;this.#f=Q,this.#d.forEach((Y)=>Y.classList.toggle("is-active",Y===f)),this.#Qb()},{signal:b});this.#S.addEventListener("change",()=>{if(this.#R=this.#S.value||"Caveat",this.#K)this.#K.style.fontFamily=this.#m(this.#R),this.#K.focus()},{signal:b}),this.#E.addEventListener("input",()=>{let f=Number(this.#E.value)||4;if(this.#f==="text"){if(this.#w=f,this.#v.textContent=`${f}px`,this.#K){let Q=this.#j.getBoundingClientRect(),Y=Math.max(0.4,(Q.width||600)/G);this.#K.style.fontSize=`${Math.round(f*Y)}px`}}else this.#$=f,this.#v.textContent=`${f}px`},{signal:b}),this.#Qb(),this.#p.addEventListener("click",()=>this.undo(),{signal:b}),this.#r.addEventListener("click",()=>this.redo(),{signal:b}),this.#i.addEventListener("click",()=>this.clear(),{signal:b}),this.#A.addEventListener("input",()=>{this.#B();let f=Number(this.#A.value);this.#J=f>=this.#b.length?null:f,this.#M(),this.#Z()},{signal:b}),this.#g.addEventListener("click",()=>this.#nb(),{signal:b}),this.#a.addEventListener("click",()=>this.#Gb(),{signal:b}),this.#s.addEventListener("click",()=>this.#Eb(),{signal:b}),this.#j.addEventListener("pointerdown",(f)=>this.#Kb(f),{signal:b}),this.#j.addEventListener("pointermove",(f)=>this.#jb(f),{signal:b}),this.#j.addEventListener("pointerup",(f)=>this.#fb(f),{signal:b}),this.#j.addEventListener("pointercancel",(f)=>this.#fb(f),{signal:b}),this.#M(),this.#Z()}disconnectedCallback(){if(this.#Y?.abort(),this.#Y=null,this.#G?.disconnect(),this.#G=null,this.#B(),this.#P)cancelAnimationFrame(this.#P),this.#P=0;if(this.#H)cancelAnimationFrame(this.#H),this.#H=0;this.#u()}attributeChangedCallback(b,f,Q){if(f===Q||!this.isConnected)return;if(b==="author-id"&&Q)this.#X=Q;if(b==="user"||b==="color")this.#$b();if(b==="skin")this.#Jb(),this.#Z();if((b==="room"||b==="ws-url")&&this.#V)this.#t()}get room(){return this.getAttribute("room")||"default"}set room(b){this.setAttribute("room",b)}get user(){return this.getAttribute("user")||"Guest"}set user(b){this.setAttribute("user",b)}get authorColor(){return this.getAttribute("color")||"#38bdf8"}get skin(){return this.getAttribute("skin")||"classic-2013"}set skin(b){this.setAttribute("skin",b)}get authorId(){return this.#X}setSyncAdapter(b){if(this.#u(),!b)return;this.#Q=b,this.#V=!1,this.#n=b.subscribe((f)=>this.#e(f)),b.send({kind:"sync-request",room:this.room,authorId:this.#X})}getLinearLog(){return[...this.#b]}loadLinearLog(b){let f=Array.isArray(b)?n([],b):O(b);this.#b=n(this.#b,f),this.#J=null,this.#M(),this.#Z()}exportJson(){return w(this.#b)}exportSvg(){let b=this.skin==="classic-2013"?"#141b18":"#fcfcfc";return v(this.#b,b,this.#J??this.#b.length)}undo(){let b=A(this.#b,this.#_());if(b)this.#q(b)}redo(){let b=B(this.#b,this.#_());if(b)this.#q(b)}clear(){let b={id:E(this.#X),seq:V(this.#b),ts:Date.now(),...this.#_(),type:"clear"};this.#q(b)}#_(){return{authorId:this.#X,authorName:this.user,authorColor:this.authorColor}}#t(){this.#u();let b=this.getAttribute("ws-url")?.trim(),f=b?new P(b):new D(this.room);this.#Q=f,this.#V=!0,this.#n=f.subscribe((Q)=>this.#e(Q)),f.send({kind:"sync-request",room:this.room,authorId:this.#X})}#u(){if(this.#n?.(),this.#n=null,this.#V)this.#Q?.close();this.#Q=null,this.#V=!1}#q(b){this.#b=n(this.#b,[b]),this.#J=null,this.#Q?.send({kind:"op",room:this.room,op:b}),this.#M(),this.#Z(),this.dispatchEvent(new CustomEvent("bb:op",{detail:{op:b,count:this.#b.length},bubbles:!0,composed:!0}))}#e(b){if(b.room!==this.room)return;if(b.kind==="op"){if(b.op.authorId===this.#X)return;this.#C.delete(b.op.authorId),this.#b=n(this.#b,[b.op]),this.#M(),this.#Z();return}if(b.kind==="live"){if(b.authorId===this.#X)return;if(b.stroke)if(b.stroke.tool==="laser")this.#D.push({points:b.stroke.points,color:b.stroke.color,createdAt:Date.now()}),this.#Xb();else this.#C.set(b.authorId,b.stroke);else this.#C.delete(b.authorId);this.#Z();return}if(b.kind==="cursor"){if(b.cursor.authorId===this.#X)return;this.#h.set(b.cursor.authorId,b.cursor),this.#Vb();return}if(b.kind==="sync-request"&&b.authorId!==this.#X&&this.#b.length>0){this.#Q?.send({kind:"sync-snapshot",room:this.room,authorId:this.#X,ops:this.#b});return}if(b.kind==="sync-snapshot"&&b.authorId!==this.#X)this.#b=n(this.#b,b.ops),this.#M(),this.#Z()}#bb(b){let f=this.#j.getBoundingClientRect(),Q=Math.max(1,f.width),Y=Math.max(1,f.height),$=Math.round((b.clientX-f.left)/Q*G*10)/10,Z=Math.round((b.clientY-f.top)/Y*W*10)/10;return[$,Z]}#Kb(b){if(this.hasAttribute("readonly")||b.button!==0)return;if(b.target?.tagName==="INPUT")return;this.#B(),this.#J=null;let[f,Q]=this.#bb(b);if(this.#f==="text"){b.preventDefault(),b.stopPropagation(),this.#Fb(f,Q,b);return}if(this.#j.setPointerCapture?.(b.pointerId),this.#O=!0,this.#T=E(this.#X),this.#f==="arrow"||this.#f==="rect"||this.#f==="ellipse")this.#W={x:f,y:Q},this.#U={x:f,y:Q};else this.#N=[[f,Q,Math.round((b.pressure||0.5)*100)/100]];this.#Z()}#jb(b){let[f,Q]=this.#bb(b),Y=Date.now();if(Y-this.#c>=32)this.#c=Y,this.#Q?.send({kind:"cursor",room:this.room,cursor:{...this.#_(),x:f,y:Q,tool:this.#f,updatedAt:Y}});if(!this.#O)return;if(this.#W){this.#U={x:f,y:Q},this.#Z();return}let $=[f,Q,Math.round((b.pressure||0.5)*100)/100];if(this.#N.push($),this.#f==="laser")this.#D.push({points:this.#N.slice(-14),color:"#ef4444",createdAt:Y}),this.#Xb();if(this.#Q&&(this.#N.length%2===0||this.#f==="laser")){let Z={id:this.#T,...this.#_(),tool:this.#f==="highlighter"?"highlighter":this.#f==="eraser"?"eraser":this.#f==="laser"?"laser":"pen",color:this.#f==="laser"?"#ef4444":this.#F,size:this.#f==="highlighter"?this.#$*3.2:this.#f==="eraser"?this.#$*3.5:this.#$,opacity:this.#f==="highlighter"?0.34:1,points:this.#f==="laser"?this.#N.slice(-14):this.#N};this.#Q.send({kind:"live",room:this.room,authorId:this.#X,stroke:Z})}this.#Z()}#fb(b){if(!this.#O)return;if(this.#O=!1,this.#W&&this.#U){let{x:Q,y:Y}=this.#W,{x:$,y:Z}=this.#U;if(this.#W=null,this.#U=null,Math.hypot($-Q,Z-Y)>=4)this.#q({id:this.#T,seq:V(this.#b),ts:Date.now(),...this.#_(),type:"shape",shape:this.#f,color:this.#F,size:this.#$,x1:Q,y1:Y,x2:$,y2:Z});return}if(this.#Q?.send({kind:"live",room:this.room,authorId:this.#X,stroke:null}),this.#f==="laser"){this.#N=[];return}let f=z(this.#N);if(this.#N=[],f.length===0)return;this.#q({id:this.#T,seq:V(this.#b),ts:Date.now(),...this.#_(),type:"stroke",tool:this.#f==="highlighter"?"highlighter":this.#f==="eraser"?"eraser":"pen",color:this.#F,size:this.#f==="highlighter"?this.#$*3.2:this.#f==="eraser"?this.#$*3.5:this.#$,opacity:this.#f==="highlighter"?0.34:1,points:f})}#m(b){if(b==="Caveat")return"'Caveat', 'Shadows Into Light', cursive";if(b==="Paper Mono")return"'Paper Mono', ui-monospace, monospace";if(b==="Georgia")return"Georgia, 'Times New Roman', serif";return"'Outfit', system-ui, sans-serif"}#Qb(){let b=this.#f==="text";if(this.#S.hidden=!b,this.#j.style.cursor=b?"text":"crosshair",b)this.#E.min="16",this.#E.max="72",this.#E.value=String(this.#w),this.#v.textContent=`${this.#w}px`;else this.#E.min="2",this.#E.max="18",this.#E.value=String(this.#$),this.#v.textContent=`${this.#$}px`}#Fb(b,f,Q){if(this.#K)this.#K.blur();let Y=this.#j.getBoundingClientRect(),$=Math.max(0.4,(Y.width||600)/G),Z=document.createElement("input");Z.type="text",Z.className="text-input-float",Z.placeholder="Type & press Enter…",Z.style.left=`${Math.max(8,Math.min(Math.max(8,Y.width-170),Q.clientX-Y.left))}px`,Z.style.top=`${Math.max(8,Math.min(Math.max(8,Y.height-46),Q.clientY-Y.top-16))}px`,Z.style.fontFamily=this.#m(this.#R),Z.style.fontSize=`${Math.round(this.#w*$)}px`,Z.style.color=this.#F,Z.addEventListener("pointerdown",(j)=>j.stopPropagation()),this.#j.appendChild(Z),this.#K=Z;let X=Date.now(),J=!1,K=(j=!1)=>{if(J)return;if(J=!0,this.#K===Z)this.#K=null;let N=j?"":Z.value.trim();if(Z.remove(),!N)return;this.#q({id:E(this.#X),seq:V(this.#b),ts:Date.now(),...this.#_(),type:"text",x:b,y:f,text:N,color:this.#F,fontSize:this.#w,fontFamily:this.#R})};if(Z.addEventListener("keydown",(j)=>{if(j.stopPropagation(),j.key==="Enter")j.preventDefault(),K(!1);else if(j.key==="Escape")j.preventDefault(),K(!0)}),Z.addEventListener("blur",()=>{if(Date.now()-X<140){Z.focus();return}K(!1)}),Z.focus(),typeof requestAnimationFrame<"u")requestAnimationFrame(()=>{if(!J)Z.focus()})}#Z(){if(this.#P)return;if(typeof requestAnimationFrame>"u"){this.#l();return}this.#P=requestAnimationFrame(()=>{this.#P=0,this.#l()})}#Xb(){if(this.#H||typeof requestAnimationFrame>"u")return;let b=()=>{let f=Date.now();if(this.#D=this.#D.filter((Q)=>f-Q.createdAt<1100),this.#l(),this.#D.length>0)this.#H=requestAnimationFrame(b);else this.#H=0};this.#H=requestAnimationFrame(b)}#l(){let b=this.#j.getBoundingClientRect(),f=Math.max(1,b.width||600),Q=Math.max(1,b.height||360),Y=typeof window<"u"?Math.min(window.devicePixelRatio||1,2):1,$=Math.round(f*Y),Z=Math.round(Q*Y);if(this.#k.width!==$||this.#k.height!==Z)this.#k.width=$,this.#k.height=Z;let X=this.#k.getContext("2d");if(!X)return;let J=f/G,K=Q/W;X.save(),X.scale(Y,Y),X.clearRect(0,0,f,Q),X.scale(J,K);let j=_(this.#b,this.#J??this.#b.length);for(let F of j)this.#Nb(X,F);if(this.#J===null)for(let F of this.#C.values())this.#x(X,F.points,F.color,F.size,F.opacity,F.tool==="eraser");if(this.#O){if(this.#W&&this.#U)this.#Yb(X,this.#f,this.#F,this.#$,this.#W.x,this.#W.y,this.#U.x,this.#U.y);else if(this.#N.length>0&&this.#f!=="laser"){let F=this.#f==="highlighter"?this.#$*3.2:this.#f==="eraser"?this.#$*3.5:this.#$;this.#x(X,this.#N,this.#F,F,this.#f==="highlighter"?0.34:1,this.#f==="eraser")}}let N=Date.now();for(let F of this.#D){let M=(N-F.createdAt)/1100;if(M>=1)continue;this.#x(X,F.points,F.color,5,Math.max(0,1-M),!1)}X.restore()}#Nb(b,f){if(f.type==="stroke")this.#x(b,f.points,f.color,f.size,f.opacity,f.tool==="eraser");else if(f.type==="shape")this.#Yb(b,f.shape,f.color,f.size,f.x1,f.y1,f.x2,f.y2);else if(f.type==="text"){b.save(),b.fillStyle=f.color;let Q=this.#m(f.fontFamily||"Outfit");b.font=`600 ${f.fontSize}px ${Q}`,b.fillText(f.text,f.x,f.y),b.restore()}}#x(b,f,Q,Y,$,Z=!1){if(f.length===0)return;if(b.save(),Z)b.globalCompositeOperation="destination-out",b.globalAlpha=1,b.strokeStyle="#000000",b.fillStyle="#000000";else b.globalAlpha=$,b.strokeStyle=Q,b.fillStyle=Q;if(b.lineWidth=Y,b.lineCap="round",b.lineJoin="round",f.length===1){let J=f[0];b.beginPath(),b.arc(J[0],J[1],Y/2,0,Math.PI*2),b.fill(),b.restore();return}b.beginPath(),b.moveTo(f[0][0],f[0][1]);for(let J=1;J<f.length-1;J++){let K=f[J],j=f[J+1];b.quadraticCurveTo(K[0],K[1],(K[0]+j[0])/2,(K[1]+j[1])/2)}let X=f[f.length-1];b.lineTo(X[0],X[1]),b.stroke(),b.restore()}#Yb(b,f,Q,Y,$,Z,X,J){if(b.save(),b.strokeStyle=Q,b.lineWidth=Y,b.lineCap="round",b.lineJoin="round",b.beginPath(),f==="rect")b.strokeRect(Math.min($,X),Math.min(Z,J),Math.abs(X-$),Math.abs(J-Z));else if(f==="ellipse")b.ellipse(($+X)/2,(Z+J)/2,Math.max(1,Math.abs(X-$)/2),Math.max(1,Math.abs(J-Z)/2),0,0,Math.PI*2),b.stroke();else{let K=Math.atan2(J-Z,X-$),j=Math.max(12,Y*3.5);b.moveTo($,Z),b.lineTo(X,J),b.moveTo(X-j*Math.cos(K-Math.PI/6),J-j*Math.sin(K-Math.PI/6)),b.lineTo(X,J),b.lineTo(X-j*Math.cos(K+Math.PI/6),J-j*Math.sin(K+Math.PI/6)),b.stroke()}b.restore()}#Vb(){let b=Date.now();this.#I.replaceChildren();for(let[f,Q]of this.#h.entries()){if(b-Q.updatedAt>6000){this.#h.delete(f);continue}let Y=document.createElement("div");Y.className="remote-cursor",Y.style.left=`${Q.x/G*100}%`,Y.style.top=`${Q.y/W*100}%`;let $=document.createElement("span");$.className="remote-cursor-dot",$.style.background=Q.authorColor;let Z=document.createElement("span");Z.className="remote-cursor-tag",Z.style.background=Q.authorColor,Z.textContent=Q.authorName,Y.append($,Z),this.#I.appendChild(Y)}}#M(){let b=this.#b.length,f=this.#J??b;this.#A.max=String(b),this.#A.value=String(f),this.#o.textContent=this.#J===null?`${b} ops · live`:`replay ${f} / ${b}`}#nb(){if(this.#z!==null){this.#B();return}if(this.#b.length===0)return;this.#J=0,this.#g.textContent="Stop",this.#M(),this.#Z(),this.#z=setInterval(()=>{let b=(this.#J??0)+1;if(b>=this.#b.length){this.#J=null,this.#B(),this.#M(),this.#Z();return}this.#J=b,this.#M(),this.#Z()},280)}#B(){if(this.#z!==null)clearInterval(this.#z),this.#z=null;this.#g.textContent="Replay"}#Gb(){let b=new Blob([this.exportSvg()],{type:"image/svg+xml"});this.#Zb(b,`blackboard-${this.room}.svg`)}#Eb(){let b=new Blob([this.exportJson()],{type:"application/json"});this.#Zb(b,`blackboard-${this.room}-linear-log.json`)}#Zb(b,f){let Q=URL.createObjectURL(b),Y=document.createElement("a");Y.href=Q,Y.download=f,Y.click(),setTimeout(()=>URL.revokeObjectURL(Q),1000)}#$b(){let b=this.#y.querySelector(".peer-dot"),f=this.#y.querySelector(".peer-name");if(b)b.style.background=this.authorColor;if(f)f.textContent=this.user}#Jb(){let b=this.skin==="classic-2013"?x:h;if(!b.includes(this.#F))this.#F=b[0];this.#L.replaceChildren();for(let f of b){let Q=document.createElement("button");Q.type="button",Q.className="swatch",Q.style.background=f,Q.setAttribute("aria-label",`Color ${f}`),Q.classList.toggle("is-active",f===this.#F),Q.addEventListener("click",()=>{if(this.#F=f,this.#L.querySelectorAll(".swatch").forEach((Y)=>Y.classList.remove("is-active")),Q.classList.add("is-active"),this.#K)this.#K.style.color=f,this.#K.focus()}),this.#L.appendChild(Q)}}}function I(b="black-board"){if(typeof customElements<"u"&&!customElements.get(b))customElements.define(b,k);return k}I();export{I as registerBlackBoard,k as BlackBoardElement};

//# debugId=5FB4024AB002B35E64756E2164756E21
