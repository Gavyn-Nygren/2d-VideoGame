// Does a hand-drawn level freeze in the middle of play? Two computers play it in real time over http (only there do the background
// painters work), and it lists every frame over <ms> and every picture the painters did not know of, so the page had to paint it.
// Those belong into the level's pictures() hook (js/painters.js).   node tools/speed/freeze.js <code> [secs 220] [cpu 11] [ms 60]
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root = path.resolve(__dirname, '../..'),T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2'};
const [code,secs='220',cpu='11',MIN='60']=process.argv.slice(2);
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f.endsWith('/')?f+'index.html':f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/html'});r.end(d)})});
srv.listen(0,async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:3200,height:1800}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/painter|error|Lighting/i.test(m.text()))console.log('says',m.text().slice(0,200))});
 // nothing is really drawn on the game's own canvas (there is no graphics chip here), so what is left is the painting of pictures
 await p.addInitScript(()=>{const R=CanvasRenderingContext2D.prototype;for(const k of ['fill','stroke','fillRect','strokeRect','fillText','strokeText','drawImage','clearRect']){const was=R[k];R[k]=function(...a){if(this.canvas.id==='game')return;return was.apply(this,a)}}
  window.__long=[];window.__self=[];const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{const a=performance.now();f(t);const d=performance.now()-a;if(window.__on&&d>window.__min)window.__long.push([Math.round(d),+(__pipbo.G.time||0).toFixed(1)])});});
 await p.goto('http://localhost:'+srv.address().port+'/index.html?lumen=0');await p.waitForFunction(()=>window.__pipbo&&document.fonts.status==='loaded');
 await p.evaluate(([code,cpu,min])=>{window.__min=min;const P=__pipbo,i=P.LEVELS.findIndex((l,k)=>P.levelCode(k)===code);
  const ask=Painters.ask;Painters.ask=function(key,make,args,later,size=1e9){const spare=size<this.SMALL&&!later&&this.spare>0,r=ask.call(this,key,make,args,later,size);if(r===false&&window.__on&&this.on)window.__self.push([+(P.G.time||0).toFixed(1),Math.round(size===1e9?-1:size/1e3),String(key).slice(0,90)]);return r};
  P.G.cpuOn=[cpu[0]==='1',cpu[1]==='1'];Loading.open(i)},[code,cpu,+MIN]);
 let t=0;while(t++<160&&!(await p.evaluate(()=>__pipbo.G.mode==='ready'&&!Loading.on)))await p.waitForTimeout(250);
 const at=await p.evaluate(()=>({mode:__pipbo.G.mode,on:Painters.on,list:Painters.listed,n:Painters.tasks.size,done:[...Painters.tasks.values()].filter(t=>t.state!=='new'&&t.state!=='unknown').length}));console.log(code,'ready after',t/4,'s',JSON.stringify(at));
 await p.evaluate(()=>{window.__on=true;const G=__pipbo.G;});await p.waitForTimeout(3000);await p.evaluate(()=>{const G=__pipbo.G;if(G.mode==='ready')readyGo()});
 const t0=Date.now();let m='';while((Date.now()-t0)/1e3<+secs){await p.waitForTimeout(1000);m=await p.evaluate(()=>__pipbo.G.mode);if(m!=='play'&&m!=='ready')break}
 const r=await p.evaluate(()=>({mode:__pipbo.G.mode,time:Math.round(__pipbo.G.time),long:window.__long,self:window.__self}));
 console.log(code,'played',r.time,'s, mode',r.mode,'; long frames',r.long.length,JSON.stringify(r.long.sort((a,b)=>b[0]-a[0]).slice(0,14)));
 const by=new Map();for(const s of r.self){const k=s[2].replace(/[\d.-]+/g,'#');const q=by.get(k)||{n:0,px:0,t:s[0],e:s[2]};q.n++;q.px=Math.max(q.px,s[1]);by.set(k,q)}
 console.log(code,'painted on the page:',r.self.length);for(const q of [...by.values()].sort((a,b)=>b.px-a.px).slice(0,14))console.log('   ',q.n+'x',q.px+'k px','first at',q.t,q.e);
 await b.close();srv.close()});
