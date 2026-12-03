import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

// Pocket Pet 3D: procedural low-poly plush kitten, animated entirely in WebGL.
const $=id=>document.getElementById(id), clamp=n=>Math.max(0,Math.min(100,n));
const defaults={name:'团子',hunger:72,happy:86,energy:64,bond:12,xp:0,coins:30,day:'',tasks:{feed:false,play:false,pet:false}};
let s={...defaults};try{const saved=localStorage.getItem('pp3-state');if(saved){s={...s,...JSON.parse(saved)}}else{const old=JSON.parse(localStorage.getItem('pp-state')||'null');if(old){s={...s,name:old.name||s.name,hunger:old.hunger??s.hunger,happy:old.happy??s.happy,energy:old.energy??s.energy,bond:old.bond??s.bond,xp:(old.xp||0)*2};}}s.tasks={...defaults.tasks,...(s.tasks||{})}}catch{}
const today=new Date().toLocaleDateString('en-CA');if(s.day!==today){s.day=today;s.tasks={feed:false,play:false,pet:false}}
function save(){localStorage.setItem('pp3-state',JSON.stringify(s))}
function render(){ $('rename').textContent=s.name+' ✎';$('level').textContent=Math.floor(s.xp/20)+1;$('xpbar').style.width=(s.xp%20/20*100)+'%';$('xptext').textContent=(s.xp%20)+'/20 XP';$('coins').textContent=s.coins;$('bond').textContent=s.bond;for(const k of ['hunger','happy','energy']){$(k+'N').textContent=s[k];$(k).style.width=s[k]+'%'}$('mood').textContent=s.hunger<25?'🥺 有点饿':s.energy<20?'💤 困困的':s.happy>75?'✨ 开心极了':'🐾 心情不错';for(const k of ['feed','play','pet'])$('task-'+k).textContent=s.tasks[k]?'✓':'○';$('task-count').textContent=Object.values(s.tasks).filter(Boolean).length+'/3 已完成';save()}
let toastTimer;function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1700)}function say(t){$('speech').textContent=t}

// Scene
const wrap=$('canvas-wrap'),scene=new THREE.Scene();scene.background=null;
const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,2.5,8.8);camera.lookAt(0,1.35,0);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;wrap.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xfff2df,0x997080,2.1));const key=new THREE.DirectionalLight(0xfff4df,3.2);key.position.set(-4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);const rim=new THREE.PointLight(0xffb5aa,18,12);rim.position.set(4,3,-3);scene.add(rim);
const floor=new THREE.Mesh(new THREE.CircleGeometry(4,64),new THREE.MeshStandardMaterial({color:0xf5d6c5,roughness:.95}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;scene.add(floor);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.4,48),new THREE.MeshBasicMaterial({color:0x986c69,transparent:true,opacity:.13}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.005;shadow.scale.set(1.15,.62,1);scene.add(shadow);
const cat=new THREE.Group();scene.add(cat);const bodyRig=new THREE.Group();cat.add(bodyRig);
const fur=new THREE.MeshStandardMaterial({color:0xf2c99e,roughness:.82});const lightFur=new THREE.MeshStandardMaterial({color:0xffe8cf,roughness:.9});const pink=new THREE.MeshStandardMaterial({color:0xe99b9b,roughness:.75});const dark=new THREE.MeshStandardMaterial({color:0x50362f,roughness:.4});const iris=new THREE.MeshStandardMaterial({color:0x8b6844,roughness:.3});const white=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.25});const collarMat=new THREE.MeshStandardMaterial({color:0xd97891,roughness:.5,metalness:.08});
function ball(parent,mat,pos,scale,seg=24){const m=new THREE.Mesh(new THREE.SphereGeometry(1,seg,Math.max(12,seg>>1)),mat);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
// torso, bib, paws
ball(bodyRig,fur,[0,.92,0],[.93,.78,.66],32);ball(bodyRig,lightFur,[0,.72,.57],[.53,.48,.17],24);
const paws=[];for(const x of [-.57,.57]){const p=ball(bodyRig,lightFur,[x,.27,.35],[.3,.25,.37]);paws.push(p)}
// head with cheeks
const head=new THREE.Group();head.position.set(0,1.95,.12);bodyRig.add(head);ball(head,fur,[0,0,0],[.92,.82,.72],36);ball(head,lightFur,[0,-.34,.54],[.53,.31,.2],28);
// ears: rounded triangular custom shapes
function ear(x,rot){const g=new THREE.Group();g.position.set(x,.62,-.02);g.rotation.z=rot;const shape=new THREE.Shape();shape.moveTo(-.31,-.05);shape.quadraticCurveTo(-.3,.48,0,.58);shape.quadraticCurveTo(.28,.43,.31,-.05);shape.quadraticCurveTo(0,-.2,-.31,-.05);const geo=new THREE.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.045,bevelThickness:.04});const mesh=new THREE.Mesh(geo,fur);mesh.castShadow=true;g.add(mesh);const inner=ball(g,pink,[0,.16,.16],[.17,.25,.045],20);head.add(g);return g}const ears=[ear(-.58,-.25),ear(.58,.25)];
// eyes, muzzle, nose, mouth and whiskers
const eyes=[];for(const x of [-.34,.34]){const e=new THREE.Group();e.position.set(x,.05,.64);ball(e,white,[0,0,0],[.145,.19,.07],24);ball(e,iris,[0,-.01,.052],[.09,.13,.035],20);ball(e,dark,[0,-.015,.078],[.055,.095,.025],20);ball(e,white,[-.025,.055,.1],[.027,.035,.012],12);head.add(e);eyes.push(e)}
ball(head,lightFur,[-.18,-.3,.61],[.27,.2,.16]);ball(head,lightFur,[.18,-.3,.61],[.27,.2,.16]);ball(head,pink,[0,-.23,.77],[.075,.055,.05],16);
function line(parent,pts,mat,r=.008){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,20,r,6,false),mat);parent.add(mesh);return mesh}
for(const side of [-1,1]){line(head,[[side*.1,-.31,.75],[side*.18,-.39,.76],[side*.27,-.34,.73]],dark,.012);for(let i=0;i<2;i++)line(head,[[side*.36,-.32,.63],[side*.62,-.29+i*.1,.62],[side*.8,-.24+i*.14,.57]],lightFur,.009)}
// collar and bell
const collar=new THREE.Mesh(new THREE.TorusGeometry(.43,.065,10,48),collarMat);collar.position.set(0,-.53,.02);collar.rotation.x=Math.PI/2;head.add(collar);ball(head,new THREE.MeshStandardMaterial({color:0xffd16f,metalness:.55,roughness:.25}),[0,-.65,.55],[.09,.09,.08],16);
// tail as a segmented tube, rebuilt via animated curve
const tailPivot=new THREE.Group();tailPivot.position.set(.65,.95,-.25);bodyRig.add(tailPivot);const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.4,.17,-.07),new THREE.Vector3(.7,.55,-.05),new THREE.Vector3(.59,.9,.01)]);const tail=new THREE.Mesh(new THREE.TubeGeometry(tailCurve,24,.105,10,false),fur);tail.castShadow=true;tailPivot.add(tail);
// toe details
for(const p of paws)for(const dx of [-.09,.09])ball(p,lightFur,[dx,-.04,.28],[.055,.035,.035],12);
cat.position.y=.08;
// Load a real, rigged CC0 cat model with baked animation clips. The procedural
// kitten remains as a graceful fallback if the network/model host is unavailable.
let gltfMixer=null,gltfActions={},lastGltfMode='',gltfClock=new THREE.Clock(),gltfReady=false;
const modelUrl='https://raw.githubusercontent.com/Vuena/free-low-poly-animals-cc0/main/GLB/animal_cat.glb';
function playModelAction(mode){
 if(!gltfMixer||!gltfReady)return;
 const map={idle:'idle',eat:'eat',feed:'eat',play:'run',chase:'run',bath:'call',pet:'idle_alt',purr:'idle_alt',sleep:'sleep',game:'attack'};
 const clipName=map[mode]||'idle';let next=gltfActions[clipName]||gltfActions.idle;if(!next)return;
 if(activeGltfAction===next)return;
 const once=['eat','jump','attack','call','hit','death','assist'].includes(clipName);
 next.reset();next.enabled=true;next.setEffectiveTimeScale(1);next.setEffectiveWeight(1);
 next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;
 if(activeGltfAction)activeGltfAction.crossFadeTo(next,.22,true);next.play();activeGltfAction=next;
}
new GLTFLoader().load(modelUrl,(gltf)=>{
 const model=gltf.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.roughness=Math.max(.42,o.material.roughness??.7);}}});
 const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 const scale=2.5/Math.max(size.y,.001);model.scale.setScalar(scale);model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
 cat.add(model);bodyRig.visible=false;gltfMixer=new THREE.AnimationMixer(model);
 for(const clip of gltf.animations)gltfActions[clip.name.toLowerCase()]=gltfMixer.clipAction(clip);
 gltfReady=true;lastGltfMode='';$('loading').remove();playModelAction('idle');toast('真实 3D 猫咪已加载 🐾');
 },undefined,(err)=>{console.warn('3D model unavailable; using built-in kitten.',err);$('loading').textContent='已启用内置小猫模式';setTimeout(()=>$('loading')?.remove(),1300);});
