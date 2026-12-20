var A="Fahim",B="Fahamida";
// {m}=player doing the task, {y}=partner. t = optional timer in seconds
var T={
1:[
["Tell {y} three things you loved about today.",0],
["Give {y} a slow shoulder massage.",120],
["Hold {y}'s hands and look into their eyes without speaking.",60],
["Whisper the moment you first fell for {y}.",0],
["Kiss {y} gently on the forehead, then the cheek, then the hand.",0],
["Slow dance together, no music needed.",90],
["Brush or run your fingers through {y}'s hair.",90],
["Share a memory of your first date.",0],
["Hug {y} for a full minute and breathe together.",60],
["Write “I love you” on {y}'s palm with your finger.",0],
["Feed {y} something sweet.",0],
["Tell {y} what you want to do together this year.",0]],
2:[
["Kiss {y} slowly for one full minute.",60],
["Trace your fingers along {y}'s arm, neck and face.",90],
["Whisper something you find irresistible about {y}.",0],
["Give {y} a back massage, with oil if you have it.",180],
["Sit close, cheek to cheek, and tell {y} what you're thinking of tonight.",0],
["Kiss {y}'s neck and ears for 30 seconds.",30],
["Let {y} choose one place to be kissed, and kiss it.",0],
["Tell {y} your favourite memory of the two of you being close.",0],
["Lie together and let {y} lead a slow cuddle.",120],
["Say three things {y} does that drive you crazy, in a good way.",0],
["Take turns undoing one button or one piece of jewelry.",0],
["Give {y} a foot massage while you talk about anything.",180]],
3:[
["Tell {y} one thing you'd love to try together, and ask what they think.",0],
["Kiss {y} wherever they point, for as long as they like.",60],
["{y} closes their eyes. You touch them anywhere they've said yes to.",120],
["Whisper to {y} exactly what you want tonight.",0],
["Take your time undressing {y}, as slowly as they enjoy.",0],
["Give {y} a full-body massage and finish where they ask.",300],
["Let {y} be in charge of the next five minutes.",300],
["Ask {y}: “What do you want me to do next?” and do it.",0],
["Kiss slowly from lips downward, and let {y} tell you when to stop or keep going.",120],
["Pick the mood: lights low, music on, and stay close for ten minutes.",600],
["Tell {y} your favourite thing about being intimate with them.",0],
["Take {y} to the bedroom. The tower can wait.",0]]};

