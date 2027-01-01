/* SMART NUTRITION — shared reference catalog, account-specific recommendation engine */
(function(){
'use strict';
if(window.LC_FOOD_CATALOG)return;
const foods=[
{id:'fava',name:'فول مدمس',cat:'بقوليات',allergens:[],highlights:'بروتين نباتي وألياف وفولات وحديد.'},
{id:'lentil',name:'عدس مطبوخ',cat:'بقوليات',allergens:[],highlights:'بروتين نباتي وألياف وفولات وحديد.'},
{id:'chickpea',name:'حمص مطبوخ',cat:'بقوليات',allergens:[],highlights:'بروتين نباتي وألياف وفولات.'},
{id:'beans',name:'فاصوليا بيضاء',cat:'بقوليات',allergens:[],highlights:'بروتين نباتي وألياف ومعادن.'},
{id:'rice',name:'أرز أبيض مطبوخ',cat:'حبوب',allergens:[],highlights:'مصدر للكربوهيدرات وبعض فيتامينات مجموعة B.'},
{id:'pasta',name:'مكرونة مطبوخة',cat:'حبوب',allergens:['قمح','جلوتين'],highlights:'مصدر للكربوهيدرات وبعض فيتامينات مجموعة B.'},
{id:'bread',name:'عيش بلدي',cat:'حبوب ومخبوزات',allergens:['قمح','جلوتين'],highlights:'حبوب وكربوهيدرات؛ تختلف الألياف حسب نوع الدقيق.'},
{id:'oats',name:'شوفان جاف',cat:'حبوب',allergens:['جلوتين محتمل'],highlights:'يحتوي على ألياف بيتا جلوكان ومغنيسيوم؛ تحقق من خلوه من التلوث بالجلوتين عند الحاجة.'},
{id:'egg',name:'بيض',cat:'بروتين',allergens:['بيض'],highlights:'بروتين وكولين وفيتامين B12.'},
{id:'chicken',name:'دجاج مطهو',cat:'بروتين',allergens:[],highlights:'بروتين وفيتامينات مجموعة B.'},
{id:'fish',name:'سمك بلطي مطهو',cat:'بروتين',allergens:['سمك'],highlights:'بروتين وفيتامين B12؛ يختلف محتوى الدهون حسب نوع السمك.'},
{id:'tuna',name:'تونة بالماء',cat:'بروتين',allergens:['سمك'],highlights:'بروتين وسيلينيوم وفيتامين B12.'},
{id:'milk',name:'لبن بقري',cat:'ألبان',allergens:['لبن','ألبان'],highlights:'بروتين وكالسيوم وفيتامين B12.'},
{id:'yogurt',name:'زبادي سادة',cat:'ألبان',allergens:['لبن','ألبان'],highlights:'بروتين وكالسيوم؛ بعض الأنواع تحتوي على بكتيريا بادئة حية.'},
{id:'cottage',name:'جبنة قريش',cat:'ألبان',allergens:['لبن','ألبان'],highlights:'بروتين وكالسيوم.'},
{id:'banana',name:'موز',cat:'فاكهة',allergens:[],highlights:'بوتاسيوم وفيتامين B6 وألياف.'},
{id:'apple',name:'تفاح',cat:'فاكهة',allergens:[],highlights:'ألياف ومركبات نباتية.'},
{id:'orange',name:'برتقال',cat:'فاكهة',allergens:[],highlights:'فيتامين C وفولات وألياف.'},
{id:'potato',name:'بطاطس مسلوقة',cat:'خضار ونشويات',allergens:[],highlights:'كربوهيدرات وبوتاسيوم وفيتامين C.'},
{id:'sweetpotato',name:'بطاطا حلوة',cat:'خضار ونشويات',allergens:[],highlights:'بيتا كاروتين وألياف وبوتاسيوم.'},
{id:'tomato',name:'طماطم',cat:'خضار',allergens:[],highlights:'فيتامين C ومركب الليكوبين.'},
{id:'cucumber',name:'خيار',cat:'خضار',allergens:[],highlights:'يحتوي على الماء وبعض الألياف.'},
{id:'carrot',name:'جزر',cat:'خضار',allergens:[],highlights:'بيتا كاروتين وألياف.'},
{id:'molokhia',name:'ملوخية مطهوة',cat:'خضار',allergens:[],highlights:'ألياف وفولات ومركبات نباتية.'},
{id:'oliveoil',name:'زيت زيتون',cat:'دهون',allergens:[],highlights:'دهون أحادية غير مشبعة وفيتامين E.'},
{id:'tahini',name:'طحينة',cat:'دهون وبذور',allergens:['سمسم'],highlights:'دهون غير مشبعة ونحاس وكالسيوم.'},
{id:'almond',name:'لوز',cat:'مكسرات',allergens:['مكسرات'],highlights:'دهون غير مشبعة وفيتامين E ومغنيسيوم.'},
{id:'peanut',name:'فول سوداني',cat:'مكسرات',allergens:['فول سوداني'],highlights:'بروتين نباتي ودهون غير مشبعة ونياسين.'},
{id:'beef',name:'لحم بقري مطهو',cat:'بروتين',allergens:[],highlights:'بروتين وحديد وفيتامين B12.'},
{id:'shrimp',name:'جمبري مطهو',cat:'بروتين',allergens:['قشريات'],highlights:'بروتين ويود وفيتامين B12.'},
{id:'bulgur',name:'برغل مطهو',cat:'حبوب',allergens:['قمح','جلوتين'],highlights:'حبوب كاملة وألياف وبعض فيتامينات مجموعة B.'}
];
const recipes=[
['foul','فول بالليمون والطماطم','breakfast',['fava','tomato','onion','bread'],['قمح','جلوتين'],10,'فول مع طماطم وبصل وليمون.','العيش ← بطاطس أو بديل خالٍ من القمح بعد التأكد من الملصق.','مصري ونباتي ومكوناته مألوفة.',['مصري','اقتصادي','نباتي']],
['shakshuka','بيض بالطماطم','breakfast',['egg','tomato','onion','bread'],['بيض','قمح','جلوتين'],15,'بيض مطهو مع طماطم وبصل.','البيض ← اختار وصفة فول أو حمص بدلًا منه. الخبز ← بديل مناسب.','إفطار سريع مع خضار.',['مصري','سريع']],
['cottage','جبنة قريش بالطماطم والخيار','breakfast',['cottage','tomato','cucumber','bread'],['لبن','ألبان','قمح','جلوتين'],5,'جبنة قريش مع خضار وعيش.','الجبنة ← حمص مهروس عند تجنب الألبان.','اختيار سريع إذا كانت الألبان مناسبة.',['مصري','سريع']],
['oats','شوفان باللبن والموز','breakfast',['oats','milk','banana'],['لبن','ألبان','جلوتين محتمل'],8,'شوفان باللبن مع موز.','اللبن ← بديل نباتي بعد التأكد من الملصق وخلوه من مسببات الحساسية المسجلة؛ الشوفان ← حبوب مناسبة خالية من مسببات الحساسية.','إفطار سهل قابل للتعديل.',['سريع']],
['yogurt','زبادي بالفاكهة','snack',['yogurt','banana','apple'],['لبن','ألبان'],3,'زبادي سادة مع فاكهة.','الزبادي ← بديل نباتي آمن، والفاكهة حسب المتاح.','سناك بسيط مع فاكهة.',['سريع']],
['egg-sandwich','ساندويتش بيض وخضار','breakfast',['egg','bread','tomato','cucumber'],['بيض','قمح','جلوتين'],12,'بيض مطهو داخل خبز مع خضار.','البيض ← فول أو حمص؛ الخبز ← بديل خالٍ من القمح.','مناسب لمن يفضل وجبة محمولة.',['سريع']],
['hummus','حمص بالطحينة والخضار','snack',['chickpea','tahini','tomato','cucumber'],['سمسم'],8,'حمص مهروس مع طحينة وليمون وخضار.','الطحينة ← يمكن حذفها أو استخدام بديل آمن بعد التحقق من الحساسية.','اختيار نباتي من البقوليات.',['نباتي','مصري']],
['lentil-soup','شوربة عدس','dinner',['lentil','carrot','onion','oliveoil'],[],30,'عدس مع جزر وبصل وكمون.','الجزر ← بطاطس أو قرع.','طبق منزلي نباتي.',['مصري','اقتصادي','نباتي']],
['chicken-rice','فراخ مع أرز وخضار','lunch',['chicken','rice','carrot','oliveoil'],[],35,'دجاج مطهو مع أرز وخضار.','الدجاج ← سمك أو عدس أو فاصوليا وفق التفضيل والحساسية.','يجمع بروتينًا وحبوبًا وخضارًا.',['مصري']],
['fish-potato','سمك بالفرن مع بطاطس','lunch',['fish','potato','tomato'],['سمك'],35,'سمك مطهو مع بطاطس وطماطم.','السمك ← دجاج أو عدس.','اختيار لمن يفضل السمك.',['مصري']],
['molokhia','ملوخية مع أرز','lunch',['molokhia','rice','chicken'],[],35,'ملوخية مع أرز ويمكن تقديم الدجاج بجانبها.','الدجاج ← فاصوليا أو عدس.','طبق مصري قابل للتعديل.',['مصري']],
['beans-rice','فاصوليا بيضاء بالأرز','lunch',['beans','rice','tomato','onion'],[],30,'فاصوليا بصلصة الطماطم مع الأرز.','الفاصوليا ← عدس أو حمص.','وجبة منزلية نباتية.',['مصري','اقتصادي','نباتي']],
['pasta-lentil','مكرونة بالعدس والصلصة','lunch',['pasta','lentil','tomato'],['قمح','جلوتين'],25,'مكرونة مع عدس وصلصة طماطم.','المكرونة ← مكرونة خالية من القمح.','طبق يجمع الحبوب والبقوليات.',['مصري','نباتي','اقتصادي']],
['koshari','كشري منزلي','lunch',['rice','pasta','lentil','chickpea','tomato'],['قمح','جلوتين'],45,'أرز ومكرونة وعدس وحمص وصلصة طماطم.','المكرونة ← مكرونة خالية من القمح.','طبق مصري متنوع.',['مصري','نباتي','اقتصادي']],
['tuna','سلطة تونة وخضار','dinner',['tuna','tomato','cucumber','oliveoil'],['سمك'],10,'تونة مع خضار طازجة.','التونة ← حمص أو فاصوليا.','خيار سريع لمحبي السمك.',['سريع']],
['potato-egg','بطاطس وبيض مع خضار','dinner',['potato','egg','tomato','cucumber'],['بيض'],20,'بطاطس مع بيض وخضار.','البيض ← فول أو حمص.','وجبة منزلية بسيطة.',['مصري','اقتصادي']],
['chickpea-salad','سلطة حمص وخضار','lunch',['chickpea','tomato','cucumber','carrot'],[],12,'حمص مع خضار وليمون.','الحمص ← فاصوليا أو عدس.','طبق نباتي سريع.',['نباتي','سريع']],
['banana-milk','سموذي موز باللبن','snack',['banana','milk'],['لبن','ألبان'],4,'موز مخفوق مع اللبن.','اللبن ← بديل نباتي آمن.','مشروب غذائي وليس بديلًا عن الماء.',['سريع']],
['fruit-nuts','فاكهة مع لوز','snack',['apple','orange','almond'],['مكسرات'],2,'فاكهة موسمية مع لوز.','اللوز ← لا تستبدله بمكسرات أخرى عند وجود حساسية.','سناك متنوع إذا لم توجد حساسية مكسرات.',['سريع','نباتي']],
['sweetpotato','بطاطا حلوة مع زبادي','snack',['sweetpotato','yogurt'],['لبن','ألبان'],20,'بطاطا حلوة مطهوة مع زبادي.','الزبادي ← بديل نباتي آمن.','سناك منزلي.',['مصري']],
['beef-bulgur','لحم مع برغل وخضار','dinner',['beef','bulgur','tomato','cucumber'],['قمح','جلوتين'],35,'لحم مطهو مع برغل وخضار.','اللحم ← دجاج أو عدس؛ البرغل ← أرز.','خيار لمن يفضل اللحوم.',['وجبة رئيسية']],
['shrimp-rice','جمبري مع أرز وخضار','dinner',['shrimp','rice','carrot'],['قشريات'],25,'جمبري مطهو مع أرز وخضار.','الجمبري ← دجاج أو حمص.','تنويع لمن يناسبه الجمبري.',['وجبة رئيسية']],
['spinach-egg','سبانخ بالبيض','breakfast',['egg','spinach','onion'],['بيض'],15,'سبانخ مطهوة مع البيض والبصل.','البيض ← حمص مهروس أو فول.','إفطار بالخضار.',['نباتي']],
['cottage-sandwich','ساندويتش جبنة قريش','snack',['cottage','bread','cucumber'],['لبن','ألبان','قمح','جلوتين'],5,'جبنة قريش وخيار داخل خبز.','الجبنة ← حمص؛ الخبز ← بديل خالٍ من القمح.','سناك سريع.',['مصري','سريع']],
['oats-yogurt','شوفان بالزبادي والتفاح','snack',['oats','yogurt','apple'],['لبن','ألبان','جلوتين محتمل'],5,'شوفان مع زبادي وتفاح.','الزبادي ← بديل نباتي آمن.','يمكن تجهيزه مسبقًا.',['سريع']],
['rice-milk','أرز باللبن منزلي','snack',['rice','milk'],['لبن','ألبان'],30,'أرز مطهو باللبن.','اللبن ← بديل نباتي مناسب.','حلو منزلي اختياري.',['مصري']],
['tomato-beans','فاصوليا بالطماطم والعيش','dinner',['beans','tomato','bread'],['قمح','جلوتين'],20,'فاصوليا مطهوة بصلصة الطماطم مع عيش.','العيش ← أرز أو بديل خالٍ من القمح.','وجبة منزلية بسيطة.',['مصري','اقتصادي','نباتي']],
['corn-chicken','سلطة دجاج وذرة','lunch',['chicken','carrot','tomato'],[],15,'دجاج مطهو مع خضار وذرة.','الدجاج ← حمص أو فاصوليا.','خيار سريع قابل للتعديل.',['سريع']],
['fava-wrap','ساندويتش فول بالخضار','snack',['fava','bread','tomato','cucumber'],['قمح','جلوتين'],7,'فول مع خضار داخل عيش بلدي.','العيش ← بديل خالٍ من القمح أو بطاطس.','سناك مصري عملي.',['مصري','اقتصادي','نباتي']],
['fruit-yogurt','طبق فاكهة وزبادي','breakfast',['yogurt','banana','orange'],['لبن','ألبان'],4,'زبادي مع موز وبرتقال.','الزبادي ← بديل نباتي آمن.','إفطار سريع.',['سريع']]
 ,['fava-bowl','طبق فول بالطماطم بدون عيش','breakfast',['fava','tomato','onion'],[],8,'فول مدمس مع طماطم وبصل وليمون.','يمكن إضافة خضار آخر تحبه.','اختيار نباتي لا يحتوي على الخبز أو الألبان أو البيض.',['مصري','اقتصادي','نباتي']],
['fruit-bowl','طبق فاكهة مشكل','breakfast',['banana','apple','orange'],[],4,'موز وتفاح وبرتقال مقطع.','اختار فواكه موسمية تحبها بدل أي نوع غير مفضل.','اختيار بسيط من الفاكهة دون ألبان أو بيض.',['نباتي','سريع']]
].map(x=>({id:x[0],name:x[1],type:x[2],ingredients:x[3],allergens:x[4],prep:x[5],desc:x[6],subs:x[7],reason:x[8],tags:x[9]}));
const drinks=[
['مياه','مشروب أساسي','الماء خيار مناسب للترطيب. استجب للعطش والظروف وتعليمات المختص؛ لا يحسب التطبيق كمية شخصية من InBody.'],
['لبن','مشروب غذائي','يوفر سوائل وعناصر غذائية، لكنه يحتوي على ألبان.'],
['زبادي سائل','مشروب غذائي','تحقق من المكونات والسكر المضاف ووجود الألبان.'],
['كركديه غير محلى','مشروب عشبي','يمكن تناوله باردًا أو دافئًا؛ لا تستخدمه كعلاج أو بدل الماء.'],
['نعناع','مشروب عشبي','مشروب عشبي دون افتراض فوائد علاجية.'],
['يانسون','مشروب عشبي','راعِ أي حساسية أو تعليمات طبية.'],
['شاي','مشروب يحتوي كافيين','يحتوي على كافيين؛ راعِ العمر ووقت تناوله.'],
['قهوة','مشروب يحتوي كافيين','تحتوي على كافيين؛ للمراهقين تجنب الاعتماد عليها وراعِ إرشادات ولي الأمر والطبيب.'],
['عصير برتقال','عصير','العصير يختلف عن الفاكهة الكاملة ولا يُعد بديلًا أساسيًا للماء.'],
['سموذي فاكهة','مشروب غذائي','تختلف مكوناته حسب الفاكهة واللبن أو الزبادي؛ راجع الحساسية.']
].map(x=>({name:x[0],kind:x[1],note:x[2]}));
const norm=s=>String(s||'').toLocaleLowerCase('ar').normalize('NFKC').replace(/[\u064B-\u065F\u0670]/g,'').trim();
const split=s=>String(s||'').split(/[,،;\n]+/).map(x=>x.trim()).filter(Boolean);
const allergyGroups=[
{keys:['لبن','حليب','ألبان','لاكتوز','milk','dairy'],tag:'لبن'},
{keys:['بيض','egg'],tag:'بيض'},{keys:['سمك','تونة','fish'],tag:'سمك'},
{keys:['جمبري','قشريات','shellfish','shrimp'],tag:'قشريات'},
{keys:['مكسرات','لوز','بندق','جوز','فستق','كاجو','nuts','almond','walnut'],tag:'مكسرات'},
{keys:['فول سوداني','peanut'],tag:'فول سوداني'},{keys:['سمسم','طحينة','sesame','tahini'],tag:'سمسم'},
{keys:['قمح','جلوتين','عيش','خبز','مكرونة','دقيق','wheat','gluten'],tag:'قمح/جلوتين'}
];
function allergyTags(p){const out=[];for(const term of split(p.allergy||p.allergies)){const t=norm(term),g=allergyGroups.find(x=>x.keys.some(k=>norm(k)===t||t.includes(norm(k))));out.push(g?g.tag:'unknown:'+t)}return out}
function food(id,custom){return foods.find(x=>x.id===id)||custom.find(x=>x.id===id)}
function textOf(r,custom){return norm(r.name+' '+r.desc+' '+r.ingredients.map(id=>food(id,custom)?.name||id).join(' ')+' '+r.tags.join(' '))}
function allowed(r,p,custom){
 const text=textOf(r,custom),allergies=allergyTags(p),avoid=split((p.avoid||'')+','+(p.dislike||'')).map(norm),ingredientAllergens=r.ingredients.flatMap(id=>food(id,custom)?.allergens||[]),allergenList=[...(r.allergens||[]),...ingredientAllergens];
 if(allergies.some(a=>a.startsWith('unknown:')?text.includes(a.slice(8)):allergenList.some(t=>{const tag=norm(t).replace(/محتمل/g,'').trim(),wanted=norm(a);return tag.includes(wanted)||wanted.includes(tag)||(wanted.includes('جلوتين')&&tag.includes('جلوتين'))})))return false;
 if(avoid.some(t=>t&&text.includes(t)))return false;
 if(p.pattern==='vegetarian'&&r.ingredients.some(id=>['chicken','fish','tuna','beef','shrimp'].includes(id)))return false;
 if(p.pattern==='no-fish'&&r.ingredients.some(id=>['fish','tuna','shrimp'].includes(id)))return false;
 if(p.pattern==='no-meat'&&r.ingredients.some(id=>['chicken','fish','tuna','beef','shrimp'].includes(id)))return false;
 if(p.pattern==='no-meat'&&r.ingredients.some(id=>['chicken','beef','shrimp'].includes(id)))return false;
 const limit=Number(p.timeLimit)||0;if(limit>0&&r.prep>limit)return false;
 return true;
}
function score(r,p,custom){const text=textOf(r,custom),fav=split(p.fav||p.favorites).map(norm),cuisine=split(p.cuisine||'').map(norm),budget=norm(p.budget||'');let n=0;for(const t of fav)if(t&&text.includes(t))n+=12;for(const t of cuisine)if(t&&text.includes(t))n+=7;if(/اقتصادي|محدود|low budget|cheap/.test(budget)&&r.tags.includes('اقتصادي'))n+=8;if(/مصري|بيت|منزلي/.test(budget)&&r.tags.includes('مصري'))n+=5;if(Number(p.timeLimit)>0&&r.prep<=Number(p.timeLimit))n+=2;return n}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function recommend(p,custom,day,rotation){
 const ok=recipes.filter(r=>allowed(r,p,custom)),types=['breakfast','lunch','dinner','snack'];
 const seed=hash(JSON.stringify({pattern:p.pattern,fav:p.fav,cuisine:p.cuisine,dislike:p.dislike,allergy:p.allergy,avoid:p.avoid,budget:p.budget,timeLimit:p.timeLimit,day}));
 return types.map((type,k)=>{const pool=ok.filter(r=>r.type===type).sort((a,b)=>score(b,p,custom)-score(a,p,custom)||a.id.localeCompare(b.id));if(!pool.length)return {type,recipe:null};const span=Math.min(pool.length,Math.max(1,Math.min(5,pool.length)));return {type,recipe:pool[(seed+(Number(rotation)||0)*17+k*11)%span]}})
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function nutrient(f){return '<div class="lc-food-highlights"><b>معلومات غذائية عامة</b><p>'+esc(f.highlights||f.note||'لم تُضف معلومات غذائية لهذا الطعام بعد.')+'</p></div><small>وصف نوعي للمكونات الغذائية، وليس حسابًا للسعرات أو حصة شخصية. تختلف القيم الفعلية حسب الصنف والتحضير والمنتج.</small>'}
function renderMeals(root,c){
 const n=c.getState(),p=c.profile||{},custom=Array.isArray(n.customFoods)?n.customFoods:[],day=n.selectedMealDay||c.today(),rotation=Number(n.mealRotation)||0,days=c.weekDates(),favs=Array.isArray(n.favoriteMeals)?n.favoriteMeals:[];
 if(String(p.healthConditions||'').trim()&&!p.healthReviewed){root.innerHTML='<div class="sn-wrap sn-v2 sn-v3-premium lc-food-engine"><section class="sn-hero"><div class="sn-kicker">HEALTH SAFETY CHECK</div><h2>مراجعة الحالة الصحية مطلوبة</h2><p>تم تسجيل حالة صحية في ملفك. أوقفنا اقتراح الوجبات التلقائي مؤقتًا حتى يراجع مختص صحي القيود المناسبة لحالتك.</p></section><section class="sn-section"><h3>الحالات المسجلة</h3><p>'+esc(p.healthConditions)+'</p>'+(p.medications?'<h3>الأدوية المسجلة</h3><p>'+esc(p.medications)+'</p>':'')+'<p class="sn-v3-muted">لا يستنتج التطبيق حمية أو كميات علاجية من اسم المرض أو الأدوية أو InBody. لا تعتمد على مربع التأكيد وحده لتحديد طعام آمن.</p><button class="btn secondary" onclick="snV3Open(\'profile\')">مراجعة الملف الصحي</button></section></div>';return;}
 const base=new Date(day+'T12:00:00'),nextDays=Array.from({length:7},(_,i)=>{const d=new Date(base);d.setDate(d.getDate()+i);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}),week=nextDays.map(d=>({date:d,items:recommend(p,custom,d,rotation)})),selected=week.find(x=>x.date===day)||week[0],labels={breakfast:'الإفطار',lunch:'الغداء',dinner:'العشاء',snack:'سناك'};
 const reasonFor=(r)=>{const t=textOf(r,custom),fav=split(p.fav||p.favorites).map(norm);if(fav.some(v=>v&&t.includes(v)))return 'لأنها تحتوي على مكونات ذكرتها ضمن الأطعمة المفضلة.';if(split(p.cuisine||'').some(v=>v&&t.includes(norm(v))))return 'لأنها من نوع المطبخ الذي اخترته.';if(p.pattern==='vegetarian')return 'تتوافق مع نمط الطعام النباتي المسجل.';if(p.pattern==='no-fish')return 'لا تحتوي على السمك أو المأكولات البحرية التي استبعدتها.';if(p.pattern==='no-meat')return 'تتوافق مع اختيارك تجنب اللحوم والأسماك.';if(/اقتصادي|محدود/.test(norm(p.budget||''))&&r.tags.includes('اقتصادي'))return 'اختيار منزلي اقتصادي نسبيًا حسب تفضيل الميزانية.';if(Number(p.timeLimit)>0&&r.prep<=Number(p.timeLimit))return 'وقت التحضير يناسب الوقت الذي حددته.';return 'تم اختيارها من المكتبة لأنها لا تتعارض مع القيود والتفضيلات المسجلة.'};
 const cards=selected.items.map(x=>{const r=x.recipe;if(!r)return '<article class="lc-food-card"><b>'+labels[x.type]+'</b><p>لم نجد اقتراحًا يطابق القيود المسجلة. راجع بيانات الحساسية أو القيود مع مختص قبل تعديلها.</p></article>';return '<article class="lc-food-card"><div class="lc-food-cardhead"><span>'+labels[x.type]+'</span><button onclick="snV3Favorite(\''+esc(r.name).replace(/'/g,"\\'")+'\')">'+(favs.includes(r.name)?'★ محفوظ':'☆ احفظ')+'</button></div><h3>'+esc(r.name)+'</h3><p>'+esc(r.desc)+'</p><div class="lc-food-ingredients"><b>المكونات</b><p>'+r.ingredients.map(id=>esc(food(id,custom)?.name||id)).join(' · ')+'</p></div><div class="lc-food-ingredients"><b>بدائل ممكنة</b><p>'+esc(r.subs)+'</p></div><div class="lc-food-meta"><span>وقت التحضير التقريبي: '+r.prep+' دقيقة</span><span>سبب الترشيح: '+esc(reasonFor(r))+'</span></div><small>لا توجد أوزان شخصية هنا. كميات الجرام لا تظهر إلا من خطة مختص مؤهل ومدخلة كما هي.</small></article>'}).join('');
 const daysHtml=week.map(x=>'<button class="lc-food-day '+(x.date===day?'active':'')+'" onclick="snV3MealDay(\''+x.date+'\')"><b>'+['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][new Date(x.date+'T12:00:00').getDay()]+'</b><small>'+x.date.slice(8)+'</small><span>'+x.items.filter(y=>y.recipe).length+' اقتراحات</span></button>').join('');
 root.innerHTML='<div class="sn-wrap sn-v2 sn-v3-premium lc-food-engine"><section class="sn-hero"><div class="sn-kicker">PERSONAL FOOD ENGINE</div><h2>مكتبة وجباتك واقتراحاتك</h2><p>اقتراحات من قاعدة جاهزة تتغير حسب ملفك، وتحترم الحساسية وما لا تفضله.</p></section><div class="sn-v3-actions"><button class="btn secondary" onclick="snV3Back()">← الرئيسية</button><button class="btn secondary" onclick="snV3Open(\'profile\')">تعديل التفضيلات</button><button class="btn secondary" onclick="snV3Open(\'library\')">مكتبة الطعام</button><button class="btn" onclick="snV3RefreshMeals()">اقتراحات أخرى ↻</button></div><section class="sn-section"><h3>خطة الأسبوع</h3><div class="lc-food-week">'+daysHtml+'</div><p class="sn-v3-muted">اختار اليوم لعرض اقتراحات الإفطار والغداء والعشاء والسناك.</p></section><section class="sn-section"><h3>اقتراحات يوم '+esc(day)+'</h3>'+cards+'</section><section class="sn-section"><h3>حدود التخصيص</h3><p>'+(c.inbody?'تدخل بيانات InBody في التخصيص إلى جانب العمر والنشاط والحالة الصحية والتفضيلات؛ وتساعد على تكوين صورة أشمل قبل ترتيب اقتراحات الطعام. لا يُستخدم التقرير منفردًا لتحديد احتياج علاجي.':'لا يوجد تقرير InBody محفوظ؛ لذلك يخصص النظام الاقتراحات حاليًا وفق التفضيلات والقيود والبيانات المتاحة في الملف.')+'</p><p>'+(Number(p.age)>0&&Number(p.age)<18?'لأن العمر أقل من 18 سنة، هذه أفكار عامة وليست حمية أو أهدافًا غذائية.':'الأفكار العامة لا تستبدل تقييم المختص.')+'</p></section></div>';
}
function renderLibrary(root,c){
 const n=c.getState(),custom=Array.isArray(n.customFoods)?n.customFoods:[],all=[...foods,...custom],q=norm(c.query||''),list=all.filter(f=>!q||norm(f.name+' '+f.cat).includes(q));
 const fhtml=list.map(f=>'<article class="lc-food-item" data-lc-search="'+esc(f.name+' '+f.cat)+'"><b>'+esc(f.name)+'</b><small>'+esc(f.cat)+'</small>'+nutrient(f)+'</article>').join('')||'<p>لا توجد نتيجة. يمكنك إضافة طعام جديد إلى مكتبتك.</p>';
 const rhtml=recipes.filter(r=>!q||textOf(r,custom).includes(q)).map(r=>'<article class="lc-food-item" data-lc-search="'+esc(r.name+' '+r.desc+' '+r.ingredients.map(id=>food(id,custom)?.name||id).join(' '))+'"><b>'+esc(r.name)+'</b><small>'+({breakfast:'إفطار',lunch:'غداء',dinner:'عشاء',snack:'سناك'}[r.type])+' · '+r.prep+' دقيقة تقريبًا</small><p>'+esc(r.desc)+'</p><small>المكونات: '+r.ingredients.map(id=>esc(food(id,custom)?.name||id)).join('، ')+'</small></article>').join('');
 const dhtml=drinks.filter(d=>!q||norm(d.name+' '+d.kind+' '+d.note).includes(q)).map(d=>'<article class="lc-food-item" data-lc-search="'+esc(d.name+' '+d.kind+' '+d.note)+'"><b>'+esc(d.name)+'</b><small>'+esc(d.kind)+'</small><p>'+esc(d.note)+'</p></article>').join('');
 root.innerHTML='<div class="sn-wrap sn-v2 sn-v3-premium lc-food-engine"><section class="sn-hero"><div class="sn-kicker">FOOD KNOWLEDGE BASE</div><h2>مكتبة الطعام والوصفات</h2><p>ابحث عن طعام أو وجبة أو مشروب. تعرض المكتبة معلومات غذائية عامة، لا سعرات أو حصصًا شخصية.</p></section><div class="sn-v3-actions"><button class="btn secondary" onclick="snV3Back()">← الرئيسية</button><button class="btn secondary" onclick="snV3Open(\'meals\')">اقتراح وجباتي</button></div><label class="lc-food-search">⌕ <input id="lc-food-search" placeholder="ابحث عن طعام أو وصفة أو مشروب" value="'+esc(c.query||'')+'" oninput="LC_FOOD_CATALOG.search(this.value)"></label><section class="sn-section"><h3>الأطعمة والمكونات ('+list.length+')</h3>'+fhtml+'</section><section class="sn-section"><h3>الوجبات والوصفات</h3>'+rhtml+'</section><section class="sn-section"><h3>المشروبات والترطيب</h3>'+dhtml+'<p class="sn-v3-muted">لا يحسب النظام هدف شرب من الوزن أو TBW أو InBody.</p></section><section class="sn-section"><h3>إضافة طعام جديد إلى مكتبتك</h3><p class="sn-v3-muted">سيُحفظ داخل حسابك فقط. لا تضف بيانات غذائية إلا من ملصق موثوق أو مصدر واضح.</p><div class="sn-v3-grid"><label class="sn-v3-field">اسم الطعام<input id="lc-new-name"></label><label class="sn-v3-field">التصنيف<input id="lc-new-cat"></label><label class="sn-v3-field">مسببات الحساسية<input id="lc-new-allergens" placeholder="مثل: لبن، قمح"></label><label class="sn-v3-field">ملاحظات<input id="lc-new-note"></label></div><button class="btn" onclick="LC_FOOD_CATALOG.addCustom()">إضافة إلى مكتبتي</button></section></div>';
}
function search(q){const term=norm(q);document.querySelectorAll('[data-lc-search]').forEach(el=>{el.style.display=norm(el.dataset.lcSearch||'').includes(term)?'':'none'})}
function addCustom(){const n=state.nutrition||(state.nutrition={}),name=document.getElementById('lc-new-name')?.value.trim(),cat=document.getElementById('lc-new-cat')?.value.trim()||'أطعمة أضافها المستخدم',allergens=document.getElementById('lc-new-allergens')?.value.trim()||'',note=document.getElementById('lc-new-note')?.value.trim()||'';if(!name){toast('اكتب اسم الطعام أولًا.');return}if(!Array.isArray(n.customFoods))n.customFoods=[];if(n.customFoods.some(x=>norm(x.name)===norm(name))){toast('الطعام موجود بالفعل في قائمتك.');return}n.customFoods.push({id:'custom_'+Date.now().toString(36),name,cat,tags:['مضاف من المستخدم'],allergens:split(allergens),note,highlights:note||'لم تُضف معلومات غذائية لهذا الطعام بعد.'});if(typeof save==='function'&&save()!==false){toast('تمت إضافة الطعام إلى مكتبتك الشخصية.');const root=document.querySelector('.lc-food-engine');if(root)renderLibrary(root,{getState:()=>state.nutrition,query:''})}else{n.customFoods.pop();toast('تعذر حفظ الطعام.')}}
window.LC_FOOD_CATALOG={foods,recipes,drinks,renderMeals,renderLibrary,recommendForProfile(p,day='test-day',rotation=0){return recommend(p,[],day,rotation).map(x=>({type:x.type,name:x.recipe?.name||null,allergens:x.recipe?.allergens||[],ingredients:x.recipe?.ingredients||[]}))},renderBeverages(){return '<section class="sn-section"><h3>مكتبة المشروبات</h3>'+drinks.map(d=>'<article class="lc-food-item"><b>'+esc(d.name)+'</b><small>'+esc(d.kind)+'</small><p>'+esc(d.note)+'</p></article>').join('')+'</section>'},search,addCustom};
const st=document.createElement('style');st.id='lc-food-engine-style';st.textContent='.lc-food-engine{max-width:980px!important;margin:0 auto;padding-bottom:34px;display:grid;gap:16px}.lc-food-engine .sn-hero{background:radial-gradient(ellipse at 90% 0%,#c5ec9a2b,transparent 35%),linear-gradient(135deg,#21443d,#102530)!important;border:1px solid #527365!important;border-radius:25px;padding:25px}.lc-food-engine .sn-section{background:linear-gradient(145deg,#172d31,#10232c)!important;border:1px solid #35524b!important;border-radius:20px;padding:18px}.lc-food-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px}.lc-food-day{display:grid;gap:5px;justify-items:center;padding:10px 3px;border-radius:12px;border:1px solid #405b52;background:#0c2028;color:#eaf2e9}.lc-food-day small,.lc-food-day span{font-size:10px;color:#b4c8b9}.lc-food-day.active{border-color:#d1ee9a;background:#294638}.lc-food-card,.lc-food-item{padding:14px;margin:10px 0;border:1px solid #3a5a50;border-radius:15px;background:linear-gradient(145deg,#1a3536,#10252d)}.lc-food-card h3{margin:8px 0;color:#f2f5e9}.lc-food-card p,.lc-food-item p{font-size:12px;line-height:1.8;color:#c5d5c8}.lc-food-cardhead{display:flex;justify-content:space-between;gap:10px;align-items:center;color:#d0ef9d;font-size:12px}.lc-food-cardhead button{border:1px solid #66865c;background:#203d34;color:#e1f2bd;padding:7px 10px;border-radius:10px}.lc-food-ingredients{margin-top:10px;padding:10px;border-radius:11px;background:#0b1e27}.lc-food-ingredients b{font-size:12px;color:#d0ef9d}.lc-food-meta{display:grid;gap:5px;margin:10px 0;color:#b9d0c0;font-size:11px;line-height:1.7}.lc-food-item small{display:block;color:#a9c0b2;font-size:11px;margin:4px 0}.lc-food-search{display:flex;align-items:center;gap:8px;padding:12px;border:1px solid #3e5d53;border-radius:13px;background:#0b1e27;color:#d2f09f}.lc-food-search input{width:100%;background:transparent;border:0;outline:0;color:white}.lc-nutrient-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:9px 0}.lc-nutrient-grid span{font-size:11px;color:#c4d7ca;padding:6px;border-radius:8px;background:#102832}.lc-nutrient-grid b{color:#d1ef9c}@media(max-width:600px){.lc-food-week{gap:4px}.lc-food-day{font-size:11px;padding:8px 1px}.lc-food-card{padding:12px}.lc-nutrient-grid{grid-template-columns:1fr}}';document.head.appendChild(st);
})();