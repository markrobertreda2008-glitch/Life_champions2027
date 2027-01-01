/* SMART NUTRITION V4 — focused UX and tracking corrections. Beta only. */
(function(){
'use strict';
if(window.__LC_SMART_NUTRITION_V4__)return;
window.__LC_SMART_NUTRITION_V4__=true;
const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const notify=(message)=>{if(typeof toast==='function')toast(message);else console.info(message)};
const style=document.createElement('style');
style.id='lc-sn-v4-style';
style.textContent=`
.sn-v3-premium,.lc-food-engine,.sn-step-studio{max-width:1040px!important;margin-inline:auto!important;padding:8px 0 38px!important;gap:18px!important}
.sn-v3-premium .sn-hero,.lc-food-engine .sn-hero,.sn-step-hero{border-radius:26px!important;padding:clamp(20px,4vw,34px)!important;background:radial-gradient(ellipse at 88% 0%,#d4ef9c25,transparent 35%),linear-gradient(135deg,#25463f,#142e34 58%,#10232d)!important;border:1px solid #526f61!important;box-shadow:0 20px 48px #0004!important}
.sn-v3-premium .sn-section,.lc-food-engine .sn-section,.sn-step-panel{border-radius:22px!important;padding:clamp(15px,3vw,23px)!important;background:linear-gradient(145deg,#172f32,#10232b)!important;border:1px solid #35534c!important;box-shadow:0 12px 30px #0002!important}
.sn-v3-premium .sn-section h3,.sn-step-panel h3{font-size:clamp(16px,2vw,19px)!important;letter-spacing:.1px}
.sn-v3-premium .btn,.lc-food-engine .btn,.sn-step-studio .btn{border-radius:13px!important;min-height:42px;font-weight:800}
.sn-v3-premium .btn:not(.secondary),.lc-food-engine .btn:not(.secondary){background:linear-gradient(135deg,#d5efa1,#9dce8b)!important;color:#142c28!important;border:0!important}
.sn-v3-premium .btn.secondary,.lc-food-engine .btn.secondary{background:#1c3939!important;border:1px solid #4a695b!important;color:#e2ecdf!important}
.sn-v3-kpi,.sn-step-stats article,.sn-v3-item,.sn-step-log,.sn-step-idea{border-radius:16px!important}
.sn-step-today{border-radius:22px!important;background:linear-gradient(145deg,#25463d,#132d32)!important;border:1px solid #527361!important}
.sn-step-panel{margin:0 0 14px}
.sn-step-entry input{min-height:44px;border-radius:12px}
.lc-food-card,.lc-food-item{border-radius:18px!important;padding:15px!important}
.lc-food-week{gap:7px!important}
.lc-food-day{min-height:62px;border-radius:13px!important}
@media(max-width:560px){.sn-v3-actions{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}.sn-v3-actions .btn{width:100%;font-size:12px;padding:9px 7px!important}.sn-v3-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.lc-food-week{gap:4px!important}.lc-food-day{min-height:56px;font-size:10px}}
`;
document.head.appendChild(style);

/* Treat each manual step entry as the device's current daily total, not an additive session.
   This prevents double-counting when users enter a cumulative phone/watch reading more than once. */
window.snV3LogSteps=function(){
 const input=document.getElementById('sn3-step-count');
 const value=Number(input&&input.value);
 if(!Number.isInteger(value)||value<=0||value>100000)return notify('أدخل إجمالي خطوات صحيحًا كما يظهر في جهازك.');
 if(typeof state==='undefined'||!state||!state.nutrition)return notify('تعذر الوصول إلى سجل النشاط.');
 const n=state.nutrition;
 if(!Array.isArray(n.stepLogs))n.stepLogs=[];
 const date=dateKey();
 const previous=n.stepLogs.slice();
 const record={id:'sl_total_'+Date.now().toString(36),date,time:new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}),steps:value,source:'manual-daily-total'};
 n.stepLogs=n.stepLogs.filter(x=>x.date!==date);
 n.stepLogs.push(record);
 if(typeof save!=='function'||save()===false){n.stepLogs=previous;return notify('تعذر حفظ قراءة الخطوات.')}
 if(typeof render==='function')render();
 notify('تم تحديث إجمالي خطوات اليوم دون تكرار القراءات.');
};

