/* SMART NUTRITION V6 — repair navigation and remove duplicate legacy tools. */
(function(){
'use strict';
if(window.__LC_SMART_NUTRITION_V6__)return;
window.__LC_SMART_NUTRITION_V6__=true;
const style=document.createElement('style');
style.id='lc-sn-v6-style';
style.textContent=`
.sn-v6-primary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin:12px 0}
.sn-v6-primary button{display:flex;flex-direction:column;align-items:flex-start;text-align:right;gap:7px;min-height:104px;padding:16px;border:1px solid #496b58;border-radius:17px;background:linear-gradient(145deg,#203f39,#142a32);color:#f5f8f0;cursor:pointer}
.sn-v6-primary button b{font-size:15px}
.sn-v6-primary button small{font-size:11px;line-height:1.7;color:#c0d2c5}
.sn-v6-primary button:active{transform:scale(.99)}
@media(max-width:520px){.sn-v6-primary{grid-template-columns:1fr}.sn-v6-primary button{min-height:82px}}
`;
document.head.appendChild(style);
function titleOf(card){return (card.querySelector('strong')?.textContent||'').replace(/\s+/g,' ').trim()}
function pruneLegacy(root){
 const grid=root.querySelector('.sn-card-grid');
 if(!grid)return;
 [...grid.querySelectorAll('.sn-choice')].forEach(card=>{
  const t=titleOf(card);
  if(t.includes('سجل الطعام')||t.includes('مخطط الوجبات'))card.remove();
 });
 if(!grid.querySelector('.sn-v6-primary')){
  const panel=document.createElement('div');panel.className='sn-v6-primary';
  panel.innerHTML='<button type="button" data-sn-v6-open="smart-meals"><b>🥗 الوجبات الذكية</b><small>اقتراحات وجبات وبدائل مبنية على تفضيلاتك وحساسيتك، مع خطة أسبوعية.</small></button><button type="button" data-sn-v6-open="profile"><b>👤 ملفي ومعاييري</b><small>تعديل التفضيلات والحساسية وبيانات التخصيص.</small></button><button type="button" data-sn-v6-open="inbody"><b>📊 سجل InBody</b><small>حفظ التقارير وعرضها ومقارنتها وصفيًا.</small></button>';
  grid.appendChild(panel);
 }
}
const prev=window.renderNutritionV2;
if(typeof prev==='function')window.renderNutritionV2=function(root,d,p){
 const out=prev.apply(this,arguments);
 try{if(root&&root.querySelector('.sn-card-grid'))pruneLegacy(root)}catch(e){console.warn('Smart Nutrition dashboard cleanup',e)}
 return out;
};
function route(which){
 if(which==='profile'||which==='inbody'||which==='smart-meals'){
  if(typeof window.snV3Open==='function')return window.snV3Open(which);
  if(typeof window.renderNutrition==='function')return window.renderNutrition();
 }
}
document.addEventListener('click',function(ev){
 const btn=ev.target?.closest?.('[data-sn-v6-open]');
 if(!btn)return;
 ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation?.();
 route(btn.getAttribute('data-sn-v6-open'));
},true);
document.addEventListener('click',function(ev){
 const card=ev.target?.closest?.('.sn-choice');
 if(!card)return;
 const t=titleOf(card);
 if(!t.includes('ملفي ومعاييري')&&!t.includes('سجل InBody'))return;
 ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation?.();
 route(t.includes('InBody')?'inbody':'profile');
},true);
})();
