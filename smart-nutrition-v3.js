/* SMART NUTRITION V3 — InBody records + clinician-provided plan organizer. Beta only. */
(function(){
'use strict';
if(window.__LC_SMART_NUTRITION_V3__)return;window.__LC_SMART_NUTRITION_V3__=true;
const $=id=>document.getElementById(id), E=s=>typeof esc==='function'?esc(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=()=>{if(!state.nutrition)state.nutrition={mode:'food',profile:null};const n=state.nutrition;if(!Array.isArray(n.inbodyRecords))n.inbodyRecords=[];if(!Array.isArray(n.clinicianPlans))n.clinicianPlans=[];return n};
const saveNow=()=>{try{return typeof save==='function'&&save()!==false}catch(e){return false}};
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let page='';
const field=(id,label,type='text',hint='')=>'<label class="sn-v3-field">'+label+'<input id="'+id+'" type="'+type+'" '+(type==='number'?'step="any"':'')+'></label>';
const area=(id,label,hint='')=>'<label class="sn-v3-field">'+label+'<textarea id="'+id+'" rows="3"></textarea>'+(hint?'<small>'+hint+'</small>':'')+'</label>';
function style(){if($('sn-v3-style'))return;const s=document.createElement('style');s.id='sn-v3-style';s.textContent='.sn-v3-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.sn-v3-field{display:grid;gap:6px;color:#c4d4e5;font-size:13px;font-weight:700}.sn-v3-field input,.sn-v3-field textarea{width:100%;box-sizing:border-box;background:#0a1422;color:#f3f7fc;border:1px solid #30445e;border-radius:10px;padding:11px}.sn-v3-field small,.sn-v3-muted{color:#9db0c7;font-size:11px;line-height:1.8}.sn-v3-item{padding:13px;border:1px solid #30445e;border-radius:12px;margin:9px 0}.sn-v3-item p{margin:5px 0;white-space:pre-wrap}.sn-v3-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}@media(max-width:620px){.sn-v3-grid{grid-template-columns:1fr}}';document.head.appendChild(s)}
function back(){page='';render()}
function showInbody(root){const n=get(),rows=n.inbodyRecords.slice().sort((a,b)=>b.date.localeCompare(a.date));root.innerHTML='<div class="sn-wrap sn-v2"><section class="sn-hero"><div class="sn-kicker">SMART NUTRITION · BODY COMPOSITION RECORD</div><h2>سجل قياسات InBody</h2><p>احفظ نتائج تقاريرك واعرض تطورها بمرور الوقت دون تحويلها تلقائيًا إلى أهداف غذائية أو طبية.</p></section><button class="btn secondary" onclick="snV3Back()">← لوحة التغذية</button><section class="sn-section"><h3>إضافة قياس جديد</h3><div class="sn-v3-grid">'+field('sn3-date','تاريخ القياس','date')+field('sn3-height','الطول (سم)','number')+field('sn3-weight','الوزن (كجم)','number')+field('sn3-fat','نسبة الدهون (%)','number')+field('sn3-smm','كتلة العضلات الهيكلية (كجم)','number')+field('sn3-tbw','ماء الجسم الكلي (لتر)','number')+field('sn3-visceral','مستوى الدهون الحشوية','number')+field('sn3-bmr','معدل الأيض الأساسي كما في التقرير','number')+'</div>'+area('sn3-other','مؤشرات أخرى من التقرير','اكتب اسم المؤشر وقيمته كما وردا في التقرير.')+area('sn3-notes','ملاحظات اختيارية')+'<p class="sn-v3-muted">أدخل القيم كما تظهر في تقرير الجهاز، ولا تقارن القياسات إذا اختلف الجهاز أو ظروف القياس. هذه الصفحة لا تشخّص ولا تحسب احتياجات أو أهدافًا شخصية.</p><button class="btn" onclick="snV3AddInbody()">حفظ القياس</button></section><section class="sn-section"><h3>سجل القياسات</h3>'+(rows.length?rows.map(x=>'<article class="sn-v3-item"><b>'+E(x.date)+'</b><p>الطول: '+E(x.height||'—')+' سم · الوزن: '+E(x.weight||'—')+' كجم</p><p>دهون الجسم: '+E(x.fat||'—')+'% · كتلة العضلات الهيكلية: '+E(x.smm||'—')+' كجم</p><p>ماء الجسم: '+E(x.tbw||'—')+' لتر · الدهون الحشوية: '+E(x.visceral||'—')+' · BMR: '+E(x.bmr||'—')+'</p>'+(x.other?'<p>مؤشرات أخرى: '+E(x.other)+'</p>':'')+(x.notes?'<p>ملاحظات: '+E(x.notes)+'</p>':'')+'<button class="btn secondary" onclick="snV3DeleteInbody(\''+x.id+'\')">حذف السجل</button></article>').join(''):'<p class="sn-v3-muted">لم تتم إضافة قياسات بعد.</p>')+'</section></div>';const d=$('sn3-date');if(d)d.value=today()}
function showPlan(root){const n=get(),rows=n.clinicianPlans.slice().sort((a,b)=>b.date.localeCompare(a.date));root.innerHTML='<div class="sn-wrap sn-v2"><section class="sn-hero"><div class="sn-kicker">SMART NUTRITION · PROFESSIONAL PLAN</div><h2>خطة أخصائي التغذية</h2><p>أدخل التعليمات والأهداف التي وضعها مختص مؤهل كما هي، ليتم تنظيمها ومتابعتها داخل التطبيق.</p></section><button class="btn secondary" onclick="snV3Back()">← لوحة التغذية</button><section class="sn-section"><h3>إضافة تعليمات مختص</h3><div class="sn-v3-grid">'+field('sn3-clinician','اسم المختص')+field('sn3-credential','التخصص أو جهة العمل')+field('sn3-plan-date','تاريخ الخطة','date')+field('sn3-review','موعد المراجعة','date')+'</div>'+area('sn3-instructions','تعليمات الخطة كما كتبها المختص','لا تضف توصيات من عندك؛ انقل تعليمات المختص فقط.')+area('sn3-meals','مواعيد الوجبات أو تنظيمها كما حدده المختص')+area('sn3-hydration','تعليمات السوائل كما حددها المختص')+area('sn3-sugar','تعليمات السكر أو أي حدود محددة من المختص')+area('sn3-extra','ملاحظات إضافية')+'<p class="sn-v3-muted">التطبيق لا ينشئ أو يعدّل أهدافًا طبية أو كميات غذاء أو ماء أو سكر. أدخل هذه التفاصيل فقط إذا كانت مكتوبة أو موصى بها من مختص مؤهل.</p><button class="btn" onclick="snV3AddPlan()">حفظ الخطة</button></section><section class="sn-section"><h3>الخطط المحفوظة</h3>'+(rows.length?rows.map(x=>'<article class="sn-v3-item"><b>'+E(x.date)+' — '+E(x.clinician||'مختص غير محدد')+'</b>'+(x.credential?'<p>'+E(x.credential)+'</p>':'')+(x.review?'<p>المراجعة: '+E(x.review)+'</p>':'')+'<p><b>التعليمات:</b> '+E(x.instructions||'—')+'</p>'+(x.meals?'<p><b>الوجبات:</b> '+E(x.meals)+'</p>':'')+(x.hydration?'<p><b>السوائل:</b> '+E(x.hydration)+'</p>':'')+(x.sugar?'<p><b>السكر:</b> '+E(x.sugar)+'</p>':'')+(x.extra?'<p>'+E(x.extra)+'</p>':'')+'<button class="btn secondary" onclick="snV3DeletePlan(\''+x.id+'\')">حذف الخطة</button></article>').join(''):'<p class="sn-v3-muted">لا توجد خطط محفوظة.</p>')+'</section></div>';for(const id of ['sn3-plan-date','sn3-review']){}if($('sn3-plan-date'))$('sn3-plan-date').value=today()}
function wrapHome(root,old){old(root,state.nutrition,state.nutrition.profile);const host=root.querySelector('.sn-card-grid');if(host){host.insertAdjacentHTML('beforeend','<button class="sn-choice" onclick="snV3Open(\'inbody\')"><strong>📊 سجل InBody</strong><small>حفظ تقارير القياس ومتابعة التغيرات بمرور الوقت.</small></button><button class="sn-choice" onclick="snV3Open(\'plan\')"><strong>🧑‍⚕️ خطة المختص</strong><small>حفظ تعليمات أخصائي التغذية ومواعيد المراجعة.</small></button>')}} 
const old=window.renderNutritionV2;
if(typeof old==='function')window.renderNutritionV2=function(root,d,p){style();if(page==='inbody'){showInbody(root);return}if(page==='plan'){showPlan(root);return}if(page==='smart-meals'){showSmartMeals(root,p);return}if(page==='smart-water'){showSmartWater(root);return}if(page==='smart-activity'){showSmartActivity(root);return}old(root,d,p);if(!page){const host=root.querySelector('.sn-card-grid');if(host)host.insertAdjacentHTML('beforeend',`<button class="sn-choice" onclick="snV3Open('inbody')"><strong>📊 سجل InBody</strong><small>حفظ تقارير القياس ومتابعة التغيرات بمرور الوقت.</small></button><button class="sn-choice" onclick="snV3Open('plan')"><strong>🧑‍⚕️ خطة المختص</strong><small>حفظ تعليمات أخصائي التغذية ومواعيد المراجعة.</small></button>`)}};

function profileData(){const n=get();if(!n.personalization)n.personalization={};return n.personalization}
function profileEditor(p){const val=(k)=>E(p[k]||'');return '<section class="sn-section"><h3>ملف التفضيلات الشخصية</h3><p>املأ البيانات لتخصيص اقتراحات الطعام من حيث الأنواع والمواعيد والتنوع. لا تُستخدم قياسات InBody لحساب سعرات أو كميات أو أهداف جسم.</p><div class="sn-v3-grid">'+field('sn3-age','العمر بالسنوات','number')+'<label class="sn-v3-field">مستوى الحركة المعتاد<select id="sn3-activity"><option value="low">حركة خفيفة</option><option value="moderate">حركة متوسطة</option><option value="high">نشاط متكرر</option></select></label><label class="sn-v3-field">نمط الطعام<select id="sn3-pattern"><option value="mixed">متنوع</option><option value="vegetarian">نباتي</option><option value="no-fish">بدون سمك</option><option value="no-meat">بدون لحوم</option></select></label><label class="sn-v3-field">عدد الوجبات المعتاد<select id="sn3-count"><option>3</option><option>4</option><option>5</option><option>حسب اليوم</option></select></label>'+field('sn3-breakfast','موعد الإفطار المعتاد','time')+field('sn3-lunch','موعد الغداء المعتاد','time')+field('sn3-dinner','موعد العشاء المعتاد','time')+'</div>'+area('sn3-fav','أطعمة تفضلها','افصل بين الاختيارات بفواصل.')+area('sn3-dislike','أطعمة لا تفضلها','افصل بين الاختيارات بفواصل.')+area('sn3-allergy','الحساسية الغذائية','اكتب أسماء المكونات بوضوح. راجع الملصق الغذائي دائمًا.')+area('sn3-avoid','أطعمة تتجنبها لأسباب شخصية أو تعليمات مختص','لا تكتب علاجًا أو هدفًا طبيًا هنا.')+area('sn3-budget','الميزانية والأطعمة المتاحة','مثال: أكلات بيت مصرية، ميزانية محدودة، لا يتوفر فرن.')+area('sn3-time-limit','أقصى وقت تفضله لتحضير الوجبة','مثال: 15 دقيقة. اكتب الرقم بالدقائق.')+'<button class="btn" onclick="snV3SaveProfile()">حفظ التفضيلات</button><p class="sn-v3-muted">لمن هم دون 18 سنة: لا يقدم التطبيق توصيات مبنية على قياسات الجسم أو خطط تغيير الوزن؛ استخدموا الاقتراحات العامة بمشاركة ولي الأمر، وأي احتياج صحي يراجعه مختص.</p></section>'}
function showSmartMeals(root,p){
 const n=get(),pr=profileData(),adult=Number(pr.age)>=18,day=new Date().getDay();
 const bank=[
  {name:'فول مع عيش وخيار وطماطم',tags:['mixed','vegetarian','no-fish','no-meat'],all:[]},
  {name:'بيض مع عيش وخضار',tags:['mixed','no-fish'],all:['egg']},
  {name:'جبنة مع عيش وخضار',tags:['mixed','vegetarian','no-fish','no-meat'],all:['milk']},
  {name:'شوفان باللبن أو بديله مع فاكهة',tags:['mixed','vegetarian','no-fish','no-meat'],all:['milk','oats']},
  {name:'حمص أو عدس مع عيش وسلطة',tags:['mixed','vegetarian','no-fish','no-meat'],all:[]},
  {name:'فراخ مع أرز وخضار',tags:['mixed','no-fish'],all:[]},
  {name:'سمك مع بطاطس وخضار',tags:['mixed'],all:['fish']},
  {name:'فاصوليا أو لوبيا مع أرز وسلطة',tags:['mixed','vegetarian','no-fish','no-meat'],all:[]},
  {name:'مكرونة مع صلصة وخضار ومصدر بروتين مناسب',tags:['mixed','vegetarian','no-fish','no-meat'],all:['wheat']},
  {name:'زبادي أو بديله مع فاكهة',tags:['mixed','vegetarian','no-fish','no-meat'],all:['milk']},
  {name:'ساندويتش تونة وخضار',tags:['mixed','no-fish'],all:['fish','wheat']},
  {name:'بطاطس مع بيض وسلطة',tags:['mixed','no-fish'],all:['egg']}
 ];
 const norm=s=>String(s||'').toLowerCase();
 const allergy=norm(pr.allergy), dislike=norm(pr.dislike), avoid=norm(pr.avoid), fav=norm(pr.fav), pattern=pr.pattern||'mixed';
 const tokens=s=>s.split(/[,،\n]+/).map(x=>x.trim()).filter(Boolean);
 const blocked=[...tokens(allergy),...tokens(dislike),...tokens(avoid)];
 const filtered=bank.filter(x=>(x.tags.includes(pattern)||pattern==='mixed')&&!blocked.some(w=>norm(x.name).includes(w)||x.all.some(a=>norm(w).includes(a))));
 const picks=filtered.length?filtered:bank.filter(x=>x.tags.includes('vegetarian'));
 const choose=(offset)=>picks[(day*3+offset)%picks.length];
 const times=[['الإفطار',pr.breakfast||'حسب الاستيقاظ'],['الغداء',pr.lunch||'حسب جدول اليوم'],['العشاء',pr.dinner||'حسب جدول اليوم']];
 const cards=times.map((t,i)=>{let item=choose(i);return '<article class="sn-v3-item"><b>'+t[0]+' · '+E(t[1])+'</b><p>'+E(item.name)+'</p>'+(fav&&tokens(fav).some(w=>norm(item.name).includes(w))?'<p class="sn-v3-muted">يتوافق مع أحد الأطعمة التي ذكرت أنك تفضلها.</p>':'')+'</article>'}).join('');
 const snacks=choose(3);
 root.innerHTML='<div class="sn-wrap sn-v2"><section class="sn-hero"><div class="sn-kicker">SMART NUTRITION · PERSONAL FOOD IDEAS</div><h2>اقتراحات وجباتك</h2><p>اقتراحات تتغير وفق تفضيلات الطعام ونمطه والحساسية والمواعيد المسجلة.</p></section><button class="btn secondary" onclick="snV3Back()">← لوحة التغذية</button>'+profileEditor(pr)+'<section class="sn-section"><h3>اقتراحات اليوم</h3>'+(pr.age?'<p class="sn-v3-muted">تم إعداد الأفكار بناءً على ملف التفضيلات المحفوظ. '+(adult?'الاقتراحات عامة وليست خطة علاجية.':'لأن العمر المسجل أقل من 18 سنة، لا تُستخدم قياسات الجسم أو InBody لتخصيص الاحتياجات أو تغيير الوزن.')+'</p>':'<p class="sn-v3-muted">احفظ ملف التفضيلات أولًا للحصول على اقتراحات أقرب لاختياراتك.</p>')+cards+'<article class="sn-v3-item"><b>فكرة إضافية مرنة</b><p>'+E(snacks.name)+'</p></article><p class="sn-v3-muted">يمكن تبديل الاقتراحات باختيار بديل مناسب من مكتبة الطعام. لا توجد حصص أو سعرات أو أهداف وزن. راجع مكونات الأطعمة وتجنب أي مكوّن يسبب لك حساسية.</p></section><section class="sn-section"><h3>كيف يتم التخصيص؟</h3><p>يستخدم التطبيق العمر لتحديد حدود الأمان، ونمط الطعام، والتفضيلات، والأطعمة غير المرغوبة، والحساسية، ومواعيد الوجبات، والميزانية والأطعمة المتاحة. مستوى الحركة يساعد على عرض سياق عام فقط ولا يحول إلى وصفة سعرات.</p><p>تُحفظ قياسات InBody كسجل للرجوع إليها فقط. لا تُستخدم وحدها لتحديد كمية الطعام أو الماء أو السكر أو وصف حمية. الأهداف الطبية أو القيود العلاجية لا تُضاف إلا كما يحددها مختص مؤهل.</p></section></div>';
 if($('sn3-age'))$('sn3-age').value=pr.age||'';
 for(const [id,k] of [['sn3-activity','activity'],['sn3-pattern','pattern'],['sn3-count','count'],['sn3-breakfast','breakfast'],['sn3-lunch','lunch'],['sn3-dinner','dinner']])if($(id)&&pr[k])$(id).value=pr[k];
 for(const [id,k] of [['sn3-fav','fav'],['sn3-dislike','dislike'],['sn3-allergy','allergy'],['sn3-avoid','avoid'],['sn3-budget','budget'],['sn3-time-limit','timeLimit']])if($(id))$(id).value=pr[k]||'';
}
function showSmartWater(root){
 const pr=profileData();
 root.innerHTML='<div class="sn-wrap sn-v2"><section class="sn-hero"><div class="sn-kicker">SMART NUTRITION · HYDRATION</div><h2>إرشادات المياه اليومية</h2><p>تذكيرات مرنة تراعي روتينك دون فرض كمية موحدة.</p></section><button class="btn secondary" onclick="snV3Back()">← لوحة التغذية</button><section class="sn-section"><h3>روتين يناسب مواعيدك</h3><div class="sn-v3-item"><b>بعد الاستيقاظ</b><p>اجعل المياه متاحة في بداية يومك.</p></div><div class="sn-v3-item"><b>مع فترات الوجبات</b><p>يمكنك شرب المياه مع الوجبات أو بينها حسب العطش والرغبة.</p></div><div class="sn-v3-item"><b>أثناء النشاط والحر</b><p>اهتم بتوفر المياه وخذ فترات راحة مناسبة.</p></div><div class="sn-v3-item"><b>حسب تعليماتك الصحية</b><p>'+(pr.hydration?E(pr.hydration):'إذا أعطاك مختص تعليمات محددة، أضفها في صفحة خطة المختص واتبعها.')+'</p></div><p class="sn-v3-muted">لا يحسب التطبيق كمية شخصية من الوزن أو InBody أو النشاط. لا تفرض على نفسك شرب كميات كبيرة؛ اتبع الإرشادات الطبية إن وجدت.</p></section></div>';
}
function showSmartActivity(root){
 const pr=profileData(),level=pr.activity||'not-set';
 const ideas=level==='high'?['اختيار نشاط متنوع تستمتع به','تبديل نوع النشاط لتجنب الملل','إضافة فترات راحة مناسبة']:level==='moderate'?['مشي مريح أو نشاط تحبه','لعب رياضة ترفيهية في مكان آمن','تمدد لطيف وفواصل حركة']:['حركة بسيطة داخل البيت','تمشية قصيرة حسب الراحة','تمدد لطيف أو تغيير وضعية الجلوس'];
 root.innerHTML='<div class="sn-wrap sn-v2"><section class="sn-hero"><div class="sn-kicker">SMART NUTRITION · DAILY MOVEMENT</div><h2>أفكار الحركة اليومية</h2><p>اقتراحات عامة تتغير وفق مستوى الحركة الذي سجلته.</p></section><button class="btn secondary" onclick="snV3Back()">← لوحة التغذية</button><section class="sn-section"><h3>أفكار مناسبة لروتينك</h3>'+ideas.map((x,i)=>'<article class="sn-v3-item"><b>اقتراح '+(i+1)+'</b><p>'+E(x)+'</p></article>').join('')+'<p class="sn-v3-muted">هذه أفكار ترفيهية عامة وليست خطة تدريب أو توصية مبنية على InBody. اختر ما يناسب ظروفك وخذ راحة عند الحاجة.</p></section></div>';
}

/* Per-user recommendation criteria engine. InBody is contextual only, never a standalone prescription. */
function showSmartMeals(root,p){
 const n=get(),pr=profileData(),age=Number(pr.age),adult=Number.isFinite(age)&&age>=18;
 const bank=[
  {name:'فول مع عيش وخيار وطماطم',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['فول','قمح'],cost:1,prep:10,slot:['breakfast','lunch'],cuisine:'egyptian'},
  {name:'بيض مع عيش وخضار',tags:['mixed','no-fish'],ingredients:['بيض','قمح'],cost:1,prep:10,slot:['breakfast'],cuisine:'egyptian'},
  {name:'جبنة مع عيش وخضار',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['لبن','قمح'],cost:1,prep:5,slot:['breakfast','dinner'],cuisine:'egyptian'},
  {name:'شوفان باللبن أو بديله مع فاكهة',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['لبن','شوفان'],cost:2,prep:5,slot:['breakfast','snack'],cuisine:'mixed'},
  {name:'حمص أو عدس مع عيش وسلطة',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['بقوليات','قمح'],cost:1,prep:20,slot:['lunch','dinner'],cuisine:'egyptian'},
  {name:'فراخ مع أرز وخضار',tags:['mixed','no-fish'],ingredients:['فراخ','أرز'],cost:3,prep:30,slot:['lunch','dinner'],cuisine:'egyptian'},
  {name:'سمك مع بطاطس وخضار',tags:['mixed'],ingredients:['سمك','بطاطس'],cost:4,prep:30,slot:['lunch','dinner'],cuisine:'egyptian'},
  {name:'فاصوليا أو لوبيا مع أرز وسلطة',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['بقوليات','أرز'],cost:2,prep:25,slot:['lunch','dinner'],cuisine:'egyptian'},
  {name:'مكرونة بالصلصة والخضار',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['قمح','طماطم'],cost:1,prep:20,slot:['lunch','dinner'],cuisine:'italian'},
  {name:'زبادي أو بديله مع فاكهة',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['لبن'],cost:2,prep:3,slot:['snack','breakfast'],cuisine:'mixed'},
  {name:'ساندويتش تونة وخضار',tags:['mixed'],ingredients:['سمك','قمح'],cost:3,prep:8,slot:['lunch','dinner'],cuisine:'mixed'},
  {name:'بطاطس مع بيض وسلطة',tags:['mixed','no-fish'],ingredients:['بيض','بطاطس'],cost:1,prep:20,slot:['lunch','dinner'],cuisine:'egyptian'},
  {name:'فاكهة موسمية مع مكسرات',tags:['mixed','vegetarian','no-fish','no-meat'],ingredients:['مكسرات'],cost:2,prep:2,slot:['snack'],cuisine:'mixed'}
 ];
 const norm=s=>String(s||'').toLocaleLowerCase('ar').replace(/[أإآ]/g,'ا').trim();
 const tokens=s=>String(s||'').split(/[,،؛;\\n]+/).map(x=>norm(x)).filter(Boolean);
 const pattern=pr.pattern||'mixed', dislikes=tokens(pr.dislike), avoid=tokens(pr.avoid), allergies=tokens(pr.allergy), likes=tokens(pr.fav);
 const alias={'لبن':['لبن','حليب','زبادي','جبنة','جبن'],'قمح':['قمح','عيش','خبز','مكرونة','مكرونه','شوفان'],'بيض':['بيض'],'سمك':['سمك','تونة','سردين'],'مكسرات':['مكسرات','لوز','جوز','فول سوداني'],'بقوليات':['فول','عدس','حمص','فاصوليا','لوبيا']};
 const blocked=allergies.concat(dislikes,avoid);
 const hasBlock=item=>blocked.some(w=>item.ingredients.some(k=>(alias[k]||[k]).some(a=>a.includes(w)||w.includes(a)))||norm(item.name).includes(w));
 const budget=norm(pr.budget),lowBudget=/محدود|قليل|اقتصادي|low|budget/.test(budget),quick=!!pr.timeLimit;
 const mealCount=pr.count||'3';
 const slots=[['الإفطار','breakfast',pr.breakfast||'بعد الاستيقاظ'],['الغداء','lunch',pr.lunch||'حسب جدول اليوم'],['العشاء','dinner',pr.dinner||'حسب جدول اليوم']];
 if(mealCount==='4'||mealCount==='5'||mealCount==='حسب اليوم')slots.splice(2,0,['وجبة خفيفة','snack','بين الوجبات حسب روتينك']);
 const used=[];
 function choose(slot){
  let candidates=bank.filter(x=>(x.tags.includes(pattern)||pattern==='mixed')&&x.slot.includes(slot)&&!hasBlock(x));
  candidates.sort((a,b)=>{
   const score=x=>(likes.some(w=>norm(x.name).includes(w))?5:0)+(lowBudget?(5-x.cost)*1.5:0)+(quick&&x.prep<=15?2:0)+(x.cuisine==='egyptian'?1:0)-(used.includes(x.name)?4:0);
   return score(b)-score(a);
  });
  const item=candidates[0];if(item)used.push(item.name);return item;
 }
 const cards=slots.map(([label,slot,time])=>{const item=choose(slot);return '<article class="sn-v3-item"><b>'+label+' · '+E(time)+'</b><p>'+(item?E(item.name):'لا يوجد اقتراح آمن مؤكد وفق البيانات الحالية؛ راجع الحساسية والمكونات أو اختر طعامًا تعرف أنه مناسب لك.')+'</p>'+(item?'<small class="sn-v3-muted">وقت تحضير تقريبي: '+item.prep+' دقيقة · فئة تكلفة نسبية: '+item.cost+'/4</small>':'')+'</article>'}).join('');
 const latest=n.inbodyRecords.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];
 const complete=latest?['height','weight','fat','smm','tbw','visceral','bmr'].filter(k=>latest[k]!==''&&latest[k]!=null).length:0;
 const missing=['height','weight','fat','smm','tbw','visceral','bmr'].filter(k=>!latest||latest[k]===''||latest[k]==null).length;
 const criteria=[
  ['العمر',adult?'بالغ: يسمح بتخصيص تفضيلات الطعام فقط':'أقل من 18 أو غير مكتمل: لا توجد توصيات غذائية شخصية مبنية على الجسم'],
  ['نمط الطعام',pr.pattern||'لم يحدد'],
  ['الحساسية',allergies.length?'تم استبعاد المكونات المطابقة للكلمات المسجلة':'لم تُسجل حساسية؛ راجع المكونات دائمًا'],
  ['الأطعمة غير المرغوبة',dislikes.concat(avoid).length?'تُستبعد الأطعمة التي تطابق المدخلات':'لم تُحدد'],
  ['التفضيلات',likes.length?'تُعطى أولوية للأطعمة المفضلة':'لم تُحدد'],
  ['الميزانية والتجهيز',pr.budget||'لم تحدد؛ لا يمكن تطبيق معيار تكلفة'],
  ['عدد الوجبات والمواعيد',(pr.count||'3')+' وجبات · المواعيد حسب الملف'],
  ['InBody',latest?'آخر سجل '+latest.date+' · '+complete+'/7 مؤشرات مسجلة':'لا يوجد سجل InBody']
 ];
 root.innerHTML='<div class="sn-wrap sn-v2"><section class="sn-hero"><div class="sn-kicker">SMART NUTRITION · PERSONAL CRITERIA</div><h2>اقتراحات مبنية على معاييرك</h2><p>كل مستخدم له ملف ومعايير مستقلة؛ تُرتب الأفكار حسب نمط الطعام والحساسية والتفضيلات والميزانية والوقت والمواعيد.</p></section><button class="btn secondary" onclick="snV3Back()">← لوحة التغذية</button>'+profileEditor(pr)+'<section class="sn-section"><h3>المعايير المطبقة على ملفك</h3>'+criteria.map(x=>'<article class="sn-v3-item"><b>'+E(x[0])+'</b><p>'+E(x[1])+'</p></article>').join('')+'</section><section class="sn-section"><h3>اقتراحات اليوم</h3>'+(adult?'':'<p class="sn-v3-muted">لأن العمر أقل من 18 سنة أو غير محدد، تظل الأفكار عامة ولا تستخدم InBody لتحديد احتياجات أو تغيير الوزن.</p>')+cards+'</section><section class="sn-section"><h3>كيف يدخل InBody في التخصيص؟</h3><p>يعرض التطبيق آخر سجل وتاريخ اكتمال البيانات ومؤشرات القياس المسجلة. لا يستنتج من نسبة الدهون أو الوزن أو BMR حمية أو سعرات أو كميات ماء أو سكر أو هدف تغيير جسم. إذا كانت هناك قراءة مقلقة أو هدف علاجي، يراجعها المستخدم مع مختص مؤهل، وتُسجل تعليماته في صفحة خطة المختص.</p><p class="sn-v3-muted">ملاحظة: مطابقة الحساسية تعتمد على الكلمات التي تكتبها، وليست ضمانًا طبيًا. افحص الملصق الغذائي وتجنب أي منتج غير متأكد من مكوناته.</p></section></div>';
}

window.snV3SaveProfile=function(){const n=get(),v=id=>$(id)?.value.trim()||'',age=Number(v('sn3-age'));if(!Number.isInteger(age)||age<1||age>110)return toast('أدخل عمرًا صحيحًا.');const p={age,activity:v('sn3-activity'),pattern:v('sn3-pattern'),count:v('sn3-count'),breakfast:v('sn3-breakfast'),lunch:v('sn3-lunch'),dinner:v('sn3-dinner'),fav:v('sn3-fav'),dislike:v('sn3-dislike'),allergy:v('sn3-allergy'),avoid:v('sn3-avoid'),budget:v('sn3-budget'),timeLimit:v('sn3-time-limit')};const old=n.personalization;n.personalization=p;if(!saveNow()){n.personalization=old;return toast('تعذر حفظ التفضيلات.')}render();toast('تم حفظ ملف التفضيلات')};
window.snV3Open=function(which){page=which;render()};
const oldV2Open=window.snV2Open;
window.snV2Open=function(which){const map={meals:'smart-meals',water:'smart-water',activity:'smart-activity'};if(map[which]){page=map[which];render();return}if(typeof oldV2Open==='function')oldV2Open(which)};
window.snV3Back=back;
window.snV3AddInbody=function(){const n=get(),v=id=>$(id)?.value.trim()||'',date=v('sn3-date');if(!date)return toast('أدخل تاريخ القياس.');const obj={id:'ib_'+Date.now().toString(36),date,height:v('sn3-height'),weight:v('sn3-weight'),fat:v('sn3-fat'),smm:v('sn3-smm'),tbw:v('sn3-tbw'),visceral:v('sn3-visceral'),bmr:v('sn3-bmr'),other:v('sn3-other'),notes:v('sn3-notes')};n.inbodyRecords.push(obj);if(!saveNow()){n.inbodyRecords.pop();return toast('تعذر الحفظ. حاول مرة أخرى.')}render();toast('تم حفظ قياس InBody')};
window.snV3DeleteInbody=function(id){const n=get(),old=n.inbodyRecords;n.inbodyRecords=old.filter(x=>x.id!==id);if(!saveNow()){n.inbodyRecords=old;return toast('تعذر الحذف.')}render()};
window.snV3AddPlan=function(){const n=get(),v=id=>$(id)?.value.trim()||'',date=v('sn3-plan-date'),instructions=v('sn3-instructions');if(!date||!instructions)return toast('أدخل تاريخ الخطة والتعليمات التي وضعها المختص.');const obj={id:'cp_'+Date.now().toString(36),date,clinician:v('sn3-clinician'),credential:v('sn3-credential'),review:v('sn3-review'),instructions,meals:v('sn3-meals'),hydration:v('sn3-hydration'),sugar:v('sn3-sugar'),extra:v('sn3-extra')};n.clinicianPlans.push(obj);if(!saveNow()){n.clinicianPlans.pop();return toast('تعذر الحفظ. حاول مرة أخرى.')}render();toast('تم حفظ تعليمات المختص')};
window.snV3DeletePlan=function(id){const n=get(),old=n.clinicianPlans;n.clinicianPlans=old.filter(x=>x.id!==id);if(!saveNow()){n.clinicianPlans=old;return toast('تعذر الحذف.')}render()};
})();