let activeGltfAction=null;
let targetRot=0,drag=false,lastX=0,lastY=0,pointerMoved=false,zoom=8.8;const pointers=new Map();let pinchStart=0,pinchZoom=zoom;let actionMode='idle',modeUntil=0,blinkAt=performance.now()+1800,blinkEnd=0,gameTarget=null,score=0;
function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(wrap);resize();
function projectPointer(e){const r=renderer.domElement.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height*2-1)}}
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();function hitCat(e){const p=projectPointer(e);mouse.set(p.x,p.y);raycaster.setFromCamera(mouse,camera);return raycaster.intersectObject(cat,true).length>0}
renderer.domElement.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;pointerMoved=false;lastX=e.clientX;lastY=e.clientY;if(pointers.size===2){const a=[...pointers.values()];pinchStart=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);pinchZoom=zoom}renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const a=[...pointers.values()];const dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);zoom=THREE.MathUtils.clamp(pinchZoom-(dist-pinchStart)*.012,6,11);camera.position.setLength(zoom);pointerMoved=true;return}if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)pointerMoved=true;targetRot+=dx*.009;camera.position.y=THREE.MathUtils.clamp(camera.position.y-dy*.006,1.5,3.5);lastX=e.clientX;lastY=e.clientY});renderer.domElement.addEventListener('pointerup',e=>{if(drag&&pointers.size===1&&!pointerMoved&&hitCat(e)){if(gameTarget){score++;say('命中！当前 '+score+' 分');}else petCat()}pointers.delete(e.pointerId);drag=pointers.size>0});renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=pointers.size>0});renderer.domElement.addEventListener('wheel',e=>{zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.008,6,11);camera.position.setLength(zoom)},{passive:true});
$('cameraBtn').onclick=()=>{targetRot=0;camera.position.set(0,2.5,8.8);camera.lookAt(0,1.35,0);zoom=8.8;toast('视角已重置')};
function anim(mode,duration=1800){actionMode=mode;modeUntil=performance.now()+duration;if(gltfReady){lastGltfMode='';playModelAction(mode)}}
function gain(x){s.xp+=x;if(Math.floor((s.xp-x)/20)<Math.floor(s.xp/20)){s.coins+=10;toast('升级啦！奖励 10 金币 🪙')}}
function task(k){if(['feed','play','pet'].includes(k)&&!s.tasks[k]){s.tasks[k]=true;if(Object.values(s.tasks).every(Boolean)){s.coins+=25;toast('每日任务全部完成！+25 金币 🎁')}}}
function act(a){if(a==='feed'){s.hunger=clamp(s.hunger+26);s.happy=clamp(s.happy+5);s.bond++;gain(2);task('feed');anim('eat');say('咔嚓咔嚓！今天的鱼鱼真香～');toast('饱腹感增加 🐟')}
if(a==='play'){if(s.energy<10){toast('团子太累啦，先休息一会儿');return}s.happy=clamp(s.happy+19);s.energy=clamp(s.energy-12);s.hunger=clamp(s.hunger-5);s.bond++;gain(3);task('play');anim('chase');say('抓到你啦！再陪我玩一次嘛！');spawnToy();toast('快乐增加，获得 3 XP ✨')}
if(a==='bath'){s.happy=clamp(s.happy+7);s.energy=clamp(s.energy-5);s.bond++;gain(2);anim('bath');say('泡泡香香的，我变干净啦！');spawnBubbles();toast('洗澡完成 🫧')}
if(a==='pet')petCat();
if(a==='sleep'){s.energy=clamp(s.energy+32);s.happy=clamp(s.happy+3);gain(1);anim('sleep',3500);say('呼噜……梦到好多小鱼……');toast('精力恢复 🌙')}
if(a==='game')startGame();render()}
function petCat(){s.happy=clamp(s.happy+5);s.bond++;gain(1);task('pet');anim('purr',1000);say(['呼噜呼噜～最喜欢你啦！','再摸摸我的小脑袋！','喵呜～舒服得要融化了'][Math.floor(Math.random()*3)]);toast('亲密度 +1 🤍');render()}
document.querySelectorAll('[data-do]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.do)));$('rename').onclick=()=>{const n=prompt('给你的 3D 小猫取个名字',s.name);if(n&&n.trim()){s.name=n.trim().slice(0,12);say('喵～以后我就是'+s.name+'啦！');render()}};
function startGame(){if(s.coins<0)return;score=0;say('小游戏开始！点中飞来的星星，赚取金币！');anim('game',6000);toast('接下来 6 秒，点猫咪得分！');gameTarget=true;setTimeout(()=>{if(gameTarget){gameTarget=false;const reward=Math.min(20,score*2);s.coins+=reward;s.happy=clamp(s.happy+Math.min(10,score));gain(Math.max(1,score));say('游戏结束！你获得 '+reward+' 金币～');toast('得分 '+score+'，获得 '+reward+' 金币 🪙');render()}},6000)}
function spawnToy(){const toy=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),new THREE.MeshStandardMaterial({color:0xffd45e,emissive:0x8b5311,emissiveIntensity:.4}));toy.position.set(-1.8,1.2,.8);scene.add(toy);toy.userData.start=performance.now();toy.userData.toy=true;}
function spawnBubbles(){for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.06+Math.random()*.08,12,10),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.6,roughness:.1,metalness:.05}));b.position.set((Math.random()-.5)*2,Math.random()*1.8+.3,.6);b.userData.start=performance.now();b.userData.bubble=true;scene.add(b)}}
function animate(now){requestAnimationFrame(animate);const delta=Math.min(gltfClock.getDelta(),.05);if(gltfMixer)gltfMixer.update(delta);const t=now*.001;const active=now<modeUntil? actionMode:'idle';if(gltfReady&&active!==lastGltfMode){lastGltfMode=active;playModelAction(active)}cat.rotation.y+=(targetRot-cat.rotation.y)*.08;const bob=Math.sin(t*2.2)*.035;bodyRig.position.y=bob;bodyRig.rotation.z=active==='sleep' ? .12 : active==='purr' ? Math.sin(t*17)*.025 : active==='chase' ? Math.sin(t*15)*.12 : active==='bath' ? Math.sin(t*10)*.04 : 0;head.rotation.z=active==='sleep'?.08:Math.sin(t*1.1)*.025;head.rotation.x=active==='chase'?Math.sin(t*11)*.07:0;ears.forEach((e,i)=>e.rotation.z=(i===0?-.25:.25)+Math.sin(t*2+i)*.025);paws.forEach((p,i)=>{p.position.y=.27+(active==='chase'?Math.max(0,Math.sin(t*13+i))* .17:0)});
if(now>blinkAt){blinkEnd=now+150;blinkAt=now+2200+Math.random()*2600}const blink=now<blinkEnd;eyes.forEach(e=>e.scale.y=blink ? 0.08 : 1);if(active==='eat'){head.rotation.x=Math.sin(t*18)*.08}if(active==='sleep'){eyes.forEach(e=>e.scale.y=.08)}else if(!blink)eyes.forEach(e=>e.scale.y=1);
tailPivot.rotation.z=Math.sin(t*2.1)*.18;shadow.scale.set(1.15-bob*.5,.62-bob*.2,1);
scene.children.slice().forEach(o=>{if(o.userData.toy){const age=(now-o.userData.start)/1000;o.position.x=-1.8+age*1.1;o.position.y=1.15+Math.abs(Math.sin(age*7))*.6;if(age>3){scene.remove(o);o.geometry.dispose();o.material.dispose()}}if(o.userData.bubble){const age=(now-o.userData.start)/1000;o.position.y+=.008;o.material.opacity=Math.max(0,.65-age/2);if(age>2){scene.remove(o);o.geometry.dispose();o.material.dispose()}}});
renderer.render(scene,camera)}requestAnimationFrame(animate);
render();
// Gentle offline decay, capped to avoid punishing occasional visits.
const now=Date.now(),last=+(localStorage.getItem('pp3-last')||now),hours=Math.min(12,Math.floor((now-last)/3600000));if(hours){s.hunger=clamp(s.hunger-hours*2);s.happy=clamp(s.happy-hours);s.energy=clamp(s.energy-hours);render()}localStorage.setItem('pp3-last',now);
