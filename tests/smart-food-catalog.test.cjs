const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const source = fs.readFileSync(path.join(__dirname, '..', 'smart-food-catalog.js'), 'utf8');
const nodes = [
  { dataset: { lcSearch: 'فول مدمس' }, style: {} },
  { dataset: { lcSearch: 'سمك بلطي' }, style: {} }
];
const fields = {
  'lc-new-name': { value: 'جرجير' },
  'lc-new-cat': { value: 'خضار' },
  'lc-new-allergens': { value: '' },
  'lc-new-note': { value: 'اختبار محلي' }
};
const sandbox = {
  window: {},
  state: { nutrition: {} },
  document: {
    createElement: () => ({ style: {}, textContent: '' }),
    head: { appendChild() {} },
    getElementById: id => fields[id] || null,
    querySelector: () => null,
    querySelectorAll: () => nodes
  },
  toast() {},
  save: () => true
};
vm.runInNewContext(source, sandbox);
const engine = sandbox.window.LC_FOOD_CATALOG;
assert.ok(engine, 'catalog module should expose its API');
assert.ok(engine.foods.length >= 25, 'food catalog should contain a useful starter library');
assert.ok(engine.recipes.length >= 25, 'recipe catalog should contain varied meals');
assert.ok(engine.drinks.length >= 8, 'drink library should contain hydration choices');

const profileA = {
  age: 16, pattern: 'vegetarian', fav: 'عدس، فول، حمص', dislike: 'بيض',
  allergy: 'لبن، قمح', avoid: '', budget: 'اقتصادي', cuisine: 'مصري', timeLimit: '35'
};
const profileB = {
  age: 35, pattern: 'no-fish', fav: 'دجاج، أرز', dislike: 'فول، عدس',
  allergy: 'لبن، بيض', avoid: '', budget: '', cuisine: '', timeLimit: '40'
};
const a = engine.recommendForProfile(profileA, '2027-01-01');
const b = engine.recommendForProfile(profileB, '2027-01-01');
assert.notDeepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), 'different profiles should receive different plans');

const forbiddenA = new Set(['egg','chicken','fish','tuna','beef','shrimp','milk','yogurt','cottage','bread','pasta','bulgur','oats']);
const forbiddenB = new Set(['milk','yogurt','cottage','egg','fish','tuna','shrimp']);
for (const item of a) for (const id of item.ingredients) assert.ok(!forbiddenA.has(id), 'profile A allergy/diet exclusion must be respected: '+id);
for (const item of b) for (const id of item.ingredients) assert.ok(!forbiddenB.has(id), 'profile B allergy/diet exclusion must be respected: '+id);

const sesame = engine.recommendForProfile({ pattern: 'mixed', allergy: 'سمسم' }, '2027-01-01');
for (const item of sesame) assert.ok(!item.ingredients.includes('tahini'), 'sesame allergy must exclude tahini recipes');

const vegetarian = engine.recommendForProfile({ pattern: 'vegetarian' }, '2027-01-01');
const animalFoods = new Set(['chicken','fish','tuna','beef','shrimp']);
for (const item of vegetarian) for (const id of item.ingredients) assert.ok(!animalFoods.has(id), 'vegetarian plans must not include meat or seafood');

engine.search('فول');
assert.equal(nodes[0].style.display, '');
assert.equal(nodes[1].style.display, 'none');

engine.addCustom();
assert.equal(sandbox.state.nutrition.customFoods[0].name, 'جرجير', 'custom foods should be stored in the signed-in user's nutrition state');

console.log('SMART NUTRITION catalog tests passed: data library, profile differentiation, allergy exclusions, vegetarian/no-fish filters, search, and per-account custom food storage.');