var LV={1:"Sweet",2:"Warm",3:"Hot"};
var heat=1,S=null,cur=null,tInt=null;
function $(i){return document.getElementById(i)}
function save(){try{localStorage.setItem("tou",JSON.stringify(S))}catch(e){}}
function load(){try{var s=localStorage.getItem("tou");return s?JSON.parse(s):null}catch(e){return null}}
function pick(h){var mix={1:[[1,18],[2,9]],2:[[1,6],[2,12],[3,9]],3:[[2,9],[3,18]]}[h],out=[];
mix.forEach(function(p){var pool=T[p[0]].map(function(x,i){return {l:p[0],i:i}}).sort(function(){return Math.random()-.5});
for(var k=0;k<p[1];k++)out.push(pool[k%pool.length])});
return out.sort(function(){return Math.random()-.5})}
function fill(s,me){var you=me===A?B:A;return s.replace(/\{y\}/g,you).replace(/\{m\}/g,me)}
var rotY=-45,rotX=-24,draggingTower=false,dragBlock=null,startX=0,startY=0,startRY=0,startRX=0;
function applyRot(){var wrap=$("towerWrap");if(wrap)wrap.style.transform="rotateX("+rotX+"deg) rotateY("+rotY+"deg)"}
function layerOf(n){return Math.floor(n/3)}
function isTaken(n){return !!(S && S.taken.indexOf(n)>-1)}
function topCompleteLayer(){
 for(var r=8;r>=0;r--){
  if(!isTaken(r*3)&&!isTaken(r*3+1)&&!isTaken(r*3+2))return r;
 }
 return -1;
}
function canPull(n){
 var r=layerOf(n);
 return isTaken(n)?false:r!==topCompleteLayer();
}
function setLeft(){
 $("who").textContent=S.turn===0?A:B;
 $("left").textContent=(27-S.taken.length)+" blocks left";
 if(S.taken.length>=24)$("left").textContent="No safe blocks left. Start a new game any time.";
}
function render(){
 var tw=$("tower");tw.innerHTML="";
 var lockedLayer=topCompleteLayer();
 for(var r=0;r<9;r++){var row=document.createElement("div");row.className="row"+(r%2?" cross":"");
  for(var c=0;c<3;c++){var n=r*3+c,b=document.createElement("button");
   var locked=r===lockedLayer;
   b.className="blk"+(isTaken(n)?" gone":(locked?" locked":""));
   b.style.setProperty("--c","var(--wood)");
   b.setAttribute("aria-label","Block "+(n+1)+(locked?", top layer must stay complete":""));
   b.dataset.n=n;b.dataset.row=r;
   ["back","bottom","left","right","top","front"].forEach(function(f){
    var face=document.createElement("span");face.className="face "+f;b.appendChild(face)});
   b.addEventListener("pointerdown",onBlockDown);
   row.appendChild(b)}
  tw.appendChild(row)}
 setLeft();
}
function deny(el,msg){
 if(el&&el.animate)el.animate([
  {transform:"translateZ(0)"},{transform:"translateZ(-3px)"},
  {transform:"translateZ(3px)"},{transform:"translateZ(0)"}
 ],{duration:220});
 $("left").textContent=msg;
 clearTimeout(deny.t);deny.t=setTimeout(setLeft,1300);
}
var trauma=0,shakeBias=0,shakeRAF=null;
function addTrauma(v,bias){
 if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 trauma=Math.min(1,trauma+v);shakeBias=bias||0;
 if(!shakeRAF)shakeRAF=requestAnimationFrame(shakeLoop);
}
function shakeLoop(){
 var wrap=$("towerWrap");
 if(!wrap){shakeRAF=null;return}
 trauma=Math.max(0,trauma-0.045);
 var mag=trauma*trauma;
 var x=shakeBias*mag*9+(Math.random()*2-1)*mag*6;
 var y=(Math.random()*2-1)*mag*3;
 wrap.style.translate=x.toFixed(2)+"px "+y.toFixed(2)+"px";
 shakeBias*=0.9;
 if(trauma>0.003)shakeRAF=requestAnimationFrame(shakeLoop);
 else{wrap.style.translate="";shakeRAF=null}
}
function settleUpper(row){
 var missing=0;
 for(var k=0;k<row;k++)for(var c=0;c<3;c++)if(isTaken(k*3+c))missing++;
 document.querySelectorAll("#tower .blk").forEach(function(b){
  var r=+b.dataset.row;
  if(r<=row||!b.animate||isTaken(+b.dataset.n))return;
  var drop=1.4+(r-row)*0.3+missing*0.25;
  b.animate([
   {transform:"translateY(0)"},
   {transform:"translateY("+drop+"px)"},
   {transform:"translateY(0)"}
  ],{duration:430,delay:(r-row)*26,easing:"cubic-bezier(.2,.8,.2,1)"});
 });
}
function commitPull(el,n,dir,startVal){
 if(!dir)dir=1;
 var row=+el.dataset.row,from=startVal||0,out=dir*210;
 if(el.animate)el.animate([
  {transform:"translateZ("+from+"px) translateY("+(-Math.abs(from)*0.04)+"px)",opacity:1},
  {transform:"translateZ("+out+"px) translateY(95px) rotateY("+(dir*24)+"deg) rotateX("+(dir*10)+"deg)",opacity:0}
 ],{duration:430,easing:"cubic-bezier(.2,.75,.3,1)"});
 el.style.transform="translateZ("+out+"px) translateY(95px)";
 el.classList.add("out");
 addTrauma(0.42+(8-row)*0.045,dir);
 settleUpper(row);
 var me=S.turn===0?A:B;
 S.taken.push(n);cur={n:n,me:me,swapped:false};
 setTimeout(function(){show(S.tasks[n],me);save();render()},360);
}
function onBlockDown(e){
 if(!S||isTaken(+this.dataset.n)||$("sheet").classList.contains("on"))return;
 if(this.classList.contains('out')||this.classList.contains('gone'))return;
 var n=+this.dataset.n;
 if(!canPull(n)){deny(this,"The top layer must stay complete.");return;}
 e.stopPropagation();this.setPointerCapture(e.pointerId);
 this.style.transition='none';
 dragBlock={el:this,n:n,row:+this.dataset.row,startX:e.clientX,startY:e.clientY,moved:false};
}
function onPointerMove(e){
 if(dragBlock){
  var dx=e.clientX-dragBlock.startX, dy=e.clientY-dragBlock.startY;
  if(Math.abs(dx)>8||Math.abs(dy)>8)dragBlock.moved=true;
  // Project the pointer onto the block's long axis in the rotated scene.
  var a=rotY*Math.PI/180, ry=rotX*Math.PI/180, cross=dragBlock.row%2===1;
  var sx=cross?Math.cos(a):Math.sin(a);
  var sy=cross?Math.sin(ry)*Math.sin(a):-Math.sin(ry)*Math.cos(a);
  var denom=sx*sx+sy*sy;
  var local=denom?(dx*sx+dy*sy)/denom:dx;
  var clamped=Math.max(-170,Math.min(170,local));
  dragBlock.el.classList.toggle("pulling",Math.abs(clamped)>6);
  dragBlock.el.style.transform="translateZ("+clamped+"px) translateY("+(-Math.abs(clamped)*0.04)+"px) rotateY("+(clamped*0.035)+"deg)";
  dragBlock.last=clamped;
  return;
 }
 if(draggingTower){
  var dx2=e.clientX-startX, dy2=e.clientY-startY;
  rotY=startRY+dx2*0.45;
  rotX=Math.max(-55,Math.min(-5,startRX-dy2*0.25));
  applyRot();
 }
}
function onPointerUp(e){
 if(dragBlock){
  var el=dragBlock.el,n=dragBlock.n,moved=dragBlock.moved,last=dragBlock.last||0;
  el.style.transition='';
  if(moved&&Math.abs(last)>55){
   commitPull(el,n,last>0?1:-1,last);
  }else{
   el.style.transform="";el.classList.remove("pulling");
   if(!moved){
    el.classList.add("pulling");
    commitPull(el,n,1,0);
   }
  }
  dragBlock=null;return;
 }
 draggingTower=false;
}
function onSceneDown(e){
 if(e.target.closest('.blk')||e.target.closest('button'))return;
 draggingTower=true;startX=e.clientX;startY=e.clientY;startRY=rotY;startRX=rotX;
 if($("scene").setPointerCapture) $("scene").setPointerCapture(e.pointerId);
}
function show(t,me){
 var d=T[t.l][t.i];$("sw").textContent=me+", your block:";$("task").textContent=fill(d[0],me);
 $("lv").textContent=LV[t.l];clearInterval(tInt);$("tm").hidden=true;
 $("tbtn").hidden=!d[1];$("tbtn").dataset.s=d[1];$("tbtn").textContent="Start timer ("+fmt(d[1])+")";
 $("skip").disabled=cur.swapped;$("sheet").classList.add("on");$("done").focus()}
