/* SMART NUTRITION V8 — rebuilt nutrition workspace, Beta only.
   Rule-based, account-scoped UI. No AI, no automatic therapeutic prescriptions,
   no calorie/weight targets, and no InBody-derived medical recommendations. */
(function(){
'use strict';
if(window.__LC_SMART_NUTRITION_V8__)return;
window.__LC_SMART_NUTRITION_V8__=true;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const n=()=>{if(!state.nutrition)state.nutrition={};const x=state.nutrition;if(!x.personalization)x.personalization={};if(!Array.isArray(x.inbodyRecords))x.inbodyRecords=[];if(!Array.isArray(x.clinicianPlans))x.clinicianPlans=[];if(!Array.isArray(x.foodDiary))x.foodDiary=[];if(!Array.isArray(x.customFoods))x.customFoods=[];if(!Array.isArray(x.foodFavorites))x.foodFavorites=[];return x};
const persist=()=>{try{return typeof save==='function'&&save()!==false}catch(e){return false}};
const notify=m=>{if(typeof toast==='function')toast(m)};
let page='home',query='',category='الكل';
const foodTypes=['فطار','غداء','عشاء','وجبة خفيفة'];
const fields=[
 ['height','الطول','سم'],['weight','الوزن','كجم'],['bmi','BMI كما في التقرير',''],['fat','نسبة الدهون','%'],['bodyFatMass','كتلة الدهون','كجم'],['fatFreeMass','الكتلة الخالية من الدهون','كجم'],['smm','كتلة العضلات الهيكلية','كجم'],['slm','كتلة الجسم اللينة','كجم'],['protein','البروتين','كجم'],['minerals','المعادن','كجم'],['tbw','ماء الجسم الكلي','لتر'],['icw','الماء داخل الخلايا','لتر'],['ecw','الماء خارج الخلايا','لتر'],['ecwTbw','ECW/TBW',''],['visceral','مستوى الدهون الحشوية',''],['whr','WHR',''],['bmr','BMR كما في التقرير',''],['phaseAngle','زاوية الطور','درجة']
];
function style(){
 if($('sn-v8-style'))return;
 const s=document.createElement('style');s.id='sn-v8-style';s.textContent=`
.sn8{max-width:1120px;margin:0 auto;padding:5px 0 36px;display:grid;gap:16px;color:#f4f5f0}
.sn8-hero{position:relative;overflow:hidden;border:1px solid #4a5142;border-radius:24px;padding:clamp(20px,4vw,32px);background:radial-gradient(ellipse at 90% 0%,#f18b3024,transparent 38%),linear-gradient(135deg,#252a22,#141a16 65%,#101512)}
.sn8-eyebrow{color:#ffad60;font-size:10px;font-weight:900;letter-spacing:2px}
.sn8-hero h2{font-size:clamp(25px,4vw,36px);margin:9px 0;color:#fff8ed}
.sn8-hero p{color:#c4c9bd;line-height:1.9;margin:0;max-width:700px;font-size:13px}
.sn8-section{border:1px solid #343e35;border-radius:19px;padding:clamp(14px,2.5vw,21px);background:linear-gradient(145deg,#1b211c,#111713)}
.sn8-section h3{margin:0 0 12px;color:#fff5e8;font-size:16px}
.sn8-muted{font-size:11px;color:#adb8aa;line-height:1.9}
.sn8-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sn8-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.sn8-stat{padding:13px;border:1px solid #3b4539;border-radius:14px;background:#141b16;min-width:0}
.sn8-stat small{display:block;color:#aeb9aa;font-size:10px}.sn8-stat b{display:block;color:#ffad60;font-size:22px;margin-top:5px;overflow-wrap:anywhere}
.sn8-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.sn8-action{min-height:115px;text-align:right;display:flex;flex-direction:column;align-items:flex-start;gap:7px;padding:15px;border:1px solid #414a3d;border-radius:16px;background:linear-gradient(145deg,#232a22,#151b16);color:#f6f3e9;cursor:pointer}
.sn8-action:hover{border-color:#ffad60}.sn8-action i{font-style:normal;font-size:22px}.sn8-action b{font-size:14px}.sn8-action small{font-size:10px;line-height:1.7;color:#b8c2b4}
.sn8-btn{border:1px solid #6b563d;background:linear-gradient(135deg,#ffad60,#e77a2b);color:#20170f;border-radius:11px;padding:10px 14px;font-weight:900;cursor:pointer}
.sn8-btn.alt{background:#222b23;border-color:#4b594a;color:#f0f2e9}.sn8-btn.warn{background:#33241d;border-color:#76513a;color:#ffd1aa}
.sn8-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.sn8-field{display:grid;gap:6px;font-size:12px;color:#c5cebf;font-weight:700}
.sn8-field input,.sn8-field select,.sn8-field textarea{width:100%;min-width:0;border:1px solid #3c4a3d;border-radius:10px;padding:10px;background:#0e1511;color:#f5f5ef;font:inherit}
.sn8-field textarea{min-height:78px;resize:vertical}
.sn8-card{padding:13px;border:1px solid #3b473b;border-radius:14px;background:#141c17;margin:8px 0}
.sn8-card b{color:#f8f0e4}.sn8-card p{font-size:12px;line-height:1.8;color:#bdc8b9;margin:6px 0}
.sn8-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.sn8-chip{display:inline-block;padding:5px 9px;margin:3px;border-radius:30px;background:#293326;border:1px solid #4a5944;color:#d8e5ca;font-size:10px}
.sn8-empty{padding:22px;text-align:center;border:1px dashed #4b5948;border-radius:14px;color:#adb8aa;font-size:12px}
.sn8-table{width:100%;border-collapse:collapse;font-size:12px}.sn8-table td,.sn8-table th{padding:9px 7px;border-bottom:1px solid #303b31;text-align:right}.sn8-table th{color:#ffbd7c}
@media(max-width:720px){.sn8-actions{grid-template-columns:repeat(2,minmax(0,1fr))}.sn8-stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:520px){.sn8-grid{grid-template-columns:1fr}.sn8-action{min-height:105px;padding:12px}.sn8-action b{font-size:12px}.sn8-action small{font-size:9px}.sn8-stat{padding:10px 7px}.sn8-stat small{font-size:9px}.sn8-stat b{font-size:17px}}
`;document.head.appendChild(s)
}
function shell(title,desc,content){return '<div class="sn8"><section class="sn8-hero"><span class="sn8-eyebrow">LIFE CHAMPIONSHIP · SMART NUTRITION</span><h2>'+title+'</h2><p>'+desc+'</p></section>'+content+'</div>'}
function back(){return '<div class="sn8-toolbar"><button class="sn8-btn alt" onclick="snV8Open(\'home\')">← لوحة التغذية</button></div>'}
function dashboard(root){
 const x=n(),p=x.personalization,day=today(),logs=x.foodDiary.filter(z=>z.date===day),inbody=x.inbodyRecords.length,health=String(p.healthConditions||'').trim(),last=x.inbodyRecords.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
 root.innerHTML=shell('نظام تغذية متكامل','ملفك الغذائي، سجل InBody، مكتبة الطعام، سجل الوجبات، ومعلومات غذائية منظمة في مكان واحد.',`
 <div class="sn8-stats"><article class="sn8-stat"><small>تسجيلات الطعام اليوم</small><b>${logs.length}</b></article><article class="sn8-stat"><small>تقارير InBody</small><b>${inbody}</b></article><article class="sn8-stat"><small>ملف التفضيلات</small><b>${p.updatedAt?'مكتمل':'غير مكتمل'}</b></article></div>
 <section class="sn8-section"><div class="sn8-row"><h3>مساحة التغذية</h3><span class="sn8-muted">نظام قواعد وبيانات — بدون AI</span></div><div class="sn8-actions">
 <button class="sn8-action" onclick="snV8Open('profile')"><i>👤</i><b>ملفي الغذائي والصحي</b><small>التفضيلات والحساسية والحالات الصحية والقيود.</small></button>
 <button class="sn8-action" onclick="snV8Open('inbody')"><i>📊</i><b>سجل InBody</b><small>حفظ بيانات التقرير والتفاصيل والمقارنات الوصفية.</small></button>
 <button class="sn8-action" onclick="snV8Open('library')"><i>🥑</i><b>قاعدة بيانات الطعام</b><small>بحث وتصنيفات ومكونات ومعلومات غذائية متاحة.</small></button>
 <button class="sn8-action" onclick="snV8Open('diary')"><i>📔</i><b>سجل الطعام اليومي</b><small>تسجيل الوجبات والأطعمة والكميات المدخلة.</small></button>
 <button class="sn8-action" onclick="snV8Open('meals')"><i>🍽️</i><b>اقتراحات الوجبات</b><small>أفكار عامة من المكتبة وفق التفضيلات والقيود.</small></button>
 <button class="sn8-action" onclick="snV8Open('clinician')"><i>🧑‍⚕️</i><b>خطة الأخصائي</b><small>حفظ تعليمات المختص ومواعيد المتابعة كما هي.</small></button>
 </div></section>
 <section class="sn8-section"><h3>ملخص ملفك</h3><p class="sn8-muted">آخر تقرير InBody: ${last?esc(last.date):'لم تتم إضافة تقرير بعد'}.</p><p class="sn8-muted">${health?'تم تسجيل حالة صحية؛ الاقتراحات العامة متوقفة لحين مراجعة القيود مع مختص.':'أضف بياناتك الصحية والتفضيلات لتطبيق فلاتر الطعام المناسبة.'}</p><button class="sn8-btn alt" onclick="snV8Open('profile')">مراجعة الملف</button></section>
 <p class="sn8-muted">مهم: InBody للعرض والمتابعة الوصفية فقط، ولا ينشئ تشخيصًا أو أهداف وزن أو سعرات أو كميات علاجية. الخطط العلاجية يحددها مختص مؤهل.</p>`);
}
function profile(root){
 const p=n().personalization;
 const f=(id,label,value='',type='text')=>'<label class="sn8-field">'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'"></label>';
 const a=(id,label,value='')=>'<label class="sn8-field">'+label+'<textarea id="'+id+'">'+esc(value)+'</textarea></label>';
 root.innerHTML=shell('ملفي الغذائي والصحي','أدخل المعلومات التي تساعد التطبيق على تنظيم المكتبة وتصفية الأطعمة. المعلومات الصحية لا تُستخدم للتشخيص أو وصف علاج.',back()+`
 <section class="sn8-section"><h3>المعلومات الأساسية</h3><div class="sn8-grid">${f('sn8-age','العمر',p.age||'','number')}${f('sn8-activity','طبيعة النشاط اليومي',p.activity||'')}${f('sn8-pattern','نمط الطعام المفضل',p.pattern||'')}${f('sn8-cuisine','المطبخ المفضل',p.cuisine||'')}${f('sn8-meal-count','عدد الوجبات المعتاد',p.count||'')}${f('sn8-budget','تفضيل الميزانية',p.budget||'')}</div></section>
 <section class="sn8-section"><h3>التفضيلات والقيود</h3><div class="sn8-grid">${a('sn8-fav','الأطعمة المفضلة',p.fav||'')}${a('sn8-dislike','الأطعمة غير المفضلة',p.dislike||'')}${a('sn8-allergy','الحساسية الغذائية (اكتب كل حساسية بوضوح)',p.allergy||'')}${a('sn8-avoid','أطعمة يجب تجنبها',p.avoid||'')}${a('sn8-restrictions','قيود أو تفضيلات غذائية أخرى',p.restrictions||'')}${a('sn8-notes','ملاحظات إضافية',p.healthNotes||'')}</div></section>
 <section class="sn8-section"><h3>الاستبيان الصحي</h3><p class="sn8-muted">اذكر الحالات التي تم تشخيصها من مختص، وأي تعليمات غذائية أو دوائية معروفة. لا تدخل بيانات لا تعرفها أو تخمّن التشخيص.</p><div class="sn8-grid">${a('sn8-conditions','حالات صحية أو أمراض مشخصة',p.healthConditions||'')}${a('sn8-medications','أدوية أو تعليمات مرتبطة بالطعام (اختياري)',p.medications||'')}${a('sn8-clinician','تعليمات أو قيود أكدها الطبيب/الأخصائي',p.clinicianRestrictions||'')}${a('sn8-health-contact','هل توجد تعليمات تحتاج مراجعة؟ اكتب ملاحظتك',p.healthReviewNote||'')}</div><p class="sn8-muted">عند تسجيل حالة صحية أو دواء، تتوقف اقتراحات الوجبات العامة حتى يراجع مختص القيود المناسبة. لا يمكن لمربع تأكيد داخل التطبيق اعتماد نظام علاجي.</p></section>
 <section class="sn8-section"><h3>حفظ الملف</h3><button class="sn8-btn" onclick="snV8SaveProfile()">حفظ التفضيلات والبيانات الصحية</button></section>`);
}
function saveProfile(){
 const x=n(),p={age:$('sn8-age').value,activity:$('sn8-activity').value,pattern:$('sn8-pattern').value,cuisine:$('sn8-cuisine').value,count:$('sn8-meal-count').value,budget:$('sn8-budget').value,fav:$('sn8-fav').value,dislike:$('sn8-dislike').value,allergy:$('sn8-allergy').value,avoid:$('sn8-avoid').value,restrictions:$('sn8-restrictions').value,healthNotes:$('sn8-notes').value,healthConditions:$('sn8-conditions').value,medications:$('sn8-medications').value,clinicianRestrictions:$('sn8-clinician').value,healthReviewNote:$('sn8-health-contact').value,healthReviewed:false,updatedAt:new Date().toISOString()};
 if(p.age&&(!Number.isFinite(Number(p.age))||Number(p.age)<1||Number(p.age)>120)){notify('راجع العمر المدخل.');return}
 const old=x.personalization;x.personalization=p;if(!persist()){x.personalization=old;notify('تعذر الحفظ.');return}notify('تم حفظ الملف الغذائي');render();
}
function inbody(root){
 const x=n(),rows=x.inbodyRecords.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const input=(id,label,type='number')=>'<label class="sn8-field">'+label+'<input id="'+id+'" type="'+type+'" '+(type==='number'?'step="any"':'')+'></label>';
 const row=r=>'<article class="sn8-card"><div class="sn8-row"><b>'+esc(r.date||'بدون تاريخ')+'</b><button class="sn8-btn warn" onclick="snV8DeleteInbody(\''+esc(r.id)+'\')">حذف</button></div><p>الطول: '+esc(r.height||'—')+' سم · الوزن: '+esc(r.weight||'—')+' كجم · نسبة الدهون: '+esc(r.fat||'—')+'%</p><p>كتلة العضلات الهيكلية: '+esc(r.smm||'—')+' كجم · ماء الجسم الكلي: '+esc(r.tbw||'—')+' لتر</p><details><summary>كل مؤشرات التقرير</summary><p>'+fields.map(z=>esc(z[1])+': '+esc(r[z[0]]||'—')+' '+esc(z[2])).join(' · ')+'</p><p>تفاصيل القطاعات: '+esc(r.segmental||'—')+'</p><p>الممانعة: '+esc(r.impedance||'—')+'</p><p>بيانات الجهاز: '+esc(r.device||'—')+'</p><p>ملاحظات: '+esc(r.notes||'—')+'</p><p>بيانات إضافية: '+esc(r.other||'—')+'</p></details></article>';
 root.innerHTML=shell('سجل InBody','احفظ البيانات كما تظهر في التقرير، بما فيها المؤشرات التفصيلية والقطاعات والممانعة عندما تكون متاحة في جهازك.',back()+`
 <section class="sn8-section"><h3>إضافة تقرير</h3><div class="sn8-grid">${input('sn8-ib-date','تاريخ القياس','date')}${input('sn8-ib-device','نوع الجهاز / الموديل','text')}${fields.map(z=>input('sn8-ib-'+z[0],z[1]+' ('+z[2]+')')).join('')}</div>
 <details><summary>تحليل القطاعات والممانعة</summary><div class="sn8-grid"><label class="sn8-field">تحليل الذراع اليمنى واليسرى والجذع والساقين<textarea id="sn8-ib-segmental" placeholder="انقل القيم كما تظهر في التقرير، مع الوحدات."></textarea></label><label class="sn8-field">قيم الممانعة حسب القطاع والتردد<textarea id="sn8-ib-impedance" placeholder="أدخل القيم كما وردت في التقرير."></textarea></label></div></details>
 <label class="sn8-field">مؤشرات أخرى / بيانات إضافية<textarea id="sn8-ib-other"></textarea></label><label class="sn8-field">ملاحظات<textarea id="sn8-ib-notes"></textarea></label><button class="sn8-btn" onclick="snV8AddInbody()">حفظ التقرير</button></section>
 <section class="sn8-section"><h3>التقارير المحفوظة (${rows.length})</h3>${rows.length?rows.map(row).join(''):'<div class="sn8-empty">لا توجد تقارير محفوظة حتى الآن.</div>'}</section>
 <p class="sn8-muted">لا يفسر التطبيق النتائج طبيًا ولا يحولها إلى أهداف وزن أو سعرات أو حصص غذائية. تختلف الحقول حسب طراز الجهاز؛ استخدم خانة البيانات الإضافية عند اختلاف التقرير.</p>`);
}
function addInbody(){
 const x=n(),v=id=>$(id)?.value?.trim()||'',date=v('sn8-ib-date');if(!date){notify('أدخل تاريخ القياس.');return}
 const r={id:'ib8_'+Date.now().toString(36),date,device:v('sn8-ib-device'),segmental:v('sn8-ib-segmental'),impedance:v('sn8-ib-impedance'),other:v('sn8-ib-other'),notes:v('sn8-ib-notes')};
 fields.forEach(z=>r[z[0]]=v('sn8-ib-'+z[0]));
 x.inbodyRecords.push(r);if(!persist()){x.inbodyRecords.pop();notify('تعذر حفظ التقرير.');return}notify('تم حفظ تقرير InBody');render();
}
function deleteInbody(id){const x=n(),old=x.inbodyRecords;x.inbodyRecords=old.filter(r=>r.id!==id);if(!persist()){x.inbodyRecords=old;notify('تعذر الحذف.');return}render()}
function library(root){
 const x=n(),catalog=window.LC_FOOD_CATALOG,foods=[...(catalog?.foods||[]),...x.customFoods],term=query.trim().toLocaleLowerCase('ar');
 const categories=['الكل',...new Set(foods.map(f=>f.cat||'أخرى'))];
 const visible=foods.filter(f=>(category==='الكل'||(f.cat||'أخرى')===category)&&(!term||[f.name,f.cat,f.highlights,f.note,(f.allergens||[]).join(' ')].join(' ').toLocaleLowerCase('ar').includes(term)));
 const cards=visible.map(f=>'<article class="sn8-card"><div class="sn8-row"><b>'+esc(f.name)+'</b><button class="sn8-btn alt" onclick="snV8ToggleFavorite(\''+esc(f.id)+'\')">'+(x.foodFavorites.includes(f.id)?'★ محفوظ':'☆ حفظ')+'</button></div><span class="sn8-chip">'+esc(f.cat||'طعام')+'</span><p>'+esc(f.highlights||f.note||'لا توجد معلومات وصفية إضافية موثقة لهذا العنصر.')+'</p><p>مسببات الحساسية المسجلة: '+esc((f.allergens||[]).join('، ')||'لا توجد بيانات مسجلة')+'</p><button class="sn8-btn" onclick="snV8AddDiary(\''+esc(f.id)+'\')">إضافة إلى سجل الطعام</button></article>').join('');
 root.innerHTML=shell('قاعدة بيانات الطعام','ابحث في الأطعمة والمكونات والوصفات المتاحة. لا نعرض أرقامًا غذائية غير موثقة؛ سنضيف القيم التفصيلية فقط مع مصدر ومرجع واضح.',back()+`
 <section class="sn8-section"><label class="sn8-field">البحث عن طعام<input id="sn8-search" value="${esc(query)}" placeholder="اكتب اسم الطعام أو المكون..." oninput="snV8Search(this.value)"></label><div class="sn8-toolbar">${categories.map(c=>'<button class="sn8-btn '+(category===c?'':'alt')+'" onclick="snV8Category(\''+esc(c)+'\')">'+esc(c)+'</button>').join('')}</div><p class="sn8-muted">نتائج البحث: ${visible.length}</p>${cards||'<div class="sn8-empty">لا توجد نتائج مطابقة.</div>'}</section>
 <section class="sn8-section"><h3>إضافة طعام خاص</h3><div class="sn8-grid"><label class="sn8-field">اسم الطعام<input id="sn8-custom-name"></label><label class="sn8-field">التصنيف<input id="sn8-custom-cat"></label><label class="sn8-field">مسببات الحساسية<input id="sn8-custom-allergens"></label><label class="sn8-field">معلومات غذائية من مصدر موثوق<textarea id="sn8-custom-note"></textarea></label></div><button class="sn8-btn" onclick="snV8AddCustom()">إضافة إلى مكتبتي</button></section>`);
}
function search(q){query=q;const el=$('sn8-search');const pos=el?.selectionStart;library(document.getElementById('viewContent'));const next=$('sn8-search');if(next){next.focus();try{next.setSelectionRange(pos,pos)}catch(e){}}}
function diary(root){
 const x=n(),day=today(),logs=x.foodDiary.filter(z=>z.date===day),catalog=window.LC_FOOD_CATALOG,foods=[...(catalog?.foods||[]),...x.customFoods];
 const entry=z=>'<article class="sn8-card"><div class="sn8-row"><b>'+esc(z.foodName)+'</b><button class="sn8-btn warn" onclick="snV8DeleteDiary(\''+esc(z.id)+'\')">حذف</button></div><p>'+esc(z.meal)+' · '+esc(z.amount||'الكمية غير محددة')+' · '+esc(z.time||'')+'</p><p>'+esc(z.note||'')+'</p></article>';
 root.innerHTML=shell('سجل الطعام اليومي','سجل ما تناولته ومكوناته وملاحظاتك. لا يحول التطبيق السجل إلى حكم على الطعام أو هدف رقمي.',back()+`
 <section class="sn8-section"><h3>إضافة تسجيل</h3><div class="sn8-grid"><label class="sn8-field">الطعام<select id="sn8-d-food">${foods.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('')}</select></label><label class="sn8-field">نوع الوجبة<select id="sn8-d-meal">${foodTypes.map(v=>'<option>'+v+'</option>').join('')}</select></label><label class="sn8-field">الكمية كما تريد تسجيلها<input id="sn8-d-amount" placeholder="مثال: طبق / 100 جم / كوب"></label><label class="sn8-field">الوقت<input id="sn8-d-time" type="time"></label></div><label class="sn8-field">ملاحظات<textarea id="sn8-d-note"></textarea></label><button class="sn8-btn" onclick="snV8SaveDiary()">حفظ في السجل</button></section>
 <section class="sn8-section"><h3>تسجيلات اليوم (${logs.length})</h3>${logs.length?logs.map(entry).join(''):'<div class="sn8-empty">لم تسجل أطعمة اليوم.</div>'}</section>
 <p class="sn8-muted">المقادير التي تدخلها تُحفظ كما كتبتها. لا يحسب التطبيق سعرات أو يحدد حصصًا شخصية تلقائيًا.</p>`);
}
function saveDiary(){
 const x=n(),catalog=window.LC_FOOD_CATALOG,id=$('sn8-d-food')?.value,foods=[...(catalog?.foods||[]),...x.customFoods],f=foods.find(z=>z.id===id);if(!f)return notify('اختر طعامًا من المكتبة.');
 const z={id:'fd8_'+Date.now().toString(36),date:today(),foodId:id,foodName:f.name,meal:$('sn8-d-meal').value,amount:$('sn8-d-amount').value.trim(),time:$('sn8-d-time').value,note:$('sn8-d-note').value.trim()};
 x.foodDiary.push(z);if(!persist()){x.foodDiary.pop();notify('تعذر الحفظ.');return}notify('تم حفظ التسجيل');render();
}
function deleteDiary(id){const x=n(),old=x.foodDiary;x.foodDiary=old.filter(z=>z.id!==id);if(!persist()){x.foodDiary=old;notify('تعذر الحذف.');return}render()}
function meals(root){
 const x=n(),p=x.personalization,conditions=String(p.healthConditions||'').trim(),meds=String(p.medications||'').trim();
 if(conditions||meds){root.innerHTML=shell('مراجعة صحية قبل الاقتراحات','تم تسجيل معلومات صحية أو أدوية في ملفك. لا يمكن للتطبيق استنتاج القيود المناسبة أو إنشاء نظام علاجي تلقائيًا.',back()+`<section class="sn8-section"><h3>الاقتراحات متوقفة مؤقتًا</h3><p class="sn8-muted">راجع الحالة والأدوية مع طبيب أو أخصائي تغذية مؤهل، ثم استخدم تعليماته المسجلة في قسم خطة الأخصائي. لا تضع علامة تأكيد ذاتية لتجاوز هذه الخطوة.</p><button class="sn8-btn alt" onclick="snV8Open('profile')">مراجعة الملف الصحي</button><button class="sn8-btn alt" onclick="snV8Open('clinician')">خطة الأخصائي</button></section>`);return}
 const cat=window.LC_FOOD_CATALOG;
 if(!cat){root.innerHTML=shell('اقتراحات الوجبات','مكتبة الطعام غير متاحة حاليًا.',back());return}
 root.innerHTML='<div class="sn8">'+back()+'<section class="sn8-section"><h3>اقتراحات عامة من مكتبة الطعام</h3><p class="sn8-muted">تُرتب الأفكار حسب التفضيلات والحساسية المسجلة. بيانات InBody تُعرض للمتابعة فقط ولا تستخدم لتحديد حصص أو احتياجات علاجية.</p></section></div>';
 cat.renderMeals(root,{getState:()=>n(),profile:p,inbody:null,plan:x.clinicianPlans.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0]||null,today,weekDates:()=>{const a=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()+i);a.push([d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'))}return a}});
}
function clinician(root){
 const x=n(),rows=x.clinicianPlans.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 root.innerHTML=shell('خطة الأخصائي','احفظ تعليمات مختص مؤهل كما هي، دون أن ينشئ التطبيق خطة علاجية أو يعدل الكميات من تلقاء نفسه.',back()+`
 <section class="sn8-section"><h3>إضافة تعليمات معتمدة</h3><div class="sn8-grid"><label class="sn8-field">اسم المختص<input id="sn8-c-name"></label><label class="sn8-field">التخصص<input id="sn8-c-role"></label><label class="sn8-field">تاريخ الخطة<input id="sn8-c-date" type="date"></label><label class="sn8-field">موعد المراجعة<input id="sn8-c-review" type="date"></label></div><label class="sn8-field">التعليمات كما كتبها المختص<textarea id="sn8-c-instructions"></textarea></label><label class="sn8-field">تنظيم الوجبات والكميات كما حددها المختص<textarea id="sn8-c-portions"></textarea></label><label class="sn8-field">تعليمات السوائل أو غيرها<textarea id="sn8-c-extra"></textarea></label><button class="sn8-btn" onclick="snV8SaveClinician()">حفظ التعليمات</button></section>
 <section class="sn8-section"><h3>التعليمات المحفوظة</h3>${rows.length?rows.map(z=>'<article class="sn8-card"><div class="sn8-row"><b>'+esc(z.date)+' · '+esc(z.clinician||'مختص')+'</b><button class="sn8-btn warn" onclick="snV8DeleteClinician(\''+esc(z.id)+'\')">حذف</button></div><p>'+esc(z.credential||'')+'</p><p>'+esc(z.instructions||'')+'</p><p>'+esc(z.portions||z.meals||'')+'</p><p>المراجعة: '+esc(z.review||'—')+'</p></article>').join(''):'<div class="sn8-empty">لا توجد تعليمات محفوظة.</div>'}</section>`);
}
function saveClinician(){
 const x=n(),date=$('sn8-c-date').value,instructions=$('sn8-c-instructions').value.trim();if(!date||!instructions)return notify('أدخل التاريخ والتعليمات المكتوبة من المختص.');
 const z={id:'cp8_'+Date.now().toString(36),date,clinician:$('sn8-c-name').value.trim(),credential:$('sn8-c-role').value.trim(),review:$('sn8-c-review').value, instructions,portions:$('sn8-c-portions').value.trim(),extra:$('sn8-c-extra').value.trim()};
 x.clinicianPlans.push(z);if(!persist()){x.clinicianPlans.pop();notify('تعذر الحفظ.');return}notify('تم حفظ تعليمات المختص');render();
}
function delClinician(id){const x=n(),old=x.clinicianPlans;x.clinicianPlans=old.filter(z=>z.id!==id);if(!persist()){x.clinicianPlans=old;notify('تعذر الحذف.');return}render()}
function toggleFavorite(id){const x=n(),old=x.foodFavorites.slice();x.foodFavorites=x.foodFavorites.includes(id)?x.foodFavorites.filter(v=>v!==id):[...x.foodFavorites,id];if(!persist()){x.foodFavorites=old;notify('تعذر الحفظ.');return}render()}
function addCustom(){
 const x=n(),name=$('sn8-custom-name')?.value.trim();if(!name)return notify('اكتب اسم الطعام.');
 const id='custom8_'+Date.now().toString(36),z={id,name,cat:$('sn8-custom-cat').value.trim()||'أطعمة مضافة',allergens:$('sn8-custom-allergens').value.split(/[،,]/).map(v=>v.trim()).filter(Boolean),note:$('sn8-custom-note').value.trim(),highlights:$('sn8-custom-note').value.trim()};
 x.customFoods.push(z);if(!persist()){x.customFoods.pop();notify('تعذر الحفظ.');return}query='';category='الكل';notify('تمت إضافة الطعام إلى مكتبتك');render();
}
function render(root,d,p){
 style();root=root||document.getElementById('viewContent');if(!root)return;
 const routes={home:()=>dashboard(root),profile:()=>profile(root),inbody:()=>inbody(root),library:()=>library(root),diary:()=>diary(root),meals:()=>meals(root),clinician:()=>clinician(root)};
 (routes[page]||routes.home)();
}
window.renderNutritionV2=function(root,d,p){render(root,d,p)};\nwindow.renderNutrition=function(){render(document.getElementById('viewContent'))};
window.snV8Open=function(k){page=k||'home';query='';category='الكل';render();};
window.snV8SaveProfile=saveProfile;window.snV8AddInbody=addInbody;window.snV8DeleteInbody=deleteInbody;
window.snV8Search=search;window.snV8CategoryEncoded=c=>{try{category=decodeURIComponent(c)}catch(e){category='الكل'}render()};
window.snV8ToggleFavorite=toggleFavorite;window.snV8AddCustom=addCustom;
window.snV8AddDiary=id=>{const x=n(),cat=window.LC_FOOD_CATALOG,foods=[...(cat?.foods||[]),...x.customFoods],f=foods.find(z=>z.id===id);if(!f)return;const z={id:'fd8_'+Date.now().toString(36),date:today(),foodId:id,foodName:f.name,meal:'وجبة خفيفة',amount:'',time:'',note:''};x.foodDiary.push(z);if(!persist()){x.foodDiary.pop();notify('تعذر الحفظ.');return}notify('أضيف الطعام إلى سجل اليوم');render()};
window.snV8SaveDiary=saveDiary;window.snV8DeleteDiary=deleteDiary;
window.snV8SaveClinician=saveClinician;window.snV8DeleteClinician=delClinician;
window.snV3Open=function(k){window.snV8Open(k==='smart-meals'?'meals':k==='library'?'library':k==='profile'?'profile':k==='inbody'?'inbody':k==='plan'?'clinician':k==='smart-water'?'diary':k==='smart-activity'?'diary':k)};
window.snV3ResetPage=function(){page='home'};
window.snV3Back=function(){page='home';render()};
const priorTitle=window.viewTitle;if(typeof priorTitle==='function')window.viewTitle=function(){return active==='nutrition'?'التغذية الذكية':priorTitle()};
})();