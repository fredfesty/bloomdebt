// Where does the graphics card spend its time? Times every pass, then the real loop with parts switched off. Only means something on a real card.
// node tools/passes.mjs [quality] [w] [h] [dyn] [nopv]
import { open } from './shot.mjs';
const [q = 'lite', w = 1920, h = 953, dyn = 1, extra = ''] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const g = await open({ w: +w, h: +h, query: 'test=1&q=' + q + (extra ? '&' + extra : '') });
await g.eval(`(()=>{const gl=document.getElementById('view').getContext('webgl2'),X=gl.getExtension('EXT_disjoint_timer_query_webgl2'),R=KX.R;window.P={T:{},q:[],cur:null,on:1};R.timerStart=()=>null;R.timerEnd=()=>{};
const end=()=>{if(P.cur){gl.endQuery(X.TIME_ELAPSED_EXT);P.q.push(P.cur);P.cur=null;}},mark=k=>{end();if(!X||!P.on)return;const o=gl.createQuery();gl.beginQuery(X.TIME_ELAPSED_EXT,o);P.cur=[k,o];};
for(const k in R.p){const u=R.p[k].use.bind(R.p[k]);R.p[k].use=o=>{mark(k);return u(o);};}const r=R.render.bind(R);R.render=(...a)=>{r(...a);end();};
P.take=()=>{P.q=P.q.filter(([k,o])=>{if(!gl.getQueryParameter(o,gl.QUERY_RESULT_AVAILABLE))return true;(P.T[k]=P.T[k]||[]).push(gl.getQueryParameter(o,gl.QUERY_RESULT)/1e6);gl.deleteQuery(o);return false;});};})();1`);
for (const [n, cam] of [[0, 120], [4, 120], [0, 240]]) {
  await g.eval(`KX.visit(${n},{cam:${cam},god:1});KX.run(${cam > 200 ? 9 : 3});KX.R.dyn=${dyn};dispatchEvent(new Event('resize'));1`);
  const r = await g.eval(`(async()=>{for(let i=0;i<44;i++){await new Promise(requestAnimationFrame);if(i===8){P.T={};}KX.play(1/60,60);P.take();}for(let i=0;i<30&&P.q.length;i++){await new Promise(requestAnimationFrame);P.take();}let s=0;const o={};for(const k in P.T){const a=P.T[k],m=a.reduce((x,y)=>x+y,0)/36;o[k]=+m.toFixed(2);s+=m;}return JSON.stringify([KX.R.seen|0,+s.toFixed(1),o,KX.R.w,KX.R.h,KX.R.W,KX.R.H,KX.R.lN,KX.R.fxN])})()`); console.log('visit', n + 1, 'cam', cam, r);
}
await g.eval(`P.on=0;KX.visit(0,{cam:120,god:1});KX.run(3);1`); const fps = async () => g.eval(`(async()=>{let n=0;const t=performance.now();while(performance.now()-t<3000){await new Promise(requestAnimationFrame);KX.play(1/60,60);n++;}return +(n/3).toFixed(1)})()`);
console.log('frames per second: all', await fps()); const hud = "document.querySelectorAll('canvas')[1]"; await g.eval(`${hud}.style.display='none';1`); console.log('  score layer hidden', await fps()); await g.eval(`${hud}.style.display='';window.rr=KX.R.render;KX.R.render=()=>{};1`); console.log('  no 3D drawing', await fps()); await g.eval(`KX.R.render=()=>{};${hud}.style.display='none';1`); console.log('  neither', await fps());
g.close(); await sleep(300); process.exit(0);
