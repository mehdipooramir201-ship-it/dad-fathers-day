import * as THREE from "three";
import { CONFIG } from "./settings.js";

const mount=document.querySelector("#scene");
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x171512); scene.fog=new THREE.FogExp2(0x171512,.045);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,80); camera.position.set(0,2.1,8.7);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; mount.appendChild(renderer.domElement);
const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const room=new THREE.Group(); scene.add(room);
const wallMat=mat(0x51483b), floorMat=mat(0x30271e), wood=mat(0x4a3828), darkWood=mat(0x211b15), metal=mat(0x282522,.55);
function box(w,h,d,m,x,y,z,parent=room){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
box(12,7,.35,wallMat,0,3,-3);
box(12,.25,12,floorMat,0,-.15,0);
box(12,.22,.35,darkWood,0,6.6,-3);
box(12,.22,.35,darkWood,0,0,-3);
for(let i=0;i<17;i++){let x=-5.5+i*.68;box(.62,.035,9.5,mat(i%2?0x3b2e22:0x493729),x,-.015,1.4)}
// side walls and ceiling
box(.3,6.7,10,wallMat,-6,3,1.5);box(.3,6.7,10,wallMat,6,3,1.5);
box(12,.25,10,mat(0x28231d),0,6.55,1.5);
// window opening and frame
box(2.5,2.5,.18,mat(0x171b1b),-3.7,3.8,-2.77);
for(const [x,y,w,h] of [[-5,3.8,.12,2.7],[-2.4,3.8,.12,2.7],[-3.7,5.1,2.7,.12],[-3.7,2.5,2.7,.12],[-3.7,3.8,.1,2.5]])box(w,h,.12,wood,x,y,-2.62);
const sun=new THREE.DirectionalLight(0xffdca8,2.4);sun.position.set(-5,6,1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
scene.add(new THREE.AmbientLight(0x9b8a70,.55));
const ceilingLamp=new THREE.PointLight(0xffd08a,34,11,2);ceilingLamp.position.set(0,5.8,0);scene.add(ceilingLamp);
const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshBasicMaterial({color:0xffd69a}));bulb.position.copy(ceilingLamp.position);scene.add(bulb);
// board
const board=new THREE.Group();board.position.set(0,3.35,-2.68);scene.add(board);
box(5.5,3.25,.18,mat(0x72583c),0,0,0,board);
box(5.35,3.1,.08,mat(0x9a7951),0,0,.12,board);
const photoGroups=[];
const loader=new THREE.TextureLoader();

// نام واقعی عکس‌های موجود در پوشه assets/photos؛ نیازی به تغییر نام آن‌ها نیست.
const photoFiles = [
  "DSC01638.JPG",
  "DSC01639.JPG",
  "IMG_20261218_202322_745.jpg",
  "IMG_20261218_202322_813.jpg",
  "IMG_20261218_202323_094.jpg",
  "IMG_20261218_202323_125.jpg",
  "IMG_20261218_202323_199.jpg",
  "IMG_20261218_202323_238.jpg",
  "IMG_20261218_202323_437.jpg",
  "IMG_20261218_202328_407.jpg",
  "IMG_20261218_202328_634.jpg",
  "IMG_20261218_202328_724.jpg",
  "IMG_20261218_202328_773.jpg",
  "IMG_20261218_202328_813.jpg",
  "IMG_20261218_202328_822.jpg",
  "IMG_20261218_202328_943.jpg",
  "IMG_20261218_202329_039.jpg",
  "IMG_20261218_202329_062.jpg",
  "IMG_20261218_202329_160.jpg"
];

const slots = photoFiles.map((name, i) => ({
  ...(CONFIG.photos[i] || {}),
  file: `./assets/photos/${encodeURIComponent(name)}`,
  title: CONFIG.photos[i]?.title || `خاطره ${i + 1}`,
  year: CONFIG.photos[i]?.year || "یک خاطره قدیمی",
  note: CONFIG.photos[i]?.note || "یکی از خاطرات زیبای زندگی"
}));

slots.forEach((p,i)=>{
 const col=i%5,row=Math.floor(i/5),x=-2.02+col*1.01,y=1.02-row*.68;
 const g=new THREE.Group();g.position.set(x,y,.23);board.add(g);
 const paper=box(.88,.62,.055,mat(0xe4d6b8),0,0,0,g);
 const imageMat=new THREE.MeshStandardMaterial({color:0x8c806a,roughness:1});
 const image=new THREE.Mesh(new THREE.PlaneGeometry(.78,.43),imageMat);image.position.set(0,.035,.034);g.add(image);
 loader.load(p.file,tex=>{
   tex.colorSpace=THREE.SRGBColorSpace;
   tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
   image.material=new THREE.MeshStandardMaterial({map:tex,roughness:1});
 },undefined,()=>{imageMat.color.setHex(0x594b3b);});
 const pin=new THREE.Mesh(new THREE.SphereGeometry(.04,12,10),mat(0x8d3c2b,.4));pin.position.set(0,.25,.08);g.add(pin);
 g.userData={base:new THREE.Vector3(x,y,.23),photo:p,index:i};photoGroups.push(g);
});
// red strings between random pins
const threadMat=new THREE.MeshStandardMaterial({color:0x762e24,roughness:.9});
for(let i=0;i<7;i++){const pts=[new THREE.Vector3(-2.30+(i%6)*.92,.86-Math.floor(i/6)*.94,.34),new THREE.Vector3(-1.9+(i%4)*1.15,-.15-Math.floor(i/4)*.7,.34)];const curve=new THREE.QuadraticBezierCurve3(pts[0],new THREE.Vector3((pts[0].x+pts[1].x)/2+.15,(pts[0].y+pts[1].y)/2,.35),pts[1]);board.add(new THREE.Mesh(new THREE.TubeGeometry(curve,20,.012,5,false),threadMat));}
// hanging string lights
const bulbs=[];
for(let i=0;i<13;i++){const x=-4.5+i*.75,y=5.8+Math.sin(i*.65)*.25;const b=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),new THREE.MeshBasicMaterial({color:0xffc777}));b.position.set(x,y,-2.5);scene.add(b);const l=new THREE.PointLight(0xffb95e,.7,1.5);l.position.copy(b.position);scene.add(l);bulbs.push({b,l});}
// table and gift box
const table=new THREE.Group();scene.add(table);table.position.set(2.0,0,0.2);
box(2.8,.18,1.8,wood,0,1.15,0,table);
for(const x of [-1.15,1.15])for(const z of [-.65,.65])box(.13,1.15,.13,darkWood,x,.55,z,table);
for(let i=0;i<12;i++)box(2.6,.012,.02,mat(0x6a5137),0,1.245,-.75+i*.13,table);
const gift=new THREE.Group();gift.position.set(0,1.42,0);table.add(gift);
const giftBase=box(.95,.55,.8,mat(0x263a35,.45),0,0,0,gift);
const lid=box(1.02,.16,.87,mat(0xb69a61,.35),0,.34,0,gift);
box(.13,.58,.84,mat(0xc5a76c,.4),0,.08,0,gift);
box(.98,.58,.13,mat(0xc5a76c,.4),0,.08,0,gift);
const bow=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,8,24),mat(0xd7bd83,.4));bow.position.set(0,.47,0);gift.add(bow);
gift.visible=false;
// flashlight
const flash=new THREE.SpotLight(0xffe6bd,0,20,Math.PI/7,.38,1.5);flash.position.set(0,2,5);flash.target.position.set(0,1,-1);scene.add(flash,flash.target);
const pointer=new THREE.Vector2(0,0);let phase=0,scroll=0,activePhoto=-1,boxFound=false,opened=false;
const chapter=document.querySelector("#chapter"),eyebrow=document.querySelector("#eyebrow"),heading=document.querySelector("#heading"),description=document.querySelector("#description");
const hint=document.querySelector("#hint"),blackout=document.querySelector("#blackout"),flashTip=document.querySelector("#flashTip");
function setChapter(a,b,c){eyebrow.textContent=a;heading.textContent=b;description.textContent=c}
function updatePhase(){
 const s=scroll;
 if(s<.08){phase=0;setChapter("اتاق خاطره‌ها","بعضی چیزها هیچ‌وقت قدیمی نمی‌شوند","برای شروع، وارد اتاق شو و آرام‌آرام خاطره‌ها را دنبال کن.");}
 else if(s<.72){phase=1;let idx=Math.min(slots.length-1,Math.floor((s-.08)/.64*slots.length));if(idx!==activePhoto){activePhoto=idx;let p=slots[idx];setChapter(p.year||"یک خاطره",p.title||"از روزهای قدیم",p.note||"");document.querySelector("#progress").textContent=`خاطره ${idx+1} از ${slots.length}`;}}
 else if(s<.84){phase=2;setChapter("پایان خاطره‌ها","یک لحظه صبر کن...","");}
 else {phase=3;setChapter("یک هدیه کوچک","حالا باید پیدایش کنی","نور را حرکت بده و اتاق را بگرد.");}
}
function onScroll(){scroll=Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight));updatePhase();if(phase>=2){hint.style.opacity=0;}}
addEventListener("scroll",onScroll,{passive:true});
function setPointer(e){const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;}
renderer.domElement.addEventListener("pointermove",setPointer);
renderer.domElement.addEventListener("pointerdown",setPointer);
function openGift(){if(!boxFound||opened)return;opened=true;lid.rotation.z=-1.05;lid.position.set(-.42,.58,.05);setTimeout(()=>{document.querySelector("#letterText").textContent=CONFIG.letter;document.querySelector("#letterPanel").style.display="grid";},1000);}
renderer.domElement.addEventListener("click",()=>{if(phase===3&&boxFound)openGift();});
function setCopy(id,value,label){const b=document.getElementById(id);b.disabled=!value;b.onclick=async()=>{try{await navigator.clipboard.writeText(value);b.textContent="کپی شد!";setTimeout(()=>b.textContent=label,1800)}catch{b.textContent="کپی خودکار ممکن نیست";}}}
setCopy("copyConfig",CONFIG.configLink,"کپی کانفیگ");setCopy("copyProxy",CONFIG.telegramProxyLink,"کپی پروکسی");
document.querySelector("#closeLetter").onclick=()=>document.querySelector("#letterPanel").style.display="none";
document.querySelector("#enter").onclick=()=>{document.querySelector("#start").style.display="none";window.scrollTo({top:1,behavior:"smooth"});};
function animate(t){
 requestAnimationFrame(animate);const time=t*.001;
 // Scroll drives camera through the memory room.
 const targetZ=phase===0?8.7:phase===1?7.4:phase===2?7.7:6.7;
 camera.position.z+=(targetZ-camera.position.z)*.025;
 camera.position.x+=((phase===3?1.1:0)-camera.position.x)*.025;
 camera.lookAt(phase===3?1.1:0,2.25,-1.7);
 // photo lift/zoom on each scroll chapter
 photoGroups.forEach((g,i)=>{const selected=phase===1&&i===activePhoto;const target=selected?new THREE.Vector3(g.userData.base.x,g.userData.base.y,g.userData.base.z+.9):g.userData.base;g.position.lerp(target,.09);const sc=selected?1.65:1;g.scale.lerp(new THREE.Vector3(sc,sc,sc),.08);});
 // lights cut out as user reaches final scene
 const dark=phase>=3?0:phase===2?Math.max(0,1-(scroll-.72)/.12):1;
 ceilingLamp.intensity+=(34*dark-ceilingLamp.intensity)*.08;bulb.material.color.setHex(dark>.2?0xffd69a:0x171512);
 bulbs.forEach((o,i)=>{const flick=phase===2?(Math.sin(time*34+i*9)>0.25?1:0):1;o.l.intensity+=(.7*dark*flick-o.l.intensity)*.12;o.b.material.color.setHex(dark*flick>.2?0xffc777:0x171512);});
 blackout.style.opacity=phase===3?"1":"0";
 blackout.style.background=phase===3
   ? `radial-gradient(circle at ${(pointer.x+1)*50}% ${(1-pointer.y)*50}%, transparent 0 75px, rgba(0,0,0,.82) 155px, #030303 260px)`
   : "#030303";
 flashTip.style.opacity=phase===3?"1":"0";
 flash.position.set(pointer.x*4,2.5+pointer.y*2,4.7);flash.target.position.set(pointer.x*3,1.4+pointer.y*1.5,-2.1);
 flash.intensity+=((phase===3?180:0)-flash.intensity)*.1;
 gift.visible=phase===3;
 if(phase===3&&!boxFound){const dx=pointer.x-0.42,dy=pointer.y+0.15;if(Math.hypot(dx,dy)<.34){boxFound=true;document.querySelector("#hint").textContent="جعبه را پیدا کردی؛ روی آن کلیک کن.";hint.style.opacity=1;}}
 if(boxFound&&!opened){giftBase.material.emissive=new THREE.Color(0x4c3b1b);giftBase.material.emissiveIntensity=.25;}
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