function fmt(s){return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function next(){clearInterval(tInt);$("sheet").classList.remove("on");S.turn=1-S.turn;save();render()}
$("done").onclick=next;
$("pause").onclick=next;
$("skip").onclick=function(){
 cur.swapped=true;var l=S.tasks[cur.n].l,i;do{i=Math.floor(Math.random()*12)}while(i===S.tasks[cur.n].i);
 S.tasks[cur.n]={l:l,i:i};show(S.tasks[cur.n],cur.me);save()};
$("tbtn").onclick=function(){
 var s=+this.dataset.s;clearInterval(tInt);$("tm").hidden=false;$("tm").textContent=fmt(s);
 tInt=setInterval(function(){s--;$("tm").textContent=s>0?fmt(s):"Time";if(s<=0){clearInterval(tInt);try{navigator.vibrate&&navigator.vibrate(300)}catch(e){}}},1000)};
document.querySelectorAll("#heat button").forEach(function(b){b.onclick=function(){
 heat=+b.dataset.h;document.querySelectorAll("#heat button").forEach(function(x){x.setAttribute("aria-pressed",x===b)})}});
$("start").onclick=function(){S={tasks:pick(heat),taken:[],turn:0};save();begin()};
$("reset").onclick=function(){$("game").hidden=true;$("setup").hidden=false};
function begin(){$("setup").hidden=true;$("game").hidden=false;applyRot();render()}
$("rotateL").onclick=function(){rotY-=90;applyRot()};
$("rotateR").onclick=function(){rotY+=90;applyRot()};
var scene=$("scene");
scene.addEventListener("pointerdown",onSceneDown);
window.addEventListener("pointermove",onPointerMove);
window.addEventListener("pointerup",onPointerUp);
window.addEventListener("pointercancel",onPointerUp);
var old=load();if(old&&old.tasks&&old.tasks.length===27&&old.taken.length<27){S=old;begin()}
