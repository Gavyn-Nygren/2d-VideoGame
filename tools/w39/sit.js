// throwaway: situations of 39-4 at twice the size
const { chromium } = require('playwright'), path=require('path');
const S = {
 lava: [4, 9.9, "return [st.lava,st.t,st.cam]"], lava0: [4, 9.9, "st.t=6.75; for (const p of st.pl) { p.x=p.id?600:280; p.y=5*34; p.lift=0; }  P.step(1/120); st.cam=0; Lens.cut(1,442,60); return [st.lava,st.t]"], lava3: [4, 16, "st.pl.forEach((p,i)=>{p.y=st.lava+140;p.x=i?640:240;}); st.cam=st.lava-160; Lens.cut(1.2,442,st.lava); return [st.lava]"],
 lava2: [4, 20, "st.lava=st.cam+150;"],
 bucket: [0, 12, "MODES.gemrush.testLift=1; const p=st.pl[0]; p.lift=0.55; p.liftFrom={x:p.x-60,y:p.y-200}; p.liftTo={x:p.x+40,y:p.y+20};"],
 buried: [1, 12, "st.pl[0].buried=1.2; st.pl[1].cough=2; st.clouds.push({x:st.pl[1].x-30,y:st.pl[1].y-20,t:0.5,T:3,vx:0,vy:0});"],
 low: [3, 12, ""], low2: [3, 24, "st.flash.push({r:20,c:8,t:1.6});"],
 stream: [2, 19, ""], geyser: [2, 19, "st.geyT=Math.ceil(st.geyT/5)*5+0.25;"], geyser2: [2, 19, "st.geyT=Math.ceil(st.geyT/5)*5-0.3;"], quarry: [1, 24.6, ""], vault: [4, 34, ""],
};
(async()=>{ const names=process.argv.slice(2); const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all(names.map(async n=>{ const [k,secs,js]=S[n]; const p=await (await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:2})).newPage(); p.on('pageerror',e=>console.log(n,'PE',e.message)); p.on('console',m=>{ if(m.type()==='error') console.log(n,m.text().slice(0,300)); });
await p.goto('file://'+path.resolve('index.html')+'?lumen=1'); await p.waitForFunction(()=>window.__pipbo&&document.fonts.status==='loaded');
const r=await p.evaluate(async([k,s,js])=>{window.requestAnimationFrame=()=>0;const P=__pipbo,G=P.G,i=P.LEVELS.findIndex((l,k)=>P.levelCode(k)==='39-4');document.getElementById('overlay').style.display='none';G.manual=true;G.cpuOn=[true,true];MODES.gemrush.testRound=k;P.loadLevel(i);G.introT=0;for(let i=0;i<4;i++)P.render();for(let i=0;i<s*120;i++){P.step(1/120);G.clock+=1/120;}const st=G.mst; const r=new Function('P','G','st',js)(P,G,st); for(let i=0;i<4;i++){P.step(1/120);P.render();} return r;},[k,secs,js]);
if(r)console.log(n,JSON.stringify(r)); await p.screenshot({path:'/tmp/sit-'+n+'.png'}); }));
await b.close(); })();
