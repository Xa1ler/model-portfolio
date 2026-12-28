const $=q=>document.querySelector(q);
const projects=[
 // key, title, type, group, triangle count for standalone assets, rotation, card light, has 3D file
 // groups: 1 weapon, 2 prop, 3 image (art/key.webp), 4 video (art/key.mp4 + cover art/key.webp)
 // 3D file is art/key.glb
 ['solstice','Solstice','Sword',1,13678,-23,'#4c3924'],
 ['grimoire','Tidal Grimoire','Spellbook',2,27944,-8,'#273b52'],
 ['eclipse','Eclipse','Dagger',1,16636,23,'#4a242a'],
 ['greatsword','Midnight','Greatsword',1,22072,-29,'#253953'],
 ['cinder','Cinder','Dagger',1,20384,-32,'#582820'],
 ['katana','Flame Katana','Katana & sheath',1,23784,-25,'#46303a'],
 ['twin','Frost Twins','Twin daggers',1,25216,-19,'#2d4051'],
 ['lift','Queue Lift','Lift platform',2],
 ['town','Anime City','Map render',3],
 ['town-rooftops','City Rooftops','Map render',3],
 ['town-avenue','City Avenue','Map render',3],
 ['town-skyline','City Skyline','Map render',3],
 ['town-sunset','City Sunset','Map render',3],
 ['town-street','City Street','Map render',3],
 ['beyond-trailer','Beyond Humanity','Trailer',4],
 ['beyond-walls','Three Walls','Roblox map',3],
 ['beyond-castle','Castle Town','Roblox map',3],
 ['beyond-street','Main Street','Roblox map',3],
 ['beyond-clock','Clock Tower','Roblox map',3],
 ['beyond-windmill','Windmill','Roblox map',3],
 ['beyond-lake','Lake Wall','Roblox map',3]
].map(([key,title,type,group,count,angle=0,tone,glb])=>({key,title,type,group,count,angle,tone,glb,media:group>2}));
const features=['cinder','solstice','eclipse'].map(k=>projects.find(p=>p.key===k));
const img=(p,gray=false)=>'art/'+p.key+(gray&&!p.media?'-clay':'')+'.webp';
const meta=p=>p.type+'<i></i>'+(p.count?p.count.toLocaleString('en-US')+' tris':['Blender','Image','Video'][Math.max(0,p.group-2)]);
let active=0,filter=0,gray=false,current,list=projects;
const viewer=$('#viewer'),slider=$('.stage input');
function select(group,value){group.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===String(value))))}
function feature(delta){
 active=(active+delta+features.length)%features.length;
 const p=features[active];
 $('#featureName').textContent=p.title;
 $('#blade').src=img(p,gray);$('#blade').alt=p.title;
 $('#blade').style.setProperty('--angle',[-25,-18,15][active]+'deg');
 $('#blade').style.width=active===1?'91%':'100%';
 $('#info').innerHTML='Fantasy '+meta(p).toLowerCase();
 $('#num').textContent='0'+(active+1);
 $('.meter i').style.width=(active+1)*100/3+'%';
 atmosphere();
}
function gallery(){
 list=projects.filter(p=>!filter||p.group===filter);
 select($('#filters'),filter);
 $('#grid').replaceChildren(...list.map((p,i)=>{
 const btn=document.createElement('button');
 btn.className='card '+p.key+(!p.count?' scenery':'');
 btn.style.setProperty('--turn',p.angle+'deg');
 if(p.tone)btn.style.setProperty('--tone',p.tone);
 btn.innerHTML='<span class="pic"><img src="'+img(p,gray)+'" loading="'+(i>5?'lazy':'eager')+'" alt=""><span class="more">'+(p.glb?'<b>3D</b>':'<svg><use href="#'+(p.group===4?'play':'expand')+'"/></svg>')+'</span></span><span class="label"><strong>'+p.title+'</strong><small>'+p.type+'</small></span>';
 btn.onclick=()=>openModel(p,gray?100:p.glb?'3d':0);
 return btn;
 }));
}
['All','Weapons','Props','Images','Videos'].forEach((name,i)=>{
 if(i&&!projects.some(p=>p.group===i))return;
 const btn=document.createElement('button');
 btn.innerHTML=name+'<span class="count">'+projects.filter(p=>!i||i===p.group).length+'</span>';
 btn.dataset.mode=i;btn.onclick=()=>{filter=i;gallery()};$('#filters').append(btn);
});
$('#surface').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 gray=b.dataset.mode==='gray';document.body.classList.toggle('gray',gray);
 select($('#surface'),b.dataset.mode);gallery();feature(0)
};
let mode=50;
function split(x){
 mode=x;
 const opt=x==='3d'?x:x===100?'gray':x===0?'paint':'split';
 $('.stage').classList.toggle('solid',opt==='3d');
 if(opt==='3d')show3d();
 else{slider.value=x;$('.stage').style.setProperty('--split',x+'%')}
 $('.stage').classList.toggle('static',opt!=='split');
 select($('#split'),opt);
}
function show3d(){
 const key=current.key,view=$('#solid');
 const failed=()=>{if(mode==='3d'&&current.key===key)split(0)};
 view.onerror=failed;view.setAttribute('alt',current.title+' in 3D');
 view.setAttribute('poster',img(current));view.setAttribute('src','art/'+key+'.glb');
 view.toggleAttribute('auto-rotate',!matchMedia('(prefers-reduced-motion:reduce)').matches);
 import('https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js').catch(failed);
}
function openModel(p,x){
 if(p.media)x=0;else if(x==='3d'&&!p.glb)x=50;
 current=p;$('#modelname').textContent=p.title;$('#spec').innerHTML=meta(p);
 $('#paint').src=img(p);$('#plain').src=img(p,true);
 $('#plain').alt=p.title+' gray model';$('#paint').alt=p.title+(p.media?'':' textured model');
 const clip=$('#clip'),video=p.group===4;
 $('.stage').classList.toggle('clip',video);
 if(video){clip.poster=img(p);clip.src='art/'+p.key+'.mp4'}else{clip.removeAttribute('src');clip.load()}
 $('#split').hidden=p.media;$('#split [data-mode="3d"]').hidden=!p.glb;
 $('.stage').classList.toggle('wide',!p.count);
 split(x);
 if(!viewer.open)viewer.showModal();
}
function cycle(delta){
 const set=list.includes(current)?list:projects;
 openModel(set[(set.indexOf(current)+delta+set.length)%set.length],mode);
}
$('#split').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 split({gray:100,split:50,paint:0,'3d':'3d'}[b.dataset.mode])
};
slider.oninput=()=>{
 const v=Number(slider.value);mode=v;
 $('.stage').style.setProperty('--split',v+'%');
};
$('.carousel .next').onclick=()=>feature(1);
$('.carousel .prev').onclick=()=>feature(-1);
$('#viewer .next').onclick=()=>cycle(1);
$('#viewer .prev').onclick=()=>cycle(-1);
$('#inspect').onclick=$('#showpiece').onclick=()=>openModel(features[active],50);
$('#bio').onclick=()=>$('#about').showModal();
viewer.onclose=()=>$('#clip').pause();
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 };
});
document.onkeydown=e=>{
 if(e.target===slider||e.target.matches('video,model-viewer')||$('#about').open)return;
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(dir){if(viewer.open)cycle(dir);else if(scrollY<300)feature(dir)}
};
// Seeded studio backdrop. The art itself is a transparent Blender render.
function atmosphere(){
 const c=$('#dust'),ctx=c.getContext('2d');
 let seed=80732;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const w=c.width=Math.min(2100,Math.floor(innerWidth*1.3)),h=c.height=Math.round(w*c.clientHeight/c.clientWidth);
 const tint=gray?[56,57,65]:[[124,40,16],[101,64,19],[109,26,29]][active];
 const tone=gray?'205,209,221':['255,100,42','255,192,77','255,65,56'][active];
 const tex=ctx.createImageData(w,h),pixels=tex.data;
 const grid=Float32Array.from({length:65536},rand);
 function noise(x,y){
  let a=x|0,b=y|0,f=x-a,g=y-b;f=f*f*(3-2*f);g=g*g*(3-2*g);
  let k=(a+b*256)&65535;
  return (grid[k]*(1-f)+grid[(k+1)&65535]*f)*(1-g)+(grid[(k+256)&65535]*(1-f)+grid[(k+257)&65535]*f)*g;
 }
 const small=innerWidth<=730;
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w,y=j/h,u=x-(small?.59:.676),v=y-(small?.52:.51)+u*(active===2?-.7:.68);
  const a=i/h,b=j/h,l=noise(2*a,2*b),z=5*a+l,r=5*b+l;
  const density=.15+l*.48+noise(z,r)*.46+noise(3*z,3*r)*.22+noise(9*z,9*r)*.11;
  const light=Math.exp(-((small?4:9)*u*u+(small?13:5)*v*v))*density;
  const g=(rand()-.5)*(6+light*13)+noise(5*a,5*b)*3;
  pixels[k++]=15+g+light*tint[0];pixels[k++]=14+g+light*tint[1];pixels[k++]=16+g+light*tint[2];pixels[k++]=255;
 }
 ctx.putImageData(tex,0,0);
 ctx.shadowColor='rgb('+tone+')';ctx.lineCap='round';
 for(let i=0;i<194;i++){
  const x=rand()*w,y=rand()*h;
  if(!small&&x/w<.29)continue;
  const q=rand()**3;
  ctx.shadowBlur=q*9;ctx.strokeStyle='rgba('+tone+','+(.16+.78*rand())+')';
  ctx.lineWidth=.6+1.6*rand();
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+q*7,y-q*3.4);ctx.stroke()
 }
}
let wait;
window.addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(atmosphere,130)});
gallery();feature(0);
