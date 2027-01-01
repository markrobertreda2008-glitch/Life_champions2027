/* SMART NUTRITION V7 — visual redesign of the real in-app nutrition experience. Beta only. */
(function(){
'use strict';
if(window.__LC_SMART_NUTRITION_V7__)return;
window.__LC_SMART_NUTRITION_V7__=true;
const css=document.createElement('style');
css.id='lc-sn-v7-studio';
css.textContent=`
/* Dark charcoal + vivid orange visual language */
.sn-v2,.sn-v3-premium,.sn-food-studio,.sn-step-studio{color:#f6f4ef!important}
.sn-v2 .sn-hero,.sn-v3-premium .sn-hero,.sn-food-hero,.sn-step-hero{background:radial-gradient(ellipse at 90% 0%,#ff7a1825,transparent 36%),linear-gradient(135deg,#20231f,#111613 60%,#0b100f)!important;border:1px solid #3a4138!important;border-radius:25px!important;box-shadow:0 20px 48px #0006!important}
.sn-v2 .sn-hero h2,.sn-v3-premium .sn-hero h2,.sn-food-hero h2,.sn-step-hero h2{color:#fff8ed!important}
.sn-v2 .sn-kicker,.sn-v3-premium .sn-kicker,.sn-food-eyebrow,.sn-step-eyebrow{color:#ff9a42!important;letter-spacing:1.7px}
.sn-v2 .sn-section,.sn-v3-premium .sn-section,.sn-step-panel{background:linear-gradient(145deg,#1b211d,#111613)!important;border:1px solid #343d35!important;border-radius:20px!important;box-shadow:0 12px 28px #0004!important}
.sn-v2 .sn-section h3,.sn-v3-premium .sn-section h3,.sn-food-section-head h3{color:#fff5e8!important}
.sn-v3-premium .sn-section h3:before{background:linear-gradient(#ffb15c,#f36b18)!important;box-shadow:0 0 13px #ff7b3040!important}
.sn-v2 .sn-choice{background:linear-gradient(145deg,#202720,#151a16)!important;border:1px solid #3b463c!important;border-radius:17px!important;color:#fff5e8!important}
.sn-v2 .sn-choice small{color:#b9c2b7!important}
.sn-v2 .btn,.sn-v3-premium .btn,.sn-food-studio .btn,.sn-step-studio .btn{border-radius:13px!important;font-weight:800!important}
.sn-v2 .btn:not(.secondary),.sn-v3-premium .btn:not(.secondary),.sn-food-studio .btn:not(.secondary),.sn-step-studio .btn:not(.secondary){background:linear-gradient(135deg,#ff9a3d,#f26a13)!important;color:#17130e!important;border:0!important;box-shadow:0 8px 20px #f26a1328!important}
.sn-v2 .btn.secondary,.sn-v3-premium .btn.secondary,.sn-food-studio .btn.secondary,.sn-step-studio .btn.secondary{background:#202820!important;border:1px solid #465348!important;color:#f4eee4!important}
.sn-v3-premium .sn-v3-meal,.sn-food-studio .sn-food-meal{background:linear-gradient(145deg,#202820,#131a16)!important;border:1px solid #465044!important;border-radius:20px!important}
.sn-v3-premium .sn-v3-meal:before{background:linear-gradient(#ffad52,#ed6417)!important}
.sn-v3-premium .sn-v3-kpi,.sn-v3-premium .sn-v3-mini-stat,.sn-v3-premium .sn-v3-analytics-card,.sn-food-summary>div,.sn-step-stats article{background:linear-gradient(145deg,#202820,#121814)!important;border:1px solid #3d493e!important;border-radius:16px!important}
.sn-v3-premium .sn-v3-kpi strong,.sn-v3-premium .sn-v3-mini-stat b,.sn-v3-premium .sn-v3-time strong{color:#ffad52!important}
.sn-v3-premium .sn-v3-detail,.sn-v3-premium .sn-v3-time,.sn-v3-premium .sn-v3-note,.sn-v3-premium .sn-v3-search{background:#141b16!important;border-color:#3b473c!important}
.sn-v3-premium .sn-v3-detail b{color:#ffad52!important}
.sn-v3-premium .sn-v3-chip{background:#2a2a20!important;border-color:#63503b!important;color:#ffe0bb!important}
.sn-v3-premium .sn-v3-day{background:#171e19!important;border-color:#3c473d!important;color:#eee9df!important}
.sn-v3-premium .sn-v3-day.active{background:#4a2b18!important;border-color:#ff9a42!important;box-shadow:0 0 0 2px #ff9a4225!important}
.sn-v3-premium .sn-v3-bar{background:linear-gradient(180deg,#ffad52,#ed6417)!important}
.sn-v3-premium .sn-v3-food-art{background:radial-gradient(ellipse at center,#57412a,#20271e 65%,#121814)!important;border-color:#5a4b37!important}
.sn-v3-premium .sn-v3-savefood{background:#29261e!important;border-color:#765332!important;color:#ffd4a5!important}
.sn-v3-premium .sn-v3-empty,.sn-v3-muted{color:#b9c2b7!important}
.sn-v7-dashboard{display:grid;gap:15px;margin:12px 0 26px}
.sn-v7-welcome{position:relative;overflow:hidden;padding:23px;border-radius:24px;background:radial-gradient(circle at 85% 5%,#ff7a1833,transparent 32%),linear-gradient(130deg,#252820,#111612 70%);border:1px solid #44493a}
.sn-v7-eyebrow{font-size:10px;letter-spacing:2px;font-weight:900;color:#ff9a42}
.sn-v7-welcome h2{font-size:clamp(25px,5vw,35px);margin:10px 0 7px;color:#fff8ee}
.sn-v7-welcome p{font-size:13px;line-height:1.9;color:#c5c9bd;max-width:620px;margin:0}
.sn-v7-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.sn-v7-stat{padding:14px;border:1px solid #3a453a;border-radius:16px;background:linear-gradient(145deg,#202720,#131914);min-width:0}
.sn-v7-stat small{display:block;color:#aeb8aa;font-size:10px}
.sn-v7-stat b{display:block;color:#ff9b43;font-size:clamp(17px,3vw,23px);margin-top:5px;overflow-wrap:anywhere}
.sn-v7-section-title{display:flex;align-items:end;justify-content:space-between;gap:8px;margin:7px 2px 0}
.sn-v7-section-title h3{margin:0;color:#fff4e6;font-size:16px}
.sn-v7-section-title span{font-size:10px;color:#aab4a7}
.sn-v7-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sn-v7-action{min-height:116px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:9px;padding:15px;text-align:right;border-radius:18px;border:1px solid #3c493c;background:linear-gradient(145deg,#202820,#121914);color:#f8f3e9;cursor:pointer}
.sn-v7-action:active{transform:scale(.985)}
.sn-v7-action .sn-v7-icon{width:35px;height:35px;display:grid;place-items:center;border-radius:11px;background:#3b2b1c;color:#ffad52;font-size:19px}
.sn-v7-action b{font-size:14px}
.sn-v7-action small{font-size:10px;line-height:1.6;color:#aeb9ac}
.sn-v7-action.primary{background:linear-gradient(145deg,#482a17,#251b14);border-color:#a45d2c}
.sn-v7-action.primary .sn-v7-icon{background:#f47a20;color:#17130e}
.sn-v7-wide{grid-column:1/-1;min-height:88px;flex-direction:row;align-items:center}
.sn-v7-wide>span:last-child{flex:1}
.sn-v7-footnote{padding:13px 15px;border:1px solid #4b4435;border-radius:15px;background:#211f18;color:#cfc6b6;font-size:11px;line-height:1.9}
@media(max-width:520px){.sn-v7-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.sn-v7-stat{padding:11px 8px}.sn-v7-stat small{font-size:9px}.sn-v7-actions{gap:8px}.sn-v7-action{min-height:112px;padding:12px}.sn-v7-action b{font-size:12px}.sn-v7-action small{font-size:9px}.sn-v7-welcome{padding:19px}.sn-v7-wide{min-height:78px}}
@media(min-width:760px){.sn-v7-actions{grid-template-columns:repeat(3,minmax(0,1fr))}.sn-v7-action.primary{grid-row:span 2;min-height:238px}.sn-v7-wide{grid-column:auto;min-height:116px;flex-direction:column;align-items:flex-start}}
`;
document.head.appendChild(css);
function dashboard(root){
 const oldStats=[...root.querySelectorAll('.sn-stat')].map(x=>({label:x.querySelector('small')?.textContent||'',value:x.querySelector('b')?.textContent||''}));
 const meals=oldStats.find(x=>x.label.includes('وجبات'))?.value||'—';
 const water=oldStats.find(x=>x.label.includes('المياه'))?.value||'—';
 root.innerHTML=`<div class="sn-wrap sn-v2 sn-v7-dashboard">
 <section class="sn-v7-welcome"><span class="sn-v7-eyebrow">LIFE CHAMPIONSHIP · SMART NUTRITION</span><h2>غذاؤك… بتنظيم أذكى.</h2><p>مساحة واحدة لاقتراحات الوجبات، مكتبة الطعام، متابعة المياه والنشاط، وملف تفضيلاتك. اختيارات مرنة من غير أهداف صحية مفروضة.</p></section>
 <div class="sn-v7-summary"><article class="sn-v7-stat"><small>وجبات مسجلة اليوم</small><b>${meals}</b></article><article class="sn-v7-stat"><small>المياه المسجلة</small><b>${water}</b></article><article class="sn-v7-stat"><small>التخصيص</small><b>ذكي</b></article></div>
 <div class="sn-v7-section-title"><h3>مساحة التغذية</h3><span>SMART TOOLS</span></div>
 <div class="sn-v7-actions">
 <button class="sn-v7-action primary" data-sn-v7="smart-meals"><span class="sn-v7-icon">🥗</span><b>الوجبات الذكية</b><small>اقتراحات وبدائل ووصفات وخطة أسبوعية تراعي تفضيلاتك.</small></button>
 <button class="sn-v7-action" data-sn-v7="library"><span class="sn-v7-icon">🍲</span><b>مكتبة الطعام</b><small>ابحث عن أطعمة ومكونات ووصفات.</small></button>
 <button class="sn-v7-action" data-sn-v7="smart-water"><span class="sn-v7-icon">💧</span><b>متابعة المياه</b><small>سجل ما شربته وتابع نمطك بمرونة.</small></button>
 <button class="sn-v7-action" data-sn-v7="smart-activity"><span class="sn-v7-icon">🚶</span><b>النشاط والحركة</b><small>سجل الخطوات والأفكار المناسبة ليومك.</small></button>
 <button class="sn-v7-action" data-sn-v7="profile"><span class="sn-v7-icon">👤</span><b>ملفي ومعاييري</b><small>تفضيلات الطعام والحساسية والروتين.</small></button>
 <button class="sn-v7-action" data-sn-v7="inbody"><span class="sn-v7-icon">📊</span><b>سجل InBody</b><small>احفظ التقارير واعرض التغيرات الوصفية.</small></button>
 <button class="sn-v7-action sn-v7-wide" data-sn-v7="plan"><span class="sn-v7-icon">🧑‍⚕️</span><span><b>تعليمات المختص</b><small>اعرض التعليمات التي أدخلها المختص كما هي.</small></span></button>
 </div>
 <div class="sn-v7-footnote">البيانات الصحية لا تُستخدم لاشتقاق سعرات أو أهداف وزن أو كميات ماء أو خطوات. أي تعليمات علاجية أو كميات خاصة تُعرض فقط كما يضيفها مختص مؤهل.</div>
 </div>`;
}
const previous=window.renderNutritionV2;
if(typeof previous==='function')window.renderNutritionV2=function(root,d,p){
 const result=previous.apply(this,arguments);
 try{if(root&&root.querySelector('.sn-card-grid'))dashboard(root)}catch(e){console.warn('Smart Nutrition V7 dashboard',e)}
 return result;
};
document.addEventListener('click',function(ev){
 const btn=ev.target?.closest?.('[data-sn-v7]');
 if(!btn)return;
 ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation?.();
 const route=btn.getAttribute('data-sn-v7');
 if(typeof window.snV3Open==='function')window.snV3Open(route);
},true);
})();