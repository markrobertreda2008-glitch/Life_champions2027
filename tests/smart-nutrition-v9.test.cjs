const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function loadEngine(){
  const window = {};
  const document = {
    getElementById(){ return null; },
    createElement(){ return {}; },
    head: { appendChild(){} }
  };
  const context = {
    window, document, state:{nutrition:{}},
    save(){ return true; }, toast(){}, Date, Number, String, Array, Math, JSON, Set,
    fetch(){ throw new Error('Network must not be called by calculation tests'); }
  };
  vm.runInNewContext(fs.readFileSync('smart-nutrition-egypt-data.js','utf8'), context, {filename:'smart-nutrition-egypt-data.js'});
  vm.runInNewContext(fs.readFileSync('smart-food-catalog.js','utf8'), context, {filename:'smart-food-catalog.js'});
  vm.runInNewContext(fs.readFileSync('smart-nutrition-v9.js','utf8'), context, {filename:'smart-nutrition-v9.js'});
  return window.LC_NUTRITION_ENGINE;
}

test('USDA nutrient mapping retains named nutrients and excludes energy',()=>{
  const e=loadEngine();
  const f=e.normalizeFood({fdcId:123,description:'Test food',dataType:'Foundation Foods',foodNutrients:[
    {nutrientId:1003,value:12.5},{nutrientId:1005,value:30},{nutrientId:1004,value:4},{nutrientId:1008,value:250}
  ]});
  assert.equal(f.nutrients.protein,12.5);
  assert.equal(f.nutrients.carbs,30);
  assert.equal(f.nutrients.fat,4);
  assert.equal(Object.hasOwn(f.nutrients,'energy'),false);
});

test('per-100g nutrient math scales accurately to entered grams',()=>{
  const e=loadEngine();
  const n=e.calculatePer100g({protein:10,carbs:20,fat:5,fiber:3},250);
  assert.equal(n.protein,25);
  assert.equal(n.carbs,50);
  assert.equal(n.fat,12.5);
  assert.equal(n.fiber,7.5);
  assert.equal(Object.hasOwn(n,'energy'),false);
});

test('diary totals sum only nutrients supplied by saved food records',()=>{
  const e=loadEngine();
  const total=e.sumEntries([
    {grams:100,foodSnapshot:{nutrients:{protein:10,fiber:2}}},
    {grams:50,foodSnapshot:{nutrients:{protein:20,carbs:8}}},
    {grams:100,foodSnapshot:{}}
  ]);
  assert.equal(total.protein,20);
  assert.equal(total.fiber,2);
  assert.equal(total.carbs,4);
});

test('recipe filters block declared allergens and unknown allergy labels',()=>{
  const e=loadEngine();
  assert.equal(e.recipeAllowed({ingredients:[],allergens:['لبن']},{allergy:'لبن'}),false);
  assert.equal(e.recipeAllowed({ingredients:[],allergens:[]},{allergy:'حساسية غير معروفة'}),false);
  assert.equal(e.recipeAllowed({ingredients:[],allergens:[]},{allergy:'لا يوجد'}),true);
});

test('diet patterns exclude incompatible recipe ingredients',()=>{
  const e=loadEngine();
  assert.equal(e.recipeAllowed({ingredients:['chicken'],allergens:[]},{pattern:'vegetarian'}),false);
  assert.equal(e.recipeAllowed({ingredients:['fish'],allergens:[]},{pattern:'no-meat'}),false);
  assert.equal(e.recipeAllowed({ingredients:['lentil'],allergens:[]},{pattern:'vegetarian'}),true);
});

test('InBody comparison returns descriptive differences without targets',()=>{
  const e=loadEngine();
  const d=e.metricDifference({weight:'60'},{weight:'62'},'weight','الوزن','كجم');
  assert.equal(d.d,2);
  assert.equal(d.p,200/60);
  assert.equal(d.label,'الوزن');
});


test('Egyptian NNI reference foods are searchable and carry traceable per-100g data',()=>{
  const e=loadEngine();
  const foods=e.egyptSearch('عيش بلدي');
  assert.ok(foods.length>0);
  const baladi=foods.find(f=>f.id==='nni-baladi-bread');
  assert.ok(baladi);
  assert.equal(baladi.nutrients.protein,8.8);
  assert.equal(baladi.nutrients.water,35.3);
  assert.equal(baladi.basis,'100 g edible portion');
  assert.match(baladi.source,/National Nutrition Institute/);
  assert.equal(Object.hasOwn(baladi.nutrients,'energy'),false);
});

test('Egyptian data keeps different preparation states distinct',()=>{
  const e=loadEngine();
  const rice=e.egyptSearch('أرز أبيض جاف').find(f=>f.id==='nni-rice');
  const bread=e.egyptSearch('عيش بلدي').find(f=>f.id==='nni-baladi-bread');
  assert.equal(rice.preparation,'جاف');
  assert.equal(bread.preparation,'جاهز للأكل');
});


test('Egyptian food reference includes a substantial set of distinct records',()=>{
  const e=loadEngine();
  assert.ok(e.egyptSearch('موز').length>0);
  assert.ok(e.nutrients.some(n=>n.key==='thiamine'));
  assert.ok(e.nutrients.some(n=>n.key==='riboflavin'));
});


test('Egyptian food dataset and recipe library have meaningful coverage',()=>{
  const e=loadEngine();
  assert.ok(e.egyptCount>=50, 'Expected at least 50 Egyptian reference foods');
  assert.ok(e.recipeCount>=50, 'Expected at least 50 meal ideas');
  assert.equal(e.catalogAudit().length, 0);
});
