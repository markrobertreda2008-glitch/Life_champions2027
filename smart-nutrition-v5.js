/* SMART NUTRITION V5 — decluttered layout and clearer logged totals. Beta only. */
(function(){
'use strict';
if(window.__LC_SMART_NUTRITION_V5__)return;
window.__LC_SMART_NUTRITION_V5__=true;
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const esc=s=>typeof window.esc==='function'?window.esc(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=document.createElement('style');
css.id='lc-sn-v5-style';
css.textContent=`
/* Less visual noise, more whitespace hierarchy, readable mobile cards. */
.lc-food-engine,.sn-v3-premium,.sn-step-studio{max-width:920px!important;gap:13px!important;padding:4px 0 28px!important}
.lc-food-engine>.sn-hero,.sn-v3-premium>.sn-hero,.sn-step-studio>.sn-step-hero{padding:clamp(17px,3vw,25px)!important;border-radius:21px!important;box-shadow:0 12px 28px #0002!important}
.lc-food-engine>.sn-section,.sn-v3-premium>.sn-section,.sn-step-studio>.sn-step-panel{padding:clamp(13px,2.4vw,18px)!important;border-radius:18px!important;box-shadow:0 7px 18px #0002!important}
.lc-food-engine .sn-v3-actions,.sn-v3-premium .sn-v3-actions{gap:7px!important;margin:2px 0 4px!important}
.lc-food-engine .sn-section h3,.sn-v3-premium .sn-section h3,.sn-step-studio .sn-food-section-head h3{margin-bottom:9px!important}
.lc-food-engine .lc-food-week{display:flex!important;overflow-x:auto!important;gap:7px!important;padding:3px 1px 8px!important;scroll-snap-type:x proximity}
.lc-food-engine .lc-food-day{flex:0 0 88px!important;min-height:65px!important;scroll-snap-align:start;padding:9px 5px!important;gap:5px!important}
.lc-food-engine .lc-food-day span{font-size:9px!important;line-height:1.4}
.lc-food-engine .lc-food-card{padding:14px!important;margin:10px 0!important;border-radius:16px!important;background:linear-gradient(145deg,#193536,#12272e)!important;border:1px solid #3b5a50!important}
.lc-food-engine .lc-food-card h3{font-size:17px!important;line-height:1.55!important;margin:8px 0!important}
.lc-food-engine .lc-food-card>p{font-size:12px!important;line-height:1.8!important;margin:5px 0 10px!important}
.lc-food-engine .lc-food-cardhead{gap:8px!important}
.lc-food-engine .lc-food-ingredients{padding:10px 11px!important;margin-top:8px!important;border-radius:12px!important;background:#0e2229!important}
.lc-food-engine .lc-food-ingredients p{font-size:11px!important;line-height:1.8!important;margin:4px 0 0!important}
.lc-food-engine .lc-food-meta{display:grid!important;grid-template-columns:1fr!important;gap:5px!important;margin-top:10px!important}
.lc-food-engine .lc-food-card>small{display:block!important;margin-top:9px!important;line-height:1.7!important;color:#a9c0b5!important}
.lc-food-engine>.sn-section:last-child{background:#142b30!important}
.sn-v5-metric{display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;padding:17px 18px;margin:0 0 12px;border-radius:20px;border:1px solid #55765e;background:radial-gradient(circle at 90% 0%,#c9ef9b22,transparent 40%),linear-gradient(135deg,#23463d,#142e34);box-shadow:0 10px 24px #0002}
.sn-v5-metric small{display:block;color:#c2d4c8;font-size:11px;margin-bottom:5px}
.sn-v5-metric b{display:block;color:#f5f8ee;font-size:clamp(28px,6vw,40px);line-height:1.15;letter-spacing:-.5px;overflow-wrap:anywhere}
.sn-v5-metric span{display:block;color:#c5d7c9;font-size:11px;margin-top:5px;line-height:1.7}
.sn-v5-metric em{font-style:normal;font-size:30px}
.sn-v5-metric .sn-v5-icon{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;background:#d4efa01c;border:1px solid #a8d48a50;font-size:24px}
.sn-v3-premium .sn-v3-kpis{gap:8px!important;margin:10px 0!important}
.sn-v3-premium .sn-v3-kpi{padding:11px!important;border-radius:13px!important}
.sn-v3-premium .sn-v3-kpi strong{font-size:20px!important}
.sn-v3-premium .sn-v3-timeline{gap:7px!important}
.sn-v3-premium .sn-v3-time{padding:10px!important}
.sn-step-studio .sn-step-today{padding:15px 17px!important}
.sn-step-studio .sn-step-today strong{font-size:clamp(30px,7vw,42px)!important}
.sn-step-studio .sn-step-stats{gap:8px!important}
.sn-step-studio .sn-step-stats article{padding:12px 10px!important}
@media(max-width:560px){
 .lc-food-engine .sn-v3-actions,.sn-v3-premium .sn-v3-actions{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .sn-v5-metric{padding:14px;border-radius:17px}
 .sn-v5-metric .sn-v5-icon{width:42px;height:42px;font-size:21px}
 .lc-food-engine .lc-food-card{padding:12px!important}
}
`;
document.head.appendChild(css);
function addWaterMetric(root){
 const host=root.querySelector('.sn-v3-premium');
 if(!host||host.querySelector('.sn-v5-water-metric'))return;
 const logs=(typeof state!=='undefined'&&state.nutrition&&Array.isArray(state.nutrition.waterLogs))?state.nutrition.waterLogs:[];
 const total=logs.filter(x=>x.date===today()).reduce((a,x)=>a+(Number(x.liters)||0),0);
 const metric=document.createElement('section');
 metric.className='sn-v5-metric sn-v5-water-metric';
 metric.innerHTML='<div><small>إجمالي المياه المسجّل اليوم</small><b>'+esc(total.toFixed(2))+' <em>لتر</em></b><span>ده مجموع اللي سجلته بنفسك، مش هدف شرب يومي.</span></div><div class="sn-v5-icon" aria-hidden="true">💧</div>';
 const hero=host.querySelector('.sn-hero');
 if(hero)hero.insertAdjacentElement('afterend',metric);else host.prepend(metric);
 const summary=[...host.querySelectorAll('.sn-section')].find(x=>x.querySelector('h3')?.textContent.includes('ملخص اليوم'));
 if(summary)summary.remove();
}
function polishActivity(root){
 const host=root.querySelector('.sn-step-studio');
 if(!host)return;
 const todayCard=host.querySelector('.sn-step-today');
 if(todayCard){todayCard.setAttribute('aria-label','إجمالي الخطوات المسجلة اليوم');const small=todayCard.querySelector('small');if(small)small.textContent='إجمالي مسجل من قراءاتك، وليس هدفًا يوميًا';}
}
const previous=window.renderNutritionV2;
if(typeof previous==='function')window.renderNutritionV2=function(root,data,profile){
 const result=previous.apply(this,arguments);
 try{
  const textContent=root?.textContent||'';
  if(textContent.includes('مركز متابعة المياه'))addWaterMetric(root);
  if(textContent.includes('YOUR ACTIVITY JOURNAL'))polishActivity(root);
 }catch(e){console.warn('Smart Nutrition V5 presentation enhancement:',e)}
 return result;
};
})();