/* Optional in-page reminders. These are deliberately not presented as background/push reminders:
   the browser page must remain open, and the user grants notification permission. */
let reminderTimer=null;
function stopReminder(){if(reminderTimer){clearInterval(reminderTimer);reminderTimer=null}}
function reminderState(){if(typeof state==='undefined'||!state||!state.nutrition)return null;const n=state.nutrition;if(!n.hydrationReminder||typeof n.hydrationReminder!=='object')n.hydrationReminder={enabled:false,minutes:60};return n.hydrationReminder}
function startReminder(){
 stopReminder();
 const cfg=reminderState();
 if(!cfg||!cfg.enabled||!('Notification'in window)||Notification.permission!=='granted')return;
 const minutes=Math.max(30,Math.min(180,Number(cfg.minutes)||60));
 reminderTimer=setInterval(()=>{if(document.visibilityState!=='visible')return;try{new Notification('تذكير لطيف بالمياه',{body:'لو حابب، خذ استراحة وتحقق إذا كنت محتاج تشرب مياه.' ,tag:'lc-hydration-reminder'})}catch(e){}},minutes*60*1000);
}
window.snV4ToggleHydrationReminder=async function(){
 const cfg=reminderState();if(!cfg)return notify('تعذر الوصول إلى إعدادات الترطيب.');
 if(!('Notification'in window))return notify('المتصفح لا يدعم إشعارات النظام.');
 if(!cfg.enabled){
  let permission=Notification.permission;
  if(permission==='default')permission=await Notification.requestPermission();
  if(permission!=='granted')return notify('لم يتم منح إذن الإشعارات؛ يمكنك متابعة التسجيل دون تذكيرات.');
  cfg.enabled=true;
 }else cfg.enabled=false;
 if(typeof save==='function')save();
 startReminder();
 const root=document.querySelector('.sn-v3-premium');
 if(root&&typeof render==='function')render();
 setTimeout(addReminderPanel,100);
 notify(cfg.enabled?'تم تشغيل التذكير أثناء فتح التطبيق.':'تم إيقاف التذكير.');
};
window.snV4ReminderInterval=function(value){
 const cfg=reminderState();if(!cfg)return;
 cfg.minutes=Math.max(30,Math.min(180,Number(value)||60));
 if(typeof save==='function')save();
 startReminder();
};
function addReminderPanel(){
 const root=document.querySelector('.sn-v3-premium');
 if(!root||!root.textContent.includes('مركز متابعة المياه')||root.querySelector('.sn-v4-reminders'))return;
 const cfg=reminderState();if(!cfg)return;
 const section=document.createElement('section');
 section.className='sn-section sn-v4-reminders';
 section.innerHTML='<h3>تذكيرات اختيارية</h3><p class="sn-v3-muted">تعمل التذكيرات ما دامت صفحة التطبيق مفتوحة وظاهرة. لا تعمل في الخلفية بعد إغلاق الصفحة.</p><label class="sn-v3-field">الفاصل بين التذكيرات<select id="sn-v4-reminder-minutes"><option value="30">كل 30 دقيقة</option><option value="60">كل ساعة</option><option value="90">كل ساعة ونصف</option><option value="120">كل ساعتين</option><option value="180">كل 3 ساعات</option></select></label><button class="btn '+(cfg.enabled?'secondary':'')+'" type="button" onclick="snV4ToggleHydrationReminder()">'+(cfg.enabled?'إيقاف التذكيرات':'تفعيل التذكيرات')+'</button>';
 root.appendChild(section);
 const select=section.querySelector('select');select.value=String(cfg.minutes||60);select.addEventListener('change',()=>snV4ReminderInterval(select.value));
}
const previousOpen=window.snV3Open;
if(typeof previousOpen==='function')window.snV3Open=function(which){const result=previousOpen(which);if(which==='water')setTimeout(addReminderPanel,120);return result};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')startReminder();else stopReminder()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startReminder,{once:true});else startReminder();
})();