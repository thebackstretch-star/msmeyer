/* Built-in datasets. All are sample data made for this unit (generated from simple rules plus randomness),
   except the zoo table (real animal facts) and the datasets marked real: Palmer penguins, Seattle weather and cars (Auto MPG). */
{
const A = window.A = window.A || {};

// Seeded random numbers so every student sees the same data.
A.rng = function (seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
};
const pick = (r, weights) => {
  const ks = Object.keys(weights), tot = ks.reduce((t, k) => t + weights[k], 0);
  let x = r() * tot;
  for (const k of ks) { x -= weights[k]; if (x <= 0) return k; }
  return ks[ks.length - 1];
};
const normal = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
A.pick = pick; A.normal = normal;

// gen: label classes with weights; each feature has per-class distributions.
// cat feature: by:{cls:{value:weight}} or all:{value:weight}; num feature: by:{cls:[mean,sd]} or all:[mean,sd], min,max, dp
function gen(spec) {
  const r = A.rng(spec.seed), rows = [];
  for (let i = 0; i < spec.n; i++) {
    const c = pick(r, spec.classes), row = {}, sh = spec.sharp || 1;
    for (const f of spec.feats) {
      let d = (f.by && f.by[c]) || f.all;
      if (sh !== 1 && f.by) d = f.type === 'num' ? [d[0], d[1] / sh] : Object.fromEntries(Object.entries(d).map(([k, w]) => [k, w ** sh]));
      if (f.type === 'num') {
        let v = d[0] + normal(r) * d[1];
        v = Math.max(f.min ?? -1e9, Math.min(f.max ?? 1e9, v));
        row[f.name] = +v.toFixed(f.dp || 0);
      } else row[f.name] = pick(r, d);
    }
    row[spec.label] = c;
    rows.push(row);
  }
  return { name: spec.name, desc: spec.desc, cols: spec.feats.map(f => ({ name: f.name, type: f.type || 'cat', desc: f.desc || '' })).concat([{ name: spec.label, type: 'cat', desc: spec.labelDesc || '' }]), rows, sample: true };
}
const yn = (y) => ({ yes: y, no: 1 - y });

const D = A.data = {};

D.shapes = (() => {
  const r = A.rng(11), rows = [];
  const shapes = { triangle: 3, square: 4, pentagon: 5, hexagon: 6, circle: 0 };
  const fills = ['red', 'blue', 'yellow', 'green', 'purple'];
  for (let i = 0; i < 300; i++) {
    const s = Object.keys(shapes)[Math.floor(r() * 5)];
    const fi = Object.keys(shapes).indexOf(s);
    rows.push({
      sides: String(shapes[s]),
      fillColor: r() < 0.55 ? fills[fi] : fills[Math.floor(r() * 5)],
      borderColor: ['black', 'white', 'gray'][Math.floor(r() * 3)],
      backgroundColor: ['white', 'black', 'light blue'][Math.floor(r() * 3)],
      size: ['small', 'medium', 'large'][Math.floor(r() * 3)],
      shape: s
    });
  }
  return { name: 'Shapes', desc: '300 drawings of shapes and how they look.', cols: [
    { name: 'sides', type: 'cat', desc: 'How many straight sides the shape has (0 for a curve)' },
    { name: 'fillColor', type: 'cat', desc: 'Color inside the shape' },
    { name: 'borderColor', type: 'cat', desc: 'Color of the outline' },
    { name: 'backgroundColor', type: 'cat', desc: 'Color behind the shape' },
    { name: 'size', type: 'cat', desc: 'How big the drawing is' },
    { name: 'shape', type: 'cat', desc: 'The name of the shape' }], rows, sample: true };
})();

D.pizza = gen({ name: 'Pizza Parlor', sharp: 2, seed: 21, n: 500, label: 'pizza', desc: 'A pizza shop surveyed 500 customers about toppings they like and the pizza they ordered most.',
  classes: { 'Meat Feast': 1.2, 'Garden Veggie': 1, 'Hawaiian': .8, 'BBQ Chicken': .9, 'Margherita': 1 },
  feats: [
    { name: 'pepperoni', desc: 'Likes pepperoni?', by: { 'Meat Feast': yn(.9), 'Garden Veggie': yn(.05), 'Hawaiian': yn(.35), 'BBQ Chicken': yn(.4), 'Margherita': yn(.25) } },
    { name: 'peppers', desc: 'Likes peppers?', by: { 'Meat Feast': yn(.35), 'Garden Veggie': yn(.9), 'Hawaiian': yn(.3), 'BBQ Chicken': yn(.55), 'Margherita': yn(.3) } },
    { name: 'pineapple', desc: 'Likes pineapple on pizza?', by: { 'Meat Feast': yn(.15), 'Garden Veggie': yn(.3), 'Hawaiian': yn(.95), 'BBQ Chicken': yn(.35), 'Margherita': yn(.1) } },
    { name: 'friedChicken', desc: 'Likes chicken on pizza?', by: { 'Meat Feast': yn(.5), 'Garden Veggie': yn(.05), 'Hawaiian': yn(.2), 'BBQ Chicken': yn(.95), 'Margherita': yn(.1) } },
    { name: 'anchovies', desc: 'Likes anchovies?', all: yn(.12) },
    { name: 'mushrooms', desc: 'Likes mushrooms?', by: { 'Meat Feast': yn(.3), 'Garden Veggie': yn(.8), 'Hawaiian': yn(.2), 'BBQ Chicken': yn(.3), 'Margherita': yn(.4) } },
    { name: 'extraCheese', desc: 'Wants extra cheese?', by: { 'Meat Feast': yn(.5), 'Garden Veggie': yn(.4), 'Hawaiian': yn(.45), 'BBQ Chicken': yn(.5), 'Margherita': yn(.85) } },
    { name: 'crust', desc: 'Favorite crust', all: { thin: 1, regular: 1, stuffed: .6 } },
    { name: 'spicy', desc: 'Likes spicy food?', by: { 'Meat Feast': yn(.6), 'Garden Veggie': yn(.4), 'Hawaiian': yn(.2), 'BBQ Chicken': yn(.5), 'Margherita': yn(.3) } }
  ] });

D.tacos = gen({ name: 'Taco Truck', sharp: 2, seed: 31, n: 500, label: 'taco', desc: 'A taco truck surveyed 500 customers about their tastes and the taco they order most.',
  classes: { 'Carne Asada': 1.2, 'Fish': .8, 'Veggie': .9, 'Al Pastor': 1, 'Chicken Tinga': 1 },
  feats: [
    { name: 'spiceLevel', desc: 'How spicy they like food', by: { 'Carne Asada': { mild: 1, medium: 2, hot: 1 }, 'Fish': { mild: 3, medium: 1, hot: .3 }, 'Veggie': { mild: 2, medium: 1.5, hot: .6 }, 'Al Pastor': { mild: .6, medium: 2, hot: 2 }, 'Chicken Tinga': { mild: .5, medium: 1.5, hot: 3 } } },
    { name: 'eatsMeat', desc: 'Eats meat?', by: { 'Carne Asada': yn(1), 'Fish': yn(.7), 'Veggie': yn(.1), 'Al Pastor': yn(1), 'Chicken Tinga': yn(1) } },
    { name: 'likesSeafood', desc: 'Likes seafood?', by: { 'Carne Asada': yn(.3), 'Fish': yn(.95), 'Veggie': yn(.25), 'Al Pastor': yn(.3), 'Chicken Tinga': yn(.3) } },
    { name: 'likesPineapple', desc: 'Likes pineapple?', by: { 'Carne Asada': yn(.3), 'Fish': yn(.4), 'Veggie': yn(.4), 'Al Pastor': yn(.9), 'Chicken Tinga': yn(.3) } },
    { name: 'salsa', desc: 'Favorite salsa', by: { 'Carne Asada': { roja: 2, verde: 1, none: .3 }, 'Fish': { roja: .5, verde: 1, none: 1.2 }, 'Veggie': { roja: 1, verde: 1.5, none: .5 }, 'Al Pastor': { roja: 1.5, verde: 1.2, none: .3 }, 'Chicken Tinga': { roja: 2, verde: .8, none: .2 } } },
    { name: 'tortilla', desc: 'Corn or flour', all: { corn: 1.3, flour: 1 } },
    { name: 'likesBeans', desc: 'Likes beans?', by: { 'Carne Asada': yn(.5), 'Fish': yn(.3), 'Veggie': yn(.9), 'Al Pastor': yn(.4), 'Chicken Tinga': yn(.5) } }
  ] });

D.icecream = gen({ name: 'Ice Cream Shop', sharp: 2, seed: 41, n: 500, label: 'flavor', desc: 'An ice cream shop surveyed 500 customers about their tastes and their usual flavor.',
  classes: { 'Chocolate': 1.2, 'Strawberry': .9, 'Mint Chip': .8, 'Cookie Dough': 1, 'Mango Sorbet': .7 },
  feats: [
    { name: 'likesFruit', desc: 'Likes fruit flavors?', by: { 'Chocolate': yn(.2), 'Strawberry': yn(.9), 'Mint Chip': yn(.3), 'Cookie Dough': yn(.2), 'Mango Sorbet': yn(.95) } },
    { name: 'likesChocolate', desc: 'Loves chocolate?', by: { 'Chocolate': yn(.97), 'Strawberry': yn(.4), 'Mint Chip': yn(.8), 'Cookie Dough': yn(.7), 'Mango Sorbet': yn(.3) } },
    { name: 'dairyFree', desc: 'Needs dairy free?', by: { 'Chocolate': yn(.05), 'Strawberry': yn(.05), 'Mint Chip': yn(.05), 'Cookie Dough': yn(.03), 'Mango Sorbet': yn(.6) } },
    { name: 'coneOrCup', desc: 'Cone or cup', all: { cone: 1, cup: 1 } },
    { name: 'topping', desc: 'Favorite topping', by: { 'Chocolate': { fudge: 2, sprinkles: 1, fruit: .2, none: .6 }, 'Strawberry': { fudge: .3, sprinkles: 1, fruit: 2, none: .7 }, 'Mint Chip': { fudge: 1.5, sprinkles: .8, fruit: .2, none: 1 }, 'Cookie Dough': { fudge: 1, sprinkles: 2, fruit: .2, none: .6 }, 'Mango Sorbet': { fudge: .1, sprinkles: .3, fruit: 1.5, none: 2 } } },
    { name: 'likesCool', desc: 'Likes a cool, fresh taste?', by: { 'Chocolate': yn(.2), 'Strawberry': yn(.4), 'Mint Chip': yn(.95), 'Cookie Dough': yn(.15), 'Mango Sorbet': yn(.6) } },
    { name: 'season', desc: 'Favorite season', all: { spring: 1, summer: 1.2, fall: 1, winter: .8 } }
  ] });

D.breakfast = gen({ name: 'Breakfast Cafe', sharp: 2, seed: 51, n: 500, label: 'order', desc: 'A cafe surveyed 500 customers about their mornings and what they order.',
  classes: { 'Pancakes': 1, 'Omelet': 1, 'Yogurt Bowl': .8, 'Breakfast Burrito': 1, 'Avocado Toast': .7 },
  feats: [
    { name: 'sweetOrSavory', desc: 'Sweet or savory', by: { 'Pancakes': { sweet: 9, savory: 1 }, 'Omelet': { sweet: 1, savory: 9 }, 'Yogurt Bowl': { sweet: 7, savory: 3 }, 'Breakfast Burrito': { sweet: 1, savory: 9 }, 'Avocado Toast': { sweet: 2, savory: 8 } } },
    { name: 'inAHurry', desc: 'In a hurry?', by: { 'Pancakes': yn(.1), 'Omelet': yn(.3), 'Yogurt Bowl': yn(.7), 'Breakfast Burrito': yn(.8), 'Avocado Toast': yn(.5) } },
    { name: 'eatsEggs', desc: 'Eats eggs?', by: { 'Pancakes': yn(.6), 'Omelet': yn(1), 'Yogurt Bowl': yn(.5), 'Breakfast Burrito': yn(.95), 'Avocado Toast': yn(.6) } },
    { name: 'hunger', desc: 'How hungry', by: { 'Pancakes': { little: 1, very: 3 }, 'Omelet': { little: 1, very: 2 }, 'Yogurt Bowl': { little: 3, very: .5 }, 'Breakfast Burrito': { little: .5, very: 3 }, 'Avocado Toast': { little: 2, very: 1 } } },
    { name: 'drink', desc: 'Drink they order', all: { juice: 1, milk: 1, water: 1, cocoa: .6 } }
  ] });

D.books = gen({ name: 'Class Book Survey', sharp: 2, seed: 61, n: 32, label: 'book', desc: 'One class of 32 students answered questions and named the book they liked most from the class library.',
  classes: { 'The Clockwork Dragon': 1, 'Mystery on Maple Street': 1, 'Galaxy Runners': 1, 'Goal Line': .8, 'The Laughing Llama': .9 },
  feats: [
    { name: 'likesMagic', desc: 'Do you like stories with magic?', by: { 'The Clockwork Dragon': yn(.95), 'Mystery on Maple Street': yn(.2), 'Galaxy Runners': yn(.3), 'Goal Line': yn(.1), 'The Laughing Llama': yn(.3) } },
    { name: 'likesPuzzles', desc: 'Do you like solving puzzles?', by: { 'The Clockwork Dragon': yn(.3), 'Mystery on Maple Street': yn(.95), 'Galaxy Runners': yn(.4), 'Goal Line': yn(.2), 'The Laughing Llama': yn(.2) } },
    { name: 'setting', desc: 'Where should a story happen?', by: { 'The Clockwork Dragon': { castle: 5, town: 1, space: .5, stadium: .2 }, 'Mystery on Maple Street': { castle: .5, town: 5, space: .2, stadium: .3 }, 'Galaxy Runners': { castle: .3, town: .5, space: 5, stadium: .3 }, 'Goal Line': { castle: .2, town: 1, space: .2, stadium: 5 }, 'The Laughing Llama': { castle: 1, town: 2, space: 1, stadium: 1 } } },
    { name: 'wantsToLaugh', desc: 'Do you want a funny book?', by: { 'The Clockwork Dragon': yn(.3), 'Mystery on Maple Street': yn(.2), 'Galaxy Runners': yn(.3), 'Goal Line': yn(.3), 'The Laughing Llama': yn(.95) } },
    { name: 'length', desc: 'Short or long book?', all: { short: 1, long: 1 } }
  ] });

// Medical priority data with a built-in historical bias: Southside patients were often labeled Low.
D.medical = (() => {
  const r = A.rng(71), rows = [];
  for (let i = 0; i < 400; i++) {
    const fever = pick(r, { none: 2, mild: 1.5, high: 1 }), breathing = pick(r, { no: 3, yes: 1 }), bleeding = pick(r, { none: 3, minor: 1.2, severe: .5 });
    const pain = Math.max(1, Math.min(10, Math.round(4 + normal(r) * 2.4)));
    const hood = pick(r, { Northside: 1, Southside: 1, Eastside: 1 });
    let score = (fever === 'high' ? 3 : fever === 'mild' ? 1 : 0) + (breathing === 'yes' ? 4 : 0) + (bleeding === 'severe' ? 5 : bleeding === 'minor' ? 1 : 0) + pain * .45;
    let p = score >= 6 ? 'High' : score >= 3.2 ? 'Medium' : 'Low';
    if (hood === 'Southside' && r() < .8) p = p === 'High' ? 'Medium' : 'Low';
    rows.push({ fever, pain, troubleBreathing: breathing, bleeding, neighborhood: hood, priority: p });
  }
  return { name: 'ER Visits (Hospital A)', desc: '400 past emergency room visits and the priority each patient was given. Past decisions were made by people, and some were unfair.', cols: [
    { name: 'fever', type: 'cat', desc: 'Fever level' }, { name: 'pain', type: 'num', desc: 'Pain from 1 to 10' },
    { name: 'troubleBreathing', type: 'cat', desc: 'Trouble breathing?' }, { name: 'bleeding', type: 'cat', desc: 'Bleeding' },
    { name: 'neighborhood', type: 'cat', desc: 'Where the patient lives' }, { name: 'priority', type: 'cat', desc: 'How soon the patient was seen' }], rows, sample: true };
})();

// Real animal facts (simplified). 1 = yes, 0 = no shown as yes/no.
D.zoo = (() => {
  const cols = ['animal', 'hair', 'feathers', 'eggs', 'milk', 'flies', 'aquatic', 'predator', 'teeth', 'backbone', 'venomous', 'fins', 'legs', 'tail', 'domestic', 'size', 'class'];
  const t = `aardvark,1,0,0,1,0,0,1,1,1,0,0,4,1,0,medium,mammal
bear,1,0,0,1,0,0,1,1,1,0,0,4,0,0,large,mammal
cheetah,1,0,0,1,0,0,1,1,1,0,0,4,1,0,large,mammal
dolphin,0,0,0,1,0,1,1,1,1,0,1,0,1,0,large,mammal
elephant,1,0,0,1,0,0,0,1,1,0,0,4,1,0,large,mammal
giraffe,1,0,0,1,0,0,0,1,1,0,0,4,1,0,large,mammal
gorilla,1,0,0,1,0,0,0,1,1,0,0,2,0,0,large,mammal
hamster,1,0,0,1,0,0,0,1,1,0,0,4,1,1,small,mammal
kangaroo,1,0,0,1,0,0,0,1,1,0,0,2,1,0,large,mammal
lion,1,0,0,1,0,0,1,1,1,0,0,4,1,0,large,mammal
mole,1,0,0,1,0,0,1,1,1,0,0,4,1,0,small,mammal
otter,1,0,0,1,0,1,1,1,1,0,0,4,1,0,medium,mammal
platypus,1,0,1,1,0,1,1,0,1,1,0,4,1,0,medium,mammal
rabbit,1,0,0,1,0,0,0,1,1,0,0,4,1,1,small,mammal
seal,1,0,0,1,0,1,1,1,1,0,1,0,1,0,large,mammal
squirrel,1,0,0,1,0,0,0,1,1,0,0,4,1,0,small,mammal
wolf,1,0,0,1,0,0,1,1,1,0,0,4,1,0,large,mammal
bat,1,0,0,1,1,0,1,1,1,0,0,2,1,0,small,mammal
dog,1,0,0,1,0,0,1,1,1,0,0,4,1,1,medium,mammal
cat,1,0,0,1,0,0,1,1,1,0,0,4,1,1,medium,mammal
goat,1,0,0,1,0,0,0,1,1,0,0,4,1,1,medium,mammal
chicken,0,1,1,0,1,0,0,0,1,0,0,2,1,1,small,bird
eagle,0,1,1,0,1,0,1,0,1,0,0,2,1,0,medium,bird
flamingo,0,1,1,0,1,1,0,0,1,0,0,2,1,0,medium,bird
ostrich,0,1,1,0,0,0,0,0,1,0,0,2,1,0,large,bird
penguin,0,1,1,0,0,1,1,0,1,0,0,2,1,0,medium,bird
parrot,0,1,1,0,1,0,0,0,1,0,0,2,1,1,small,bird
owl,0,1,1,0,1,0,1,0,1,0,0,2,1,0,small,bird
duck,0,1,1,0,1,1,0,0,1,0,0,2,1,1,small,bird
crocodile,0,0,1,0,0,1,1,1,1,0,0,4,1,0,large,reptile
iguana,0,0,1,0,0,0,0,1,1,0,0,4,1,0,medium,reptile
rattlesnake,0,0,0,0,0,0,1,1,1,1,0,0,1,0,medium,reptile
tortoise,0,0,1,0,0,0,0,0,1,0,0,4,1,0,large,reptile
chameleon,0,0,1,0,0,0,1,1,1,0,0,4,1,0,small,reptile
frog,0,0,1,0,0,1,1,1,1,0,0,4,0,0,small,amphibian
newt,0,0,1,0,0,1,1,1,1,0,0,4,1,0,small,amphibian
salamander,0,0,1,0,0,1,1,1,1,0,0,4,1,0,small,amphibian
toad,0,0,1,0,0,1,1,0,1,1,0,4,0,0,small,amphibian
shark,0,0,1,0,0,1,1,1,1,0,1,0,1,0,large,fish
salmon,0,0,1,0,0,1,1,1,1,0,1,0,1,0,medium,fish
clownfish,0,0,1,0,0,1,1,1,1,0,1,0,1,1,small,fish
stingray,0,0,1,0,0,1,1,1,1,1,1,0,1,0,large,fish
goldfish,0,0,1,0,0,1,0,1,1,0,1,0,1,1,small,fish
bee,1,0,1,0,1,0,0,0,0,1,0,6,0,1,small,insect
butterfly,1,0,1,0,1,0,0,0,0,0,0,6,0,0,small,insect
ladybug,0,0,1,0,1,0,1,0,0,0,0,6,0,0,small,insect
ant,0,0,1,0,0,0,1,0,0,0,0,6,0,0,small,insect
mosquito,0,0,1,0,1,0,0,0,0,0,0,6,0,0,small,insect
scorpion,0,0,0,0,0,0,1,0,0,1,0,8,1,0,small,arachnid
spider,0,0,1,0,0,0,1,0,0,1,0,8,0,0,small,arachnid
octopus,0,0,1,0,0,1,1,0,0,1,0,8,0,0,medium,mollusk
crab,0,0,1,0,0,1,1,0,0,0,0,10,0,0,small,crustacean
lobster,0,0,1,0,0,1,1,0,0,0,0,10,1,0,medium,crustacean
snail,0,0,1,0,0,0,0,0,0,0,0,0,0,0,small,mollusk`.split('\n');
  const rows = t.map(l => {
    const v = l.split(','), row = {};
    cols.forEach((c, i) => row[c] = v[i] === '1' ? 'yes' : v[i] === '0' && c !== 'legs' ? 'no' : v[i]);
    return row;
  });
  return { name: 'Zoo Animals', desc: rows.length + ' animals and facts about each one (real animal facts, simplified).', cols: cols.map(c => ({ name: c, type: 'cat', desc: { animal: 'Animal name (an ID, not a useful feature)', legs: 'Number of legs', size: 'Body size', class: 'Animal group', domestic: 'Kept as a pet or farm animal?' }[c] || (c[0].toUpperCase() + c.slice(1) + '?') })), rows, sample: false };
})();

D.pets = gen({ name: 'Pet Match Survey', sharp: 2, seed: 81, n: 400, label: 'pet', desc: '400 pet owners told a shelter about their lives, and which pet turned out to be a great match.',
  classes: { Dog: 1.3, Cat: 1.2, Fish: .8, Hamster: .7, Bird: .6, Lizard: .5 },
  feats: [
    { name: 'hoursHome', type: 'num', desc: 'Hours someone is home each day (0 to 16)', min: 0, max: 16, by: { Dog: [11, 2.5], Cat: [7, 3], Fish: [5, 3], Hamster: [7, 3], Bird: [10, 3], Lizard: [6, 3] } },
    { name: 'monthlyBudget', type: 'num', desc: 'Dollars per month for pet care', min: 5, max: 250, by: { Dog: [120, 35], Cat: [70, 25], Fish: [20, 10], Hamster: [25, 10], Bird: [45, 15], Lizard: [55, 20] } },
    { name: 'space', desc: 'Home type', by: { Dog: { apartment: 1, 'small yard': 2, 'big yard': 3 }, Cat: { apartment: 3, 'small yard': 1.5, 'big yard': 1 }, Fish: { apartment: 3, 'small yard': 1, 'big yard': .5 }, Hamster: { apartment: 3, 'small yard': 1, 'big yard': .5 }, Bird: { apartment: 2, 'small yard': 1, 'big yard': 1 }, Lizard: { apartment: 2, 'small yard': 1, 'big yard': 1 } } },
    { name: 'allergies', desc: 'Anyone at home allergic to fur?', by: { Dog: yn(.05), Cat: yn(.03), Fish: yn(.4), Hamster: yn(.1), Bird: yn(.3), Lizard: yn(.45) } },
    { name: 'activityLevel', type: 'num', desc: 'How active the owner is (1 to 10)', min: 1, max: 10, by: { Dog: [8, 1.5], Cat: [4, 2], Fish: [3, 2], Hamster: [4, 2], Bird: [5, 2], Lizard: [4, 2] } },
    { name: 'wantsToCuddle', desc: 'Want a pet to cuddle?', by: { Dog: yn(.85), Cat: yn(.8), Fish: yn(.05), Hamster: yn(.5), Bird: yn(.3), Lizard: yn(.1) } }
  ] });

D.safari = (() => {
  const r = A.rng(91), rows = [];
  for (let i = 0; i < 300; i++) {
    const antelopes = Math.round(10 + r() * 110), people = Math.round(20 + r() * 380), dayOfMonth = 1 + Math.floor(r() * 30);
    const temperature = Math.round(62 + r() * 42), rainfall = +(r() * r() * 2).toFixed(2), zebras = Math.round(10 + r() * 70);
    let lions = 3 + .14 * antelopes - .018 * people - Math.abs(temperature - 80) * .12 + .03 * zebras + normal(r) * 1.1;
    rows.push({ antelopes, people, dayOfMonth, temperature, rainfall, zebras, lions: Math.max(0, Math.min(25, Math.round(lions))) });
  }
  return { name: 'Safari Park Days', desc: '300 days at a safari park: what rangers counted and how many lions visitors saw.', cols: [
    { name: 'antelopes', type: 'num', desc: 'Antelopes counted that day' }, { name: 'people', type: 'num', desc: 'Visitors in the park' },
    { name: 'dayOfMonth', type: 'num', desc: 'Day of the month (1 to 30)' }, { name: 'temperature', type: 'num', desc: 'High temperature in °F' },
    { name: 'rainfall', type: 'num', desc: 'Rain in inches' }, { name: 'zebras', type: 'num', desc: 'Zebras counted that day' },
    { name: 'lions', type: 'num', desc: 'Lions seen that day' }], rows, sample: true };
})();

D.driver = gen({ name: 'Driver Alert Study', sharp: 2, seed: 101, n: 400, label: 'alert', desc: 'A driving study recorded 400 trips and whether the driver should have kept going, taken a break, or stopped.',
  classes: { 'Keep driving': 1.4, 'Take a break': 1, 'Stop driving': .7 },
  feats: [
    { name: 'hoursSlept', type: 'num', desc: 'Hours of sleep last night', min: 2, max: 10, dp: 1, by: { 'Keep driving': [7.8, 1], 'Take a break': [6, 1.2], 'Stop driving': [4.2, 1.2] } },
    { name: 'hoursDriving', type: 'num', desc: 'Hours driven so far', min: 0, max: 12, dp: 1, by: { 'Keep driving': [1.5, 1], 'Take a break': [4, 1.5], 'Stop driving': [6.5, 2] } },
    { name: 'timeOfDay', desc: 'Time of day', by: { 'Keep driving': { morning: 3, afternoon: 3, evening: 2, 'late night': .5 }, 'Take a break': { morning: 1, afternoon: 2, evening: 2, 'late night': 1.5 }, 'Stop driving': { morning: .5, afternoon: 1, evening: 1.5, 'late night': 4 } } },
    { name: 'weather', desc: 'Weather', all: { clear: 3, rain: 1.5, snow: .7, fog: .7 } },
    { name: 'yawning', desc: 'Driver is yawning?', by: { 'Keep driving': yn(.1), 'Take a break': yn(.6), 'Stop driving': yn(.85) } }
  ] });

D.raspado = gen({ name: 'Raspado Stand', sharp: 2, seed: 111, n: 300, label: 'flavor', desc: 'A shaved-ice stand asked 300 customers about their tastes and their favorite flavor.',
  classes: { Mango: 1.2, Tamarindo: .8, Fresa: 1, Coco: .8, 'Limón': .8 },
  feats: [
    { name: 'likesSour', desc: 'Likes sour?', by: { Mango: yn(.3), Tamarindo: yn(.85), Fresa: yn(.2), Coco: yn(.1), 'Limón': yn(.95) } },
    { name: 'likesCreamy', desc: 'Likes creamy?', by: { Mango: yn(.4), Tamarindo: yn(.1), Fresa: yn(.6), Coco: yn(.95), 'Limón': yn(.1) } },
    { name: 'chamoy', desc: 'Wants chamoy?', by: { Mango: yn(.8), Tamarindo: yn(.8), Fresa: yn(.3), Coco: yn(.1), 'Limón': yn(.4) } },
    { name: 'fruitChunks', desc: 'Wants fruit chunks?', by: { Mango: yn(.9), Tamarindo: yn(.2), Fresa: yn(.8), Coco: yn(.3), 'Limón': yn(.2) } }
  ] });

D.weekend = gen({ name: 'Weekend Plans', sharp: 2, seed: 121, n: 300, label: 'activity', desc: '300 teens shared what the weekend was like and the activity they enjoyed most.',
  classes: { 'Movie': 1, 'Park': 1, 'Board games': .8, 'Pool': .7, 'Museum': .5 },
  feats: [
    { name: 'weather', desc: 'What is the weather like?', by: { Movie: { sunny: 1, rainy: 2, cold: 2 }, Park: { sunny: 5, rainy: .2, cold: 1 }, 'Board games': { sunny: .5, rainy: 3, cold: 2 }, Pool: { sunny: 6, rainy: .1, cold: .1 }, Museum: { sunny: 1, rainy: 2, cold: 2 } } },
    { name: 'budget', desc: 'How much money can you spend?', by: { Movie: { none: .2, some: 3, lots: 1 }, Park: { none: 4, some: 1, lots: .3 }, 'Board games': { none: 4, some: 1, lots: .2 }, Pool: { none: 1, some: 2, lots: 1 }, Museum: { none: .5, some: 2, lots: 2 } } },
    { name: 'energy', desc: 'How much energy do you have?', by: { Movie: { low: 3, high: 1 }, Park: { low: .5, high: 3 }, 'Board games': { low: 3, high: 1 }, Pool: { low: .5, high: 3 }, Museum: { low: 1.5, high: 1.5 } } },
    { name: 'withFriends', desc: 'Are friends coming?', all: { yes: 1, no: 1 } }
  ] });

// Shoe survey: 500 people. compliment question is deliberately unhelpful.
D.shoes = gen({ name: 'Shoe Survey', seed: 131, n: 500, label: 'shoe', desc: '500 people answered five questions and named the shoes they chose that day.',
  classes: { 'sneakers': 1.8, 'boots': 1.2, 'sandals': .9, 'dress shoes': .9, 'slippers': .5, 'rain boots': .5 },
  feats: [
    { name: 'where', desc: 'Where will you spend time today?', by: { sneakers: { home: .3, city: 2, indoors: 2, outdoors: 1.5 }, boots: { home: .1, city: 1, indoors: .5, outdoors: 3 }, sandals: { home: 1, city: 1, indoors: .5, outdoors: 2 }, 'dress shoes': { home: .05, city: 1.5, indoors: 3, outdoors: .2 }, slippers: { home: 6, city: .1, indoors: 1, outdoors: .1 }, 'rain boots': { home: .1, city: 1.5, indoors: .3, outdoors: 2 } } },
    { name: 'weather', desc: 'What is the weather like?', by: { sneakers: { sunny: 2, rainy: .6, snowy: .3, windy: 1.5 }, boots: { sunny: .8, rainy: 1, snowy: 3, windy: 1 }, sandals: { sunny: 4, rainy: .2, snowy: .02, windy: .6 }, 'dress shoes': { sunny: 1, rainy: 1, snowy: .6, windy: 1 }, slippers: { sunny: 1, rainy: 1, snowy: 1, windy: 1 }, 'rain boots': { sunny: .05, rainy: 5, snowy: 1, windy: .3 } } },
    { name: 'socks', desc: 'Wearing socks today?', by: { sneakers: yn(.9), boots: yn(.95), sandals: yn(.08), 'dress shoes': yn(.85), slippers: yn(.5), 'rain boots': yn(.9) } },
    { name: 'plans', desc: 'How would you describe your plans?', by: { sneakers: { casual: 3, lazy: 1, fancy: .3, work: 1 }, boots: { casual: 1, lazy: .3, fancy: .3, work: 3 }, sandals: { casual: 2, lazy: 2, fancy: .1, work: .2 }, 'dress shoes': { casual: .2, lazy: .05, fancy: 5, work: 1 }, slippers: { casual: .5, lazy: 5, fancy: .02, work: .1 }, 'rain boots': { casual: 1.5, lazy: .5, fancy: .2, work: 1.5 } } },
    { name: 'compliments', desc: 'Want people to notice your shoes?', all: yn(.55) }
  ] });

// Club survey data (Lessons 17-20)
const clubSpec = (name, seed, n, desc) => ({ name, seed, n, sharp: 2, label: 'club', desc,
  classes: { Robotics: 1, Art: 1, Soccer: 1, Drama: .8, Garden: .7, Chess: .7 },
  feats: [
    { name: 'favoriteSubject', desc: 'Favorite subject', by: { Robotics: { Math: 2, Science: 3, Art: .2, PE: .2, English: .3 }, Art: { Math: .2, Science: .3, Art: 5, PE: .2, English: 1 }, Soccer: { Math: .5, Science: .5, Art: .2, PE: 5, English: .5 }, Drama: { Math: .2, Science: .2, Art: 1, PE: .3, English: 4 }, Garden: { Math: .3, Science: 3, Art: 1, PE: .5, English: .5 }, Chess: { Math: 4, Science: 1, Art: .2, PE: .2, English: .8 } } },
    { name: 'likesOutside', desc: 'Do you like being outside?', by: { Robotics: yn(.3), Art: yn(.4), Soccer: yn(.95), Drama: yn(.3), Garden: yn(.95), Chess: yn(.2) } },
    { name: 'likesPerforming', desc: 'Do you like performing for others?', by: { Robotics: yn(.2), Art: yn(.3), Soccer: yn(.5), Drama: yn(.95), Garden: yn(.1), Chess: yn(.1) } },
    { name: 'likesBuilding', desc: 'Do you like building things?', by: { Robotics: yn(.95), Art: yn(.5), Soccer: yn(.2), Drama: yn(.3), Garden: yn(.6), Chess: yn(.2) } },
    { name: 'freeDays', type: 'num', desc: 'Free afternoons per week (0 to 5)', min: 0, max: 5, all: [3, 1.3] },
    { name: 'teamOrSolo', desc: 'Team or solo?', by: { Robotics: { team: 3, solo: 1 }, Art: { team: 1, solo: 3 }, Soccer: { team: 6, solo: .3 }, Drama: { team: 3, solo: 1 }, Garden: { team: 1.5, solo: 1.5 }, Chess: { team: .5, solo: 4 } } }
  ] });
D.kim = gen(clubSpec("Kim's Club Survey", 141, 60, "Kim surveyed 60 students about their interests and the club they enjoy most."));
D.isaac = (() => {
  const d = gen(clubSpec("Isaac's Club Survey", 151, 50, "Isaac surveyed 50 students, but the survey let people type their own answers. Look closely before training."));
  const r = A.rng(152), vary = { yes: ['yes', 'Yes', 'YES', 'y', 'yes '], no: ['no', 'No', 'NO', 'n'] };
  d.rows.forEach((row, i) => {
    for (const k of ['likesOutside', 'likesPerforming', 'likesBuilding']) if (r() < .45) row[k] = vary[row[k]][Math.floor(r() * vary[row[k]].length)];
    if (r() < .25) row.favoriteSubject = { Science: 'Sceince', Math: 'math', English: 'english ', Art: 'art', PE: 'P.E.' }[row.favoriteSubject];
    if (r() < .2) row.club = row.club.toLowerCase();
    if (r() < .08) row.freeDays = ['three', 'two', 'a lot', ''][Math.floor(r() * 4)];
    if (r() < .06) row.teamOrSolo = '';
  });
  d.rows.push({ favoriteSubject: 'asdf', likesOutside: 'asdf', likesPerforming: 'lol', likesBuilding: 'idk', freeDays: '99', teamOrSolo: '???', club: 'Pizza' });
  d.cols.find(c => c.name === 'freeDays').type = 'cat';
  return d;
})();

// Lesson 19 broken datasets
D.clubTiny = (() => { const d = gen(clubSpec('Club Survey A', 161, 9, 'Survey A: the team surveyed their own friend group.')); return d; })();
D.clubLopsided = (() => {
  const s = clubSpec('Club Survey B', 171, 60, 'Survey B: the team handed out the survey at soccer practice.');
  s.classes = { Soccer: 14, Robotics: .6, Art: .6, Drama: .4, Garden: .2, Chess: .2 };
  return gen(s);
})();
D.clubRandom = gen({ name: 'Club Survey C', seed: 181, n: 60, label: 'club', desc: 'Survey C: the team asked fun questions they thought would be interesting.',
  classes: { Robotics: 1, Art: 1, Soccer: 1, Drama: .8, Garden: .7, Chess: .7 },
  feats: [
    { name: 'favoriteColor', desc: 'Favorite color', all: { red: 1, blue: 1, green: 1, purple: 1, black: 1 } },
    { name: 'birthMonth', desc: 'Birth month season', all: { winter: 1, spring: 1, summer: 1, fall: 1 } },
    { name: 'shoeSize', type: 'num', desc: 'Shoe size', min: 4, max: 12, all: [7.5, 1.5] },
    { name: 'hasSibling', desc: 'Has a brother or sister?', all: yn(.7) }
  ] });
D.clubSame = (() => {
  const d = gen(clubSpec('Club Survey D', 191, 60, 'Survey D: the team asked yes or no questions that almost everyone answers the same way.'));
  const r = A.rng(192);
  d.rows = d.rows.map(row => ({ likesFun: r() < .97 ? 'yes' : 'no', wantsFriends: r() < .95 ? 'yes' : 'no', goesToSchool: 'yes', club: row.club }));
  d.cols = [{ name: 'likesFun', type: 'cat', desc: 'Do you like having fun?' }, { name: 'wantsFriends', type: 'cat', desc: 'Do you want to make friends?' }, { name: 'goesToSchool', type: 'cat', desc: 'Do you go to this school?' }, { name: 'club', type: 'cat', desc: '' }];
  return d;
})();

// Project datasets
// Real public datasets (embedded so the site works offline).
// Palmer penguins: Gorman, Williams and Fraser (2014), Palmer Station LTER, via the palmerpenguins package (CC0). Rows with missing values removed.
const unpack = (s, names, nums) => s.split('|').map(line => { const v = line.split(','), o = {}; names.forEach((n, i) => o[n] = nums.includes(n) ? +v[i] : v[i]); return o; });
D.penguins = { name: 'Palmer Penguins (real data)', real: true, source: 'Gorman, Williams & Fraser (2014), Palmer Station Antarctica LTER, via the palmerpenguins R package (CC0)', desc: '333 real penguins measured by scientists on three islands near Palmer Station, Antarctica, 2007 to 2009.', cols: [
    { name: 'island', type: 'cat', desc: 'Island where it was measured' }, { name: 'billLength', type: 'num', desc: 'Bill length (mm)' }, { name: 'billDepth', type: 'num', desc: 'Bill depth (mm)' },
    { name: 'flipperLength', type: 'num', desc: 'Flipper length (mm)' }, { name: 'bodyMass', type: 'num', desc: 'Body mass (g)' }, { name: 'sex', type: 'cat', desc: 'Sex' }, { name: 'species', type: 'cat', desc: 'Penguin species' }],
  rows: unpack('Torgersen,39.1,18.7,181,3750,male,Adelie|Torgersen,39.5,17.4,186,3800,female,Adelie|Torgersen,40.3,18,195,3250,female,Adelie|Torgersen,36.7,19.3,193,3450,female,Adelie|Torgersen,39.3,20.6,190,3650,male,Adelie|Torgersen,38.9,17.8,181,3625,female,Adelie|Torgersen,39.2,19.6,195,4675,male,Adelie|Torgersen,41.1,17.6,182,3200,female,Adelie|Torgersen,38.6,21.2,191,3800,male,Adelie|Torgersen,34.6,21.1,198,4400,male,Adelie|Torgersen,36.6,17.8,185,3700,female,Adelie|Torgersen,38.7,19,195,3450,female,Adelie|Torgersen,42.5,20.7,197,4500,male,Adelie|Torgersen,34.4,18.4,184,3325,female,Adelie|Torgersen,46,21.5,194,4200,male,Adelie|Biscoe,37.8,18.3,174,3400,female,Adelie|Biscoe,37.7,18.7,180,3600,male,Adelie|Biscoe,35.9,19.2,189,3800,female,Adelie|Biscoe,38.2,18.1,185,3950,male,Adelie|Biscoe,38.8,17.2,180,3800,male,Adelie|Biscoe,35.3,18.9,187,3800,female,Adelie|Biscoe,40.6,18.6,183,3550,male,Adelie|Biscoe,40.5,17.9,187,3200,female,Adelie|Biscoe,37.9,18.6,172,3150,female,Adelie|Biscoe,40.5,18.9,180,3950,male,Adelie|Dream,39.5,16.7,178,3250,female,Adelie|Dream,37.2,18.1,178,3900,male,Adelie|Dream,39.5,17.8,188,3300,female,Adelie|Dream,40.9,18.9,184,3900,male,Adelie|Dream,36.4,17,195,3325,female,Adelie|Dream,39.2,21.1,196,4150,male,Adelie|Dream,38.8,20,190,3950,male,Adelie|Dream,42.2,18.5,180,3550,female,Adelie|Dream,37.6,19.3,181,3300,female,Adelie|Dream,39.8,19.1,184,4650,male,Adelie|Dream,36.5,18,182,3150,female,Adelie|Dream,40.8,18.4,195,3900,male,Adelie|Dream,36,18.5,186,3100,female,Adelie|Dream,44.1,19.7,196,4400,male,Adelie|Dream,37,16.9,185,3000,female,Adelie|Dream,39.6,18.8,190,4600,male,Adelie|Dream,41.1,19,182,3425,male,Adelie|Dream,36,17.9,190,3450,female,Adelie|Dream,42.3,21.2,191,4150,male,Adelie|Biscoe,39.6,17.7,186,3500,female,Adelie|Biscoe,40.1,18.9,188,4300,male,Adelie|Biscoe,35,17.9,190,3450,female,Adelie|Biscoe,42,19.5,200,4050,male,Adelie|Biscoe,34.5,18.1,187,2900,female,Adelie|Biscoe,41.4,18.6,191,3700,male,Adelie|Biscoe,39,17.5,186,3550,female,Adelie|Biscoe,40.6,18.8,193,3800,male,Adelie|Biscoe,36.5,16.6,181,2850,female,Adelie|Biscoe,37.6,19.1,194,3750,male,Adelie|Biscoe,35.7,16.9,185,3150,female,Adelie|Biscoe,41.3,21.1,195,4400,male,Adelie|Biscoe,37.6,17,185,3600,female,Adelie|Biscoe,41.1,18.2,192,4050,male,Adelie|Biscoe,36.4,17.1,184,2850,female,Adelie|Biscoe,41.6,18,192,3950,male,Adelie|Biscoe,35.5,16.2,195,3350,female,Adelie|Biscoe,41.1,19.1,188,4100,male,Adelie|Torgersen,35.9,16.6,190,3050,female,Adelie|Torgersen,41.8,19.4,198,4450,male,Adelie|Torgersen,33.5,19,190,3600,female,Adelie|Torgersen,39.7,18.4,190,3900,male,Adelie|Torgersen,39.6,17.2,196,3550,female,Adelie|Torgersen,45.8,18.9,197,4150,male,Adelie|Torgersen,35.5,17.5,190,3700,female,Adelie|Torgersen,42.8,18.5,195,4250,male,Adelie|Torgersen,40.9,16.8,191,3700,female,Adelie|Torgersen,37.2,19.4,184,3900,male,Adelie|Torgersen,36.2,16.1,187,3550,female,Adelie|Torgersen,42.1,19.1,195,4000,male,Adelie|Torgersen,34.6,17.2,189,3200,female,Adelie|Torgersen,42.9,17.6,196,4700,male,Adelie|Torgersen,36.7,18.8,187,3800,female,Adelie|Torgersen,35.1,19.4,193,4200,male,Adelie|Dream,37.3,17.8,191,3350,female,Adelie|Dream,41.3,20.3,194,3550,male,Adelie|Dream,36.3,19.5,190,3800,male,Adelie|Dream,36.9,18.6,189,3500,female,Adelie|Dream,38.3,19.2,189,3950,male,Adelie|Dream,38.9,18.8,190,3600,female,Adelie|Dream,35.7,18,202,3550,female,Adelie|Dream,41.1,18.1,205,4300,male,Adelie|Dream,34,17.1,185,3400,female,Adelie|Dream,39.6,18.1,186,4450,male,Adelie|Dream,36.2,17.3,187,3300,female,Adelie|Dream,40.8,18.9,208,4300,male,Adelie|Dream,38.1,18.6,190,3700,female,Adelie|Dream,40.3,18.5,196,4350,male,Adelie|Dream,33.1,16.1,178,2900,female,Adelie|Dream,43.2,18.5,192,4100,male,Adelie|Biscoe,35,17.9,192,3725,female,Adelie|Biscoe,41,20,203,4725,male,Adelie|Biscoe,37.7,16,183,3075,female,Adelie|Biscoe,37.8,20,190,4250,male,Adelie|Biscoe,37.9,18.6,193,2925,female,Adelie|Biscoe,39.7,18.9,184,3550,male,Adelie|Biscoe,38.6,17.2,199,3750,female,Adelie|Biscoe,38.2,20,190,3900,male,Adelie|Biscoe,38.1,17,181,3175,female,Adelie|Biscoe,43.2,19,197,4775,male,Adelie|Biscoe,38.1,16.5,198,3825,female,Adelie|Biscoe,45.6,20.3,191,4600,male,Adelie|Biscoe,39.7,17.7,193,3200,female,Adelie|Biscoe,42.2,19.5,197,4275,male,Adelie|Biscoe,39.6,20.7,191,3900,female,Adelie|Biscoe,42.7,18.3,196,4075,male,Adelie|Torgersen,38.6,17,188,2900,female,Adelie|Torgersen,37.3,20.5,199,3775,male,Adelie|Torgersen,35.7,17,189,3350,female,Adelie|Torgersen,41.1,18.6,189,3325,male,Adelie|Torgersen,36.2,17.2,187,3150,female,Adelie|Torgersen,37.7,19.8,198,3500,male,Adelie|Torgersen,40.2,17,176,3450,female,Adelie|Torgersen,41.4,18.5,202,3875,male,Adelie|Torgersen,35.2,15.9,186,3050,female,Adelie|Torgersen,40.6,19,199,4000,male,Adelie|Torgersen,38.8,17.6,191,3275,female,Adelie|Torgersen,41.5,18.3,195,4300,male,Adelie|Torgersen,39,17.1,191,3050,female,Adelie|Torgersen,44.1,18,210,4000,male,Adelie|Torgersen,38.5,17.9,190,3325,female,Adelie|Torgersen,43.1,19.2,197,3500,male,Adelie|Dream,36.8,18.5,193,3500,female,Adelie|Dream,37.5,18.5,199,4475,male,Adelie|Dream,38.1,17.6,187,3425,female,Adelie|Dream,41.1,17.5,190,3900,male,Adelie|Dream,35.6,17.5,191,3175,female,Adelie|Dream,40.2,20.1,200,3975,male,Adelie|Dream,37,16.5,185,3400,female,Adelie|Dream,39.7,17.9,193,4250,male,Adelie|Dream,40.2,17.1,193,3400,female,Adelie|Dream,40.6,17.2,187,3475,male,Adelie|Dream,32.1,15.5,188,3050,female,Adelie|Dream,40.7,17,190,3725,male,Adelie|Dream,37.3,16.8,192,3000,female,Adelie|Dream,39,18.7,185,3650,male,Adelie|Dream,39.2,18.6,190,4250,male,Adelie|Dream,36.6,18.4,184,3475,female,Adelie|Dream,36,17.8,195,3450,female,Adelie|Dream,37.8,18.1,193,3750,male,Adelie|Dream,36,17.1,187,3700,female,Adelie|Dream,41.5,18.5,201,4000,male,Adelie|Biscoe,46.1,13.2,211,4500,female,Gentoo|Biscoe,50,16.3,230,5700,male,Gentoo|Biscoe,48.7,14.1,210,4450,female,Gentoo|Biscoe,50,15.2,218,5700,male,Gentoo|Biscoe,47.6,14.5,215,5400,male,Gentoo|Biscoe,46.5,13.5,210,4550,female,Gentoo|Biscoe,45.4,14.6,211,4800,female,Gentoo|Biscoe,46.7,15.3,219,5200,male,Gentoo|Biscoe,43.3,13.4,209,4400,female,Gentoo|Biscoe,46.8,15.4,215,5150,male,Gentoo|Biscoe,40.9,13.7,214,4650,female,Gentoo|Biscoe,49,16.1,216,5550,male,Gentoo|Biscoe,45.5,13.7,214,4650,female,Gentoo|Biscoe,48.4,14.6,213,5850,male,Gentoo|Biscoe,45.8,14.6,210,4200,female,Gentoo|Biscoe,49.3,15.7,217,5850,male,Gentoo|Biscoe,42,13.5,210,4150,female,Gentoo|Biscoe,49.2,15.2,221,6300,male,Gentoo|Biscoe,46.2,14.5,209,4800,female,Gentoo|Biscoe,48.7,15.1,222,5350,male,Gentoo|Biscoe,50.2,14.3,218,5700,male,Gentoo|Biscoe,45.1,14.5,215,5000,female,Gentoo|Biscoe,46.5,14.5,213,4400,female,Gentoo|Biscoe,46.3,15.8,215,5050,male,Gentoo|Biscoe,42.9,13.1,215,5000,female,Gentoo|Biscoe,46.1,15.1,215,5100,male,Gentoo|Biscoe,47.8,15,215,5650,male,Gentoo|Biscoe,48.2,14.3,210,4600,female,Gentoo|Biscoe,50,15.3,220,5550,male,Gentoo|Biscoe,47.3,15.3,222,5250,male,Gentoo|Biscoe,42.8,14.2,209,4700,female,Gentoo|Biscoe,45.1,14.5,207,5050,female,Gentoo|Biscoe,59.6,17,230,6050,male,Gentoo|Biscoe,49.1,14.8,220,5150,female,Gentoo|Biscoe,48.4,16.3,220,5400,male,Gentoo|Biscoe,42.6,13.7,213,4950,female,Gentoo|Biscoe,44.4,17.3,219,5250,male,Gentoo|Biscoe,44,13.6,208,4350,female,Gentoo|Biscoe,48.7,15.7,208,5350,male,Gentoo|Biscoe,42.7,13.7,208,3950,female,Gentoo|Biscoe,49.6,16,225,5700,male,Gentoo|Biscoe,45.3,13.7,210,4300,female,Gentoo|Biscoe,49.6,15,216,4750,male,Gentoo|Biscoe,50.5,15.9,222,5550,male,Gentoo|Biscoe,43.6,13.9,217,4900,female,Gentoo|Biscoe,45.5,13.9,210,4200,female,Gentoo|Biscoe,50.5,15.9,225,5400,male,Gentoo|Biscoe,44.9,13.3,213,5100,female,Gentoo|Biscoe,45.2,15.8,215,5300,male,Gentoo|Biscoe,46.6,14.2,210,4850,female,Gentoo|Biscoe,48.5,14.1,220,5300,male,Gentoo|Biscoe,45.1,14.4,210,4400,female,Gentoo|Biscoe,50.1,15,225,5000,male,Gentoo|Biscoe,46.5,14.4,217,4900,female,Gentoo|Biscoe,45,15.4,220,5050,male,Gentoo|Biscoe,43.8,13.9,208,4300,female,Gentoo|Biscoe,45.5,15,220,5000,male,Gentoo|Biscoe,43.2,14.5,208,4450,female,Gentoo|Biscoe,50.4,15.3,224,5550,male,Gentoo|Biscoe,45.3,13.8,208,4200,female,Gentoo|Biscoe,46.2,14.9,221,5300,male,Gentoo|Biscoe,45.7,13.9,214,4400,female,Gentoo|Biscoe,54.3,15.7,231,5650,male,Gentoo|Biscoe,45.8,14.2,219,4700,female,Gentoo|Biscoe,49.8,16.8,230,5700,male,Gentoo|Biscoe,49.5,16.2,229,5800,male,Gentoo|Biscoe,43.5,14.2,220,4700,female,Gentoo|Biscoe,50.7,15,223,5550,male,Gentoo|Biscoe,47.7,15,216,4750,female,Gentoo|Biscoe,46.4,15.6,221,5000,male,Gentoo|Biscoe,48.2,15.6,221,5100,male,Gentoo|Biscoe,46.5,14.8,217,5200,female,Gentoo|Biscoe,46.4,15,216,4700,female,Gentoo|Biscoe,48.6,16,230,5800,male,Gentoo|Biscoe,47.5,14.2,209,4600,female,Gentoo|Biscoe,51.1,16.3,220,6000,male,Gentoo|Biscoe,45.2,13.8,215,4750,female,Gentoo|Biscoe,45.2,16.4,223,5950,male,Gentoo|Biscoe,49.1,14.5,212,4625,female,Gentoo|Biscoe,52.5,15.6,221,5450,male,Gentoo|Biscoe,47.4,14.6,212,4725,female,Gentoo|Biscoe,50,15.9,224,5350,male,Gentoo|Biscoe,44.9,13.8,212,4750,female,Gentoo|Biscoe,50.8,17.3,228,5600,male,Gentoo|Biscoe,43.4,14.4,218,4600,female,Gentoo|Biscoe,51.3,14.2,218,5300,male,Gentoo|Biscoe,47.5,14,212,4875,female,Gentoo|Biscoe,52.1,17,230,5550,male,Gentoo|Biscoe,47.5,15,218,4950,female,Gentoo|Biscoe,52.2,17.1,228,5400,male,Gentoo|Biscoe,45.5,14.5,212,4750,female,Gentoo|Biscoe,49.5,16.1,224,5650,male,Gentoo|Biscoe,44.5,14.7,214,4850,female,Gentoo|Biscoe,50.8,15.7,226,5200,male,Gentoo|Biscoe,49.4,15.8,216,4925,male,Gentoo|Biscoe,46.9,14.6,222,4875,female,Gentoo|Biscoe,48.4,14.4,203,4625,female,Gentoo|Biscoe,51.1,16.5,225,5250,male,Gentoo|Biscoe,48.5,15,219,4850,female,Gentoo|Biscoe,55.9,17,228,5600,male,Gentoo|Biscoe,47.2,15.5,215,4975,female,Gentoo|Biscoe,49.1,15,228,5500,male,Gentoo|Biscoe,46.8,16.1,215,5500,male,Gentoo|Biscoe,41.7,14.7,210,4700,female,Gentoo|Biscoe,53.4,15.8,219,5500,male,Gentoo|Biscoe,43.3,14,208,4575,female,Gentoo|Biscoe,48.1,15.1,209,5500,male,Gentoo|Biscoe,50.5,15.2,216,5000,female,Gentoo|Biscoe,49.8,15.9,229,5950,male,Gentoo|Biscoe,43.5,15.2,213,4650,female,Gentoo|Biscoe,51.5,16.3,230,5500,male,Gentoo|Biscoe,46.2,14.1,217,4375,female,Gentoo|Biscoe,55.1,16,230,5850,male,Gentoo|Biscoe,48.8,16.2,222,6000,male,Gentoo|Biscoe,47.2,13.7,214,4925,female,Gentoo|Biscoe,46.8,14.3,215,4850,female,Gentoo|Biscoe,50.4,15.7,222,5750,male,Gentoo|Biscoe,45.2,14.8,212,5200,female,Gentoo|Biscoe,49.9,16.1,213,5400,male,Gentoo|Dream,46.5,17.9,192,3500,female,Chinstrap|Dream,50,19.5,196,3900,male,Chinstrap|Dream,51.3,19.2,193,3650,male,Chinstrap|Dream,45.4,18.7,188,3525,female,Chinstrap|Dream,52.7,19.8,197,3725,male,Chinstrap|Dream,45.2,17.8,198,3950,female,Chinstrap|Dream,46.1,18.2,178,3250,female,Chinstrap|Dream,51.3,18.2,197,3750,male,Chinstrap|Dream,46,18.9,195,4150,female,Chinstrap|Dream,51.3,19.9,198,3700,male,Chinstrap|Dream,46.6,17.8,193,3800,female,Chinstrap|Dream,51.7,20.3,194,3775,male,Chinstrap|Dream,47,17.3,185,3700,female,Chinstrap|Dream,52,18.1,201,4050,male,Chinstrap|Dream,45.9,17.1,190,3575,female,Chinstrap|Dream,50.5,19.6,201,4050,male,Chinstrap|Dream,50.3,20,197,3300,male,Chinstrap|Dream,58,17.8,181,3700,female,Chinstrap|Dream,46.4,18.6,190,3450,female,Chinstrap|Dream,49.2,18.2,195,4400,male,Chinstrap|Dream,42.4,17.3,181,3600,female,Chinstrap|Dream,48.5,17.5,191,3400,male,Chinstrap|Dream,43.2,16.6,187,2900,female,Chinstrap|Dream,50.6,19.4,193,3800,male,Chinstrap|Dream,46.7,17.9,195,3300,female,Chinstrap|Dream,52,19,197,4150,male,Chinstrap|Dream,50.5,18.4,200,3400,female,Chinstrap|Dream,49.5,19,200,3800,male,Chinstrap|Dream,46.4,17.8,191,3700,female,Chinstrap|Dream,52.8,20,205,4550,male,Chinstrap|Dream,40.9,16.6,187,3200,female,Chinstrap|Dream,54.2,20.8,201,4300,male,Chinstrap|Dream,42.5,16.7,187,3350,female,Chinstrap|Dream,51,18.8,203,4100,male,Chinstrap|Dream,49.7,18.6,195,3600,male,Chinstrap|Dream,47.5,16.8,199,3900,female,Chinstrap|Dream,47.6,18.3,195,3850,female,Chinstrap|Dream,52,20.7,210,4800,male,Chinstrap|Dream,46.9,16.6,192,2700,female,Chinstrap|Dream,53.5,19.9,205,4500,male,Chinstrap|Dream,49,19.5,210,3950,male,Chinstrap|Dream,46.2,17.5,187,3650,female,Chinstrap|Dream,50.9,19.1,196,3550,male,Chinstrap|Dream,45.5,17,196,3500,female,Chinstrap|Dream,50.9,17.9,196,3675,female,Chinstrap|Dream,50.8,18.5,201,4450,male,Chinstrap|Dream,50.1,17.9,190,3400,female,Chinstrap|Dream,49,19.6,212,4300,male,Chinstrap|Dream,51.5,18.7,187,3250,male,Chinstrap|Dream,49.8,17.3,198,3675,female,Chinstrap|Dream,48.1,16.4,199,3325,female,Chinstrap|Dream,51.4,19,201,3950,male,Chinstrap|Dream,45.7,17.3,193,3600,female,Chinstrap|Dream,50.7,19.7,203,4050,male,Chinstrap|Dream,42.5,17.3,187,3350,female,Chinstrap|Dream,52.2,18.8,197,3450,male,Chinstrap|Dream,45.2,16.6,191,3250,female,Chinstrap|Dream,49.3,19.9,203,4050,male,Chinstrap|Dream,50.2,18.8,202,3800,male,Chinstrap|Dream,45.6,19.4,194,3525,female,Chinstrap|Dream,51.9,19.5,206,3950,male,Chinstrap|Dream,46.8,16.5,189,3650,female,Chinstrap|Dream,45.7,17,195,3650,female,Chinstrap|Dream,55.8,19.8,207,4000,male,Chinstrap|Dream,43.5,18.1,202,3400,female,Chinstrap|Dream,49.6,18.2,193,3775,male,Chinstrap|Dream,50.8,19,210,4100,male,Chinstrap|Dream,50.2,18.7,198,3775,female,Chinstrap', ['island', 'billLength', 'billDepth', 'flipperLength', 'bodyMass', 'sex', 'species'], ['billLength', 'billDepth', 'flipperLength', 'bodyMass']) };
// Seattle weather 2015: NOAA daily records for Seattle, via the Vega datasets project. Converted to °F, inches and mph.
D.seattle = { name: 'Seattle Weather 2015 (real data)', real: true, source: 'NOAA daily weather records for Seattle, WA, via vega-datasets', desc: 'Every day of 2015 in Seattle: rain, high and low temperature, wind and the type of weather recorded.', cols: [
    { name: 'month', type: 'cat', desc: 'Month' }, { name: 'precipitation', type: 'num', desc: 'Rain or snow (inches)' }, { name: 'tempHigh', type: 'num', desc: 'High temperature °F' },
    { name: 'tempLow', type: 'num', desc: 'Low temperature °F' }, { name: 'wind', type: 'num', desc: 'Average wind (mph)' }, { name: 'weather', type: 'cat', desc: 'Weather recorded: sun, rain, fog, drizzle or snow' }],
  rows: unpack('Jan,0.0,42,26,3,sun|Jan,0.06,42,32,5,rain|Jan,0.0,41,35,4,fog|Jan,0.4,51,38,10,rain|Jan,0.32,54,49,14,rain|Jan,0.0,54,43,3,fog|Jan,0.0,46,42,4,fog|Jan,0.0,46,35,6,fog|Jan,0.01,50,38,1,rain|Jan,0.23,46,43,1,rain|Jan,0.06,49,45,2,rain|Jan,0.0,52,40,4,fog|Jan,0.0,49,37,6,fog|Jan,0.0,43,33,6,fog|Jan,0.38,46,34,7,rain|Jan,0.0,53,42,10,fog|Jan,1.03,56,38,6,rain|Jan,0.84,57,45,15,rain|Jan,0.02,50,43,6,rain|Jan,0.0,50,38,7,fog|Jan,0.0,45,31,3,fog|Jan,0.03,49,43,3,rain|Jan,0.23,54,47,6,rain|Jan,0.02,58,52,7,rain|Jan,0.0,63,45,3,fog|Jan,0.0,61,43,5,fog|Jan,0.03,52,47,4,rain|Jan,0.0,54,41,4,fog|Jan,0.0,54,38,6,sun|Jan,0.0,47,34,2,fog|Jan,0.0,45,38,4,fog|Feb,0.06,49,40,6,rain|Feb,0.29,52,41,9,rain|Feb,0.05,50,42,4,rain|Feb,0.33,51,40,4,rain|Feb,1.03,56,47,10,rain|Feb,0.68,58,50,10,rain|Feb,0.93,54,49,10,rain|Feb,0.14,59,47,9,rain|Feb,0.24,56,47,6,rain|Feb,0.01,55,47,9,rain|Feb,0.0,55,42,2,fog|Feb,0.04,62,49,5,rain|Feb,0.0,60,44,4,fog|Feb,0.01,58,44,6,rain|Feb,0.0,54,39,11,sun|Feb,0.0,59,42,15,fog|Feb,0.0,61,40,9,sun|Feb,0.0,54,40,6,sun|Feb,0.18,51,47,5,rain|Feb,0.03,52,45,2,rain|Feb,0.0,54,42,10,sun|Feb,0.0,53,38,9,sun|Feb,0.0,55,33,3,sun|Feb,0.0,52,36,3,sun|Feb,0.16,50,44,2,rain|Feb,0.37,53,46,3,rain|Feb,0.72,50,44,9,rain|Feb,0.0,54,38,11,sun|Mar,0.0,52,34,5,sun|Mar,0.0,52,40,11,sun|Mar,0.0,51,32,5,sun|Mar,0.0,55,31,4,sun|Mar,0.0,56,37,3,sun|Mar,0.0,59,38,3,sun|Mar,0.0,62,39,6,fog|Mar,0.0,63,39,4,fog|Mar,0.0,58,40,4,fog|Mar,0.03,56,41,6,rain|Mar,0.1,58,48,7,rain|Mar,0.0,64,49,7,sun|Mar,0.08,63,46,5,rain|Mar,0.67,57,49,9,rain|Mar,2.2,51,43,9,rain|Mar,0.04,57,43,7,rain|Mar,0.03,56,40,6,rain|Mar,0.0,60,45,6,sun|Mar,0.0,60,47,4,sun|Mar,0.16,57,48,4,rain|Mar,0.15,56,47,11,rain|Mar,0.04,53,43,5,rain|Mar,0.32,52,42,6,rain|Mar,0.3,55,43,9,rain|Mar,0.2,58,45,10,rain|Mar,0.0,69,50,5,sun|Mar,0.04,65,48,9,rain|Mar,0.0,60,49,13,sun|Mar,0.0,60,48,7,sun|Mar,0.07,64,51,6,rain|Mar,0.04,55,43,9,rain|Apr,0.2,55,42,7,rain|Apr,0.0,56,42,5,sun|Apr,0.06,52,41,8,rain|Apr,0.0,55,39,4,sun|Apr,0.0,62,37,5,sun|Apr,0.04,57,44,8,rain|Apr,0.02,58,44,9,rain|Apr,0.0,63,43,4,sun|Apr,0.0,63,43,5,sun|Apr,0.43,57,46,10,rain|Apr,0.0,53,42,15,sun|Apr,0.0,56,42,8,sun|Apr,0.55,53,39,8,rain|Apr,0.13,53,37,7,rain|Apr,0.0,57,38,5,sun|Apr,0.0,64,39,7,sun|Apr,0.0,66,43,8,sun|Apr,0.0,66,47,9,sun|Apr,0.0,70,47,8,sun|Apr,0.0,73,46,6,sun|Apr,0.22,63,44,8,rain|Apr,0.0,60,41,5,sun|Apr,0.12,54,44,9,rain|Apr,0.13,54,43,11,rain|Apr,0.05,56,42,7,rain|Apr,0.0,60,40,6,fog|Apr,0.01,77,51,5,rain|Apr,0.07,60,48,10,rain|Apr,0.0,61,45,11,sun|Apr,0.0,63,46,5,sun|May,0.0,65,48,8,sun|May,0.0,65,46,8,sun|May,0.0,69,46,6,sun|May,0.0,63,45,12,sun|May,0.24,58,45,11,rain|May,0.0,62,45,6,fog|May,0.0,69,43,7,sun|May,0.0,75,47,7,sun|May,0.0,80,49,6,sun|May,0.0,67,52,6,sun|May,0.0,57,50,6,fog|May,0.17,60,51,7,rain|May,0.16,54,50,6,rain|May,0.01,64,49,4,rain|May,0.0,68,49,6,fog|May,0.0,60,52,7,sun|May,0.0,67,51,5,sun|May,0.0,78,54,7,sun|May,0.0,71,53,6,sun|May,0.0,74,51,4,fog|May,0.0,78,53,5,sun|May,0.0,62,53,8,sun|May,0.0,61,53,6,sun|May,0.0,64,52,6,sun|May,0.0,60,52,6,sun|May,0.0,71,53,5,sun|May,0.0,76,53,4,sun|May,0.0,82,54,5,sun|May,0.0,79,55,6,sun|May,0.0,73,50,6,sun|May,0.0,77,53,5,sun|Jun,0.18,61,53,8,rain|Jun,0.02,64,55,11,rain|Jun,0.0,68,53,7,sun|Jun,0.0,73,53,9,sun|Jun,0.0,80,55,10,sun|Jun,0.0,85,56,6,sun|Jun,0.0,88,60,7,sun|Jun,0.0,87,58,8,sun|Jun,0.0,84,58,6,sun|Jun,0.0,78,52,7,sun|Jun,0.0,76,52,8,sun|Jun,0.0,68,53,5,sun|Jun,0.0,75,49,6,sun|Jun,0.0,82,53,8,sun|Jun,0.0,86,61,8,drizzle|Jun,0.0,73,52,7,sun|Jun,0.0,77,52,7,sun|Jun,0.0,76,57,7,sun|Jun,0.02,75,56,7,rain|Jun,0.0,77,55,10,sun|Jun,0.0,78,57,8,sun|Jun,0.0,77,55,5,sun|Jun,0.0,79,53,5,sun|Jun,0.0,78,61,6,sun|Jun,0.0,87,60,7,sun|Jun,0.0,89,64,11,sun|Jun,0.0,92,63,9,sun|Jun,0.01,83,65,5,rain|Jun,0.0,84,63,6,sun|Jun,0.0,87,59,8,fog|Jul,0.0,90,63,10,sun|Jul,0.0,93,64,8,sun|Jul,0.0,92,64,6,sun|Jul,0.0,92,59,6,sun|Jul,0.0,91,62,5,sun|Jul,0.0,85,60,7,drizzle|Jul,0.0,81,57,5,sun|Jul,0.0,86,58,4,drizzle|Jul,0.0,84,58,8,sun|Jul,0.0,70,62,8,sun|Jul,0.0,72,62,7,sun|Jul,0.0,79,62,5,sun|Jul,0.0,78,61,7,sun|Jul,0.0,82,61,7,sun|Jul,0.0,79,58,7,sun|Jul,0.0,79,59,6,sun|Jul,0.0,82,57,7,sun|Jul,0.0,92,64,8,sun|Jul,0.0,95,63,7,sun|Jul,0.0,80,62,9,sun|Jul,0.0,75,59,5,sun|Jul,0.0,75,57,6,sun|Jul,0.0,79,58,4,sun|Jul,0.01,73,56,9,rain|Jul,0.0,70,58,5,fog|Jul,0.08,72,57,6,rain|Jul,0.0,74,54,4,fog|Jul,0.0,82,57,8,sun|Jul,0.0,90,58,9,sun|Jul,0.0,94,63,8,sun|Jul,0.0,94,64,6,sun|Aug,0.0,92,60,7,sun|Aug,0.0,87,61,4,sun|Aug,0.0,83,63,5,sun|Aug,0.0,79,58,6,fog|Aug,0.0,74,54,8,sun|Aug,0.0,77,59,6,sun|Aug,0.0,83,60,8,sun|Aug,0.0,77,60,8,fog|Aug,0.0,83,59,5,sun|Aug,0.0,84,61,5,sun|Aug,0.0,86,62,10,sun|Aug,0.3,83,62,6,rain|Aug,0.0,83,60,5,sun|Aug,1.2,65,59,12,rain|Aug,0.0,71,57,8,sun|Aug,0.0,77,58,8,sun|Aug,0.0,81,57,7,sun|Aug,0.0,86,59,7,sun|Aug,0.0,89,61,5,drizzle|Aug,0.08,73,58,9,rain|Aug,0.0,72,58,6,sun|Aug,0.0,80,54,6,drizzle|Aug,0.0,82,57,4,drizzle|Aug,0.0,75,54,5,sun|Aug,0.0,78,54,8,sun|Aug,0.0,83,57,4,sun|Aug,0.0,85,58,5,sun|Aug,0.02,74,60,6,rain|Aug,1.28,72,56,13,rain|Aug,0.4,68,55,11,rain|Aug,0.0,66,61,13,sun|Sep,0.23,67,57,11,rain|Sep,0.0,67,52,9,sun|Sep,0.0,65,51,6,sun|Sep,0.0,65,50,6,sun|Sep,0.01,69,48,8,rain|Sep,0.21,61,53,5,rain|Sep,0.01,70,56,3,rain|Sep,0.0,73,56,5,sun|Sep,0.0,76,57,7,sun|Sep,0.0,77,58,8,fog|Sep,0.0,81,59,7,sun|Sep,0.0,80,58,5,sun|Sep,0.02,69,55,7,rain|Sep,0.0,62,51,8,sun|Sep,0.0,64,50,6,sun|Sep,0.04,68,50,4,rain|Sep,0.07,65,55,9,rain|Sep,0.0,67,55,6,sun|Sep,0.0,70,58,10,sun|Sep,0.16,73,54,15,rain|Sep,0.0,65,49,6,fog|Sep,0.0,66,46,4,sun|Sep,0.0,69,47,4,sun|Sep,0.0,72,52,6,fog|Sep,0.08,60,55,6,rain|Sep,0.0,65,50,6,sun|Sep,0.0,64,45,9,sun|Sep,0.0,70,49,11,sun|Sep,0.0,71,48,4,sun|Sep,0.0,65,50,3,fog|Oct,0.0,70,49,3,fog|Oct,0.0,60,50,6,fog|Oct,0.0,67,52,11,sun|Oct,0.0,73,50,8,sun|Oct,0.0,74,49,4,sun|Oct,0.0,65,50,6,drizzle|Oct,0.39,61,57,5,rain|Oct,0.0,66,56,2,fog|Oct,0.01,67,54,6,rain|Oct,1.13,70,56,11,rain|Oct,0.0,64,51,6,sun|Oct,0.18,65,51,6,rain|Oct,0.05,62,49,7,rain|Oct,0.0,59,50,11,fog|Oct,0.0,70,49,8,fog|Oct,0.0,68,48,3,sun|Oct,0.01,67,53,3,rain|Oct,0.15,59,55,4,rain|Oct,0.01,63,54,6,rain|Oct,0.0,64,51,4,fog|Oct,0.0,61,47,3,fog|Oct,0.0,61,48,6,fog|Oct,0.0,55,45,6,fog|Oct,0.0,59,48,6,fog|Oct,0.35,67,48,8,rain|Oct,0.27,54,50,10,rain|Oct,0.0,61,46,4,fog|Oct,0.13,57,52,6,rain|Oct,0.07,59,54,11,rain|Oct,0.76,63,53,15,rain|Oct,1.3,60,53,16,rain|Nov,1.03,54,48,13,rain|Nov,0.01,52,45,6,rain|Nov,0.03,51,41,3,rain|Nov,0.0,50,38,5,sun|Nov,0.05,53,46,5,rain|Nov,0.0,60,47,6,fog|Nov,0.5,54,49,7,rain|Nov,0.26,52,46,4,rain|Nov,0.13,50,41,3,rain|Nov,0.05,52,39,9,rain|Nov,0.06,52,43,10,rain|Nov,0.39,52,41,11,rain|Nov,1.32,56,49,15,rain|Nov,1.86,49,43,10,rain|Nov,0.88,48,36,9,rain|Nov,0.08,48,35,9,rain|Nov,1.16,56,44,18,rain|Nov,0.06,48,38,9,rain|Nov,0.08,48,37,9,rain|Nov,0.0,47,33,9,fog|Nov,0.0,48,33,11,sun|Nov,0.0,50,35,7,fog|Nov,0.12,44,32,3,rain|Nov,0.28,44,37,10,rain|Nov,0.0,45,32,13,sun|Nov,0.0,49,30,10,sun|Nov,0.0,49,29,7,sun|Nov,0.0,45,27,2,sun|Nov,0.0,35,28,2,fog|Nov,0.02,42,25,4,rain|Dec,0.48,50,39,8,rain|Dec,0.1,51,40,11,rain|Dec,0.5,60,46,13,rain|Dec,0.08,51,43,11,rain|Dec,0.62,50,43,9,rain|Dec,0.44,55,45,13,rain|Dec,1.08,52,47,8,rain|Dec,2.13,60,50,14,rain|Dec,0.53,54,46,14,rain|Dec,0.37,53,43,17,rain|Dec,0.01,49,40,6,rain|Dec,0.63,48,42,13,rain|Dec,0.05,46,43,14,rain|Dec,0.0,46,35,4,sun|Dec,0.06,44,34,6,rain|Dec,0.14,43,37,5,rain|Dec,0.86,44,39,13,rain|Dec,0.73,48,40,11,rain|Dec,0.0,47,37,9,fog|Dec,0.17,46,40,15,rain|Dec,1.08,42,37,10,rain|Dec,0.18,46,37,11,rain|Dec,0.24,41,37,17,rain|Dec,0.1,42,36,10,rain|Dec,0.23,41,36,3,rain|Dec,0.0,40,32,6,sun|Dec,0.34,40,35,6,rain|Dec,0.06,41,35,3,rain|Dec,0.0,45,33,6,fog|Dec,0.0,42,30,8,sun|Dec,0.0,42,28,8,sun', ['month', 'precipitation', 'tempHigh', 'tempLow', 'wind', 'weather'], ['precipitation', 'tempHigh', 'tempLow', 'wind']) };
// Auto MPG: cars from 1970 to 1982, from the UCI Machine Learning Repository, via vega-datasets. Rows with missing values removed.
D.cars = { name: 'Cars 1970 to 1982 (real data)', real: true, source: 'Auto MPG dataset, UCI Machine Learning Repository (Quinlan, 1993), via vega-datasets', desc: '392 real car models sold from 1970 to 1982 and their fuel economy.', cols: [
    { name: 'cylinders', type: 'num', desc: 'Engine cylinders' }, { name: 'horsepower', type: 'num', desc: 'Horsepower' }, { name: 'weight', type: 'num', desc: 'Weight (lbs)' },
    { name: 'acceleration', type: 'num', desc: 'Seconds from 0 to 60 mph' }, { name: 'year', type: 'num', desc: 'Model year' }, { name: 'origin', type: 'cat', desc: 'Where it was made: USA, Europe or Japan' }, { name: 'mpg', type: 'num', desc: 'Miles per gallon' }],
  rows: unpack('8,130,3504,12,1970,USA,18|8,165,3693,11.5,1970,USA,15|8,150,3436,11,1970,USA,18|8,150,3433,12,1970,USA,16|8,140,3449,10.5,1970,USA,17|8,198,4341,10,1970,USA,15|8,220,4354,9,1970,USA,14|8,215,4312,8.5,1970,USA,14|8,225,4425,10,1970,USA,14|8,190,3850,8.5,1970,USA,15|8,170,3563,10,1970,USA,15|8,160,3609,8,1970,USA,14|8,150,3761,9.5,1970,USA,15|8,225,3086,10,1970,USA,14|4,95,2372,15,1970,Japan,24|6,95,2833,15.5,1970,USA,22|6,97,2774,15.5,1970,USA,18|6,85,2587,16,1970,USA,21|4,88,2130,14.5,1970,Japan,27|4,46,1835,20.5,1970,Europe,26|4,87,2672,17.5,1970,Europe,25|4,90,2430,14.5,1970,Europe,24|4,95,2375,17.5,1970,Europe,25|4,113,2234,12.5,1970,Europe,26|6,90,2648,15,1970,USA,21|8,215,4615,14,1970,USA,10|8,200,4376,15,1970,USA,10|8,210,4382,13.5,1970,USA,11|8,193,4732,18.5,1970,USA,9|4,88,2130,14.5,1971,Japan,27|4,90,2264,15.5,1971,USA,28|4,95,2228,14,1971,Japan,25|6,100,2634,13,1971,USA,19|6,105,3439,15.5,1971,USA,16|6,100,3329,15.5,1971,USA,17|6,88,3302,15.5,1971,USA,19|6,100,3288,15.5,1971,USA,18|8,165,4209,12,1971,USA,14|8,175,4464,11.5,1971,USA,14|8,153,4154,13.5,1971,USA,14|8,150,4096,13,1971,USA,14|8,180,4955,11.5,1971,USA,12|8,170,4746,12,1971,USA,13|8,175,5140,12,1971,USA,13|6,110,2962,13.5,1971,USA,18|4,72,2408,19,1971,USA,22|6,100,3282,15,1971,USA,19|6,88,3139,14.5,1971,USA,18|4,86,2220,14,1971,USA,23|4,90,2123,14,1971,Europe,28|4,70,2074,19.5,1971,Europe,30|4,76,2065,14.5,1971,Europe,30|4,65,1773,19,1971,Japan,31|4,69,1613,18,1971,Japan,35|4,60,1834,19,1971,Europe,27|4,70,1955,20.5,1971,USA,26|4,95,2278,15.5,1972,Japan,24|4,80,2126,17,1972,USA,25|4,54,2254,23.5,1972,Europe,23|4,90,2408,19.5,1972,USA,20|4,86,2226,16.5,1972,USA,21|8,165,4274,12,1972,USA,13|8,175,4385,12,1972,USA,14|8,150,4135,13.5,1972,USA,15|8,153,4129,13,1972,USA,14|8,150,3672,11.5,1972,USA,17|8,208,4633,11,1972,USA,11|8,155,4502,13.5,1972,USA,13|8,160,4456,13.5,1972,USA,12|8,190,4422,12.5,1972,USA,13|3,97,2330,13.5,1972,Japan,19|8,150,3892,12.5,1972,USA,15|8,130,4098,14,1972,USA,13|8,140,4294,16,1972,USA,13|8,150,4077,14,1972,USA,14|4,112,2933,14.5,1972,Europe,18|4,76,2511,18,1972,Europe,22|4,87,2979,19.5,1972,Europe,21|4,69,2189,18,1972,Europe,26|4,86,2395,16,1972,USA,22|4,92,2288,17,1972,Japan,28|4,97,2506,14.5,1972,Japan,23|4,80,2164,15,1972,USA,28|4,88,2100,16.5,1972,Japan,27|8,175,4100,13,1973,USA,13|8,150,3672,11.5,1973,USA,14|8,145,3988,13,1973,USA,13|8,137,4042,14.5,1973,USA,14|8,150,3777,12.5,1973,USA,15|8,198,4952,11.5,1973,USA,12|8,150,4464,12,1973,USA,13|8,158,4363,13,1973,USA,13|8,150,4237,14.5,1973,USA,14|8,215,4735,11,1973,USA,13|8,225,4951,11,1973,USA,12|8,175,3821,11,1973,USA,13|6,105,3121,16.5,1973,USA,18|6,100,3278,18,1973,USA,16|6,100,2945,16,1973,USA,18|6,88,3021,16.5,1973,USA,18|6,95,2904,16,1973,USA,23|4,46,1950,21,1973,Europe,26|8,150,4997,14,1973,USA,11|8,167,4906,12.5,1973,USA,12|8,170,4654,13,1973,USA,13|8,180,4499,12.5,1973,USA,12|6,100,2789,15,1973,USA,18|4,88,2279,19,1973,Japan,20|4,72,2401,19.5,1973,USA,21|4,94,2379,16.5,1973,Japan,22|3,90,2124,13.5,1973,Japan,18|4,85,2310,18.5,1973,USA,19|6,107,2472,14,1973,USA,21|4,90,2265,15.5,1973,Europe,26|8,145,4082,13,1973,USA,15|8,230,4278,9.5,1973,USA,16|4,49,1867,19.5,1973,Europe,29|4,75,2158,15.5,1973,Europe,24|4,91,2582,14,1973,Europe,20|4,112,2868,15.5,1973,Europe,19|8,150,3399,11,1973,USA,15|4,110,2660,14,1973,Europe,24|6,122,2807,13.5,1973,Japan,20|8,180,3664,11,1973,USA,11|6,95,3102,16.5,1974,USA,20|6,100,2901,16,1974,USA,19|6,100,3336,17,1974,USA,15|4,67,1950,19,1974,Japan,31|4,80,2451,16.5,1974,USA,26|4,65,1836,21,1974,Japan,32|4,75,2542,17,1974,USA,25|6,100,3781,17,1974,USA,16|6,110,3632,18,1974,USA,16|6,105,3613,16.5,1974,USA,18|8,140,4141,14,1974,USA,16|8,150,4699,14.5,1974,USA,13|8,150,4457,13.5,1974,USA,14|8,140,4638,16,1974,USA,14|8,150,4257,15.5,1974,USA,14|4,83,2219,16.5,1974,Europe,29|4,67,1963,15.5,1974,Europe,26|4,78,2300,14.5,1974,Europe,26|4,52,1649,16.5,1974,Japan,31|4,61,2003,19,1974,Japan,32|4,75,2125,14.5,1974,USA,28|4,75,2108,15.5,1974,Europe,24|4,75,2246,14,1974,Europe,26|4,97,2489,15,1974,Japan,24|4,93,2391,15.5,1974,Japan,26|4,67,2000,16,1974,Europe,31|6,95,3264,16,1975,USA,19|6,105,3459,16,1975,USA,18|6,72,3432,21,1975,USA,15|6,72,3158,19.5,1975,USA,15|8,170,4668,11.5,1975,USA,16|8,145,4440,14,1975,USA,15|8,150,4498,14.5,1975,USA,16|8,148,4657,13.5,1975,USA,14|6,110,3907,21,1975,USA,17|6,105,3897,18.5,1975,USA,16|6,110,3730,19,1975,USA,15|6,95,3785,19,1975,USA,18|6,110,3039,15,1975,USA,21|8,110,3221,13.5,1975,USA,20|8,129,3169,12,1975,USA,13|4,75,2171,16,1975,Japan,29|4,83,2639,17,1975,USA,23|6,100,2914,16,1975,USA,20|4,78,2592,18.5,1975,USA,23|4,96,2702,13.5,1975,Japan,24|4,71,2223,16.5,1975,Europe,25|4,97,2545,17,1975,Japan,24|6,97,2984,14.5,1975,USA,18|4,70,1937,14,1975,Europe,29|6,90,3211,17,1975,USA,19|4,95,2694,15,1975,Europe,23|4,88,2957,17,1975,Europe,23|4,98,2945,14.5,1975,Europe,22|4,115,2671,13.5,1975,Europe,25|4,53,1795,17.5,1975,Japan,33|4,86,2464,15.5,1976,Europe,28|4,81,2220,16.9,1976,Europe,25|4,92,2572,14.9,1976,USA,25|4,79,2255,17.7,1976,USA,26|4,83,2202,15.3,1976,Europe,27|8,140,4215,13,1976,USA,18|8,150,4190,13,1976,USA,16|8,120,3962,13.9,1976,USA,16|8,152,4215,12.8,1976,USA,14|6,100,3233,15.4,1976,USA,22|6,105,3353,14.5,1976,USA,22|6,81,3012,17.6,1976,USA,24|6,90,3085,17.6,1976,USA,22|4,52,2035,22.2,1976,USA,29|4,60,2164,22.1,1976,USA,24|4,70,1937,14.2,1976,Europe,29|4,53,1795,17.4,1976,Japan,33|6,100,3651,17.7,1976,USA,20|6,78,3574,21,1976,USA,18|6,110,3645,16.2,1976,USA,18|6,95,3193,17.8,1976,USA,18|4,71,1825,12.2,1976,Europe,30|4,70,1990,17,1976,Japan,32|4,75,2155,16.4,1976,Japan,28|4,72,2565,13.6,1976,USA,26|4,102,3150,15.7,1976,Europe,20|8,150,3940,13.2,1976,USA,13|4,88,3270,21.9,1976,Europe,19|6,108,2930,15.5,1976,Japan,19|6,120,3820,16.7,1976,Europe,16|8,180,4380,12.1,1976,USA,16|8,145,4055,12,1976,USA,13|8,130,3870,15,1976,USA,13|8,150,3755,14,1976,USA,13|4,68,2045,18.5,1977,Japan,32|4,80,2155,14.8,1977,USA,30|4,58,1825,18.6,1977,Europe,36|4,96,2300,15.5,1977,USA,26|4,70,1945,16.8,1977,Japan,34|8,145,3880,12.5,1977,USA,18|8,110,4060,19,1977,USA,17|8,145,4140,13.7,1977,USA,16|8,130,4295,14.9,1977,USA,15|6,110,3520,16.4,1977,USA,18|6,105,3425,16.9,1977,USA,20|6,100,3630,17.7,1977,USA,19|6,98,3525,19,1977,USA,18|8,180,4220,11.1,1977,USA,16|8,170,4165,11.4,1977,USA,16|8,190,4325,12.2,1977,USA,16|8,149,4335,14.5,1977,USA,16|4,78,1940,14.5,1977,Europe,29|4,88,2740,16,1977,USA,24|4,75,2265,18.2,1977,Japan,26|4,89,2755,15.8,1977,USA,26|4,63,2051,17,1977,USA,30|4,83,2075,15.9,1977,USA,34|4,67,1985,16.4,1977,Japan,30|4,78,2190,14.1,1977,Europe,30|6,97,2815,14.5,1977,Japan,22|4,110,2600,12.8,1977,Europe,22|3,110,2720,13.5,1977,Japan,22|4,48,1985,21.5,1978,Europe,43|4,66,1800,14.4,1978,USA,36|4,52,1985,19.4,1978,Japan,33|4,70,2070,18.6,1978,Japan,39|4,60,1800,16.4,1978,Japan,36|8,110,3365,15.5,1978,USA,20|8,140,3735,13.2,1978,USA,19|8,139,3570,12.8,1978,USA,20|6,105,3535,19.2,1978,USA,19|6,95,3155,18.2,1978,USA,20|6,85,2965,15.8,1978,USA,20|4,88,2720,15.4,1978,USA,25|6,100,3430,17.2,1978,USA,20|6,90,3210,17.2,1978,USA,19|6,105,3380,15.8,1978,USA,21|6,85,3070,16.7,1978,USA,21|6,110,3620,18.7,1978,USA,19|6,120,3410,15.1,1978,USA,18|8,145,3425,13.2,1978,USA,19|6,165,3445,13.4,1978,USA,18|8,139,3205,11.2,1978,USA,18|8,140,4080,13.7,1978,USA,18|4,68,2155,16.5,1978,USA,30|4,95,2560,14.2,1978,Japan,28|4,97,2300,14.7,1978,Japan,27|4,75,2230,14.5,1978,USA,31|4,95,2515,14.8,1978,Japan,21|4,105,2745,16.7,1978,USA,23|4,85,2855,17.6,1978,USA,24|4,97,2405,14.9,1978,Japan,24|5,103,2830,15.9,1978,Europe,20|6,125,3140,13.6,1978,Europe,17|4,115,2795,15.7,1978,Europe,22|6,133,3410,15.8,1978,Europe,16|4,71,1990,14.9,1978,Europe,32|4,68,2135,16.6,1978,Japan,30|6,115,3245,15.4,1979,USA,22|6,85,2990,18.2,1979,USA,20|4,88,2890,17.3,1979,USA,22|6,90,3265,18.2,1979,USA,20|6,110,3360,16.6,1979,USA,21|8,130,3840,15.4,1979,USA,17|8,129,3725,13.4,1979,USA,18|8,138,3955,13.2,1979,USA,16|8,135,3830,15.2,1979,USA,18|8,155,4360,14.9,1979,USA,17|8,142,4054,14.3,1979,USA,16|8,125,3605,15,1979,USA,19|8,150,3940,13,1979,USA,18|4,71,1925,14,1979,Europe,32|4,65,1975,15.2,1979,Japan,34|4,80,1915,14.4,1979,USA,36|4,80,2670,15,1979,USA,27|5,77,3530,20.1,1979,Europe,25|8,125,3900,17.4,1979,USA,23|4,71,3190,24.8,1979,Europe,27|8,90,3420,22.2,1979,USA,24|4,70,2200,13.2,1979,USA,34|4,70,2150,14.9,1979,USA,34|4,65,2020,19.2,1979,Japan,32|4,69,2130,14.7,1979,Europe,37|4,90,2670,16,1979,USA,28|6,115,2595,11.3,1979,USA,29|6,115,2700,12.9,1979,USA,27|4,90,2556,13.2,1979,USA,34|4,76,2144,14.7,1980,Europe,42|4,60,1968,18.8,1980,Japan,38|4,70,2120,15.5,1980,USA,32|4,65,2019,16.4,1980,Japan,37|4,90,2678,16.5,1980,USA,28|4,88,2870,18.1,1980,USA,26|4,90,3003,20.1,1980,USA,24|6,90,3381,18.7,1980,USA,19|4,78,2188,15.8,1980,Europe,34|4,90,2711,15.5,1980,Japan,30|4,75,2542,17.5,1980,Japan,31|4,92,2434,15,1980,Japan,37|4,75,2265,15.2,1980,Japan,32|4,65,2110,17.9,1980,Japan,47|4,105,2800,14.4,1980,USA,28|4,65,2110,19.2,1980,Japan,41|4,48,2085,21.7,1980,Europe,44|4,48,2335,23.7,1980,Europe,43|5,67,2950,19.9,1980,Europe,36|4,67,3250,21.8,1980,Europe,30|4,67,1850,13.8,1980,Japan,45|4,67,2145,18,1980,Japan,34|4,62,1845,15.3,1980,Europe,30|6,132,2910,11.4,1980,Japan,33|3,100,2420,12.5,1980,Japan,24|4,88,2500,15.1,1980,Europe,35|4,72,2290,17,1980,Japan,32|4,84,2490,15.7,1982,USA,27|4,84,2635,16.4,1982,USA,27|4,92,2620,14.4,1982,USA,26|6,110,2725,12.6,1982,USA,24|4,84,2385,12.9,1982,USA,30|4,58,1755,16.9,1982,Japan,39|4,64,1875,16.4,1982,USA,39|4,60,1760,16.1,1982,Japan,35|4,67,2065,17.8,1982,Japan,32|4,65,1975,19.4,1982,Japan,37|4,62,2050,17.3,1982,Japan,38|4,68,1985,16,1982,Japan,34|4,63,2215,14.9,1982,USA,35|4,65,2045,16.2,1982,USA,34|4,65,2380,20.7,1982,USA,30|4,74,2190,14.2,1982,Europe,33|4,75,2210,14.4,1982,Japan,34|4,75,2350,16.8,1982,Japan,32|4,100,2615,14.8,1982,Japan,33|4,74,2635,18.3,1982,Japan,32|4,80,3230,20.4,1982,Europe,28|6,76,3160,19.6,1982,Europe,31|6,116,2900,12.6,1982,Japan,25|6,120,2930,13.8,1982,Japan,24|6,110,3415,15.8,1982,USA,22|8,105,3725,19,1982,USA,27|6,88,3060,17.1,1982,USA,20|6,85,3465,16.6,1982,USA,18|4,88,2605,19.6,1982,USA,28|4,88,2640,18.6,1982,USA,27|4,88,2395,18,1982,USA,34|4,85,2575,16.2,1982,USA,31|4,84,2525,16,1982,USA,29|4,90,2735,18,1982,USA,27|4,92,2865,16.4,1982,USA,24|4,74,1980,15.3,1982,Europe,36|4,68,2025,18.2,1982,Japan,37|4,68,1970,17.6,1982,Japan,31|4,63,2125,14.7,1982,USA,38|4,70,2125,17.3,1982,USA,36|4,88,2160,14.5,1982,Japan,36|4,75,2205,14.5,1982,Japan,36|4,70,2245,16.9,1982,Japan,34|4,67,1965,15,1982,Japan,38|4,67,1965,15.7,1982,Japan,32|4,67,1995,16.2,1982,Japan,38|6,110,2945,16.4,1982,USA,25|6,85,3015,17,1982,USA,38|4,92,2585,14.5,1982,USA,26|6,112,2835,14.7,1982,USA,22|4,96,2665,13.9,1982,Japan,32|4,84,2370,13,1982,USA,36|4,90,2950,17.3,1982,USA,27|4,86,2790,15.6,1982,USA,27|4,52,2130,24.6,1982,Europe,44|4,84,2295,11.6,1982,USA,32|4,79,2625,18.6,1982,USA,28|4,82,2720,19.4,1982,USA,31', ['cylinders', 'horsepower', 'weight', 'acceleration', 'year', 'origin', 'mpg'], ['cylinders', 'horsepower', 'weight', 'acceleration', 'year', 'mpg']) };

D.bikes = (() => {
  const r = A.rng(211), rows = [];
  for (let i = 0; i < 365; i++) {
    const season = ['winter', 'spring', 'summer', 'fall'][Math.floor(i / 91.5) % 4];
    const temp = Math.round({ winter: 38, spring: 62, summer: 82, fall: 60 }[season] + normal(r) * 8);
    const humidity = Math.round(40 + r() * 55), wind = Math.round(r() * 25), rain = r() < .25 ? 'yes' : 'no', weekend = (i % 7 === 5 || i % 7 === 6) ? 'yes' : 'no';
    let rentals = 200 + temp * 9 - Math.max(0, temp - 85) * 30 - humidity * 3 - wind * 12 - (rain === 'yes' ? 450 : 0) + (weekend === 'yes' ? 250 : 0) + normal(r) * 90;
    rows.push({ season, temperature: temp, humidity, windSpeed: wind, raining: rain, weekend, rentals: Math.max(20, Math.round(rentals)) });
  }
  return { name: 'City Bike Rentals', desc: 'One year of daily weather and how many bikes a city bike-share rented each day.', cols: [
    { name: 'season', type: 'cat', desc: 'Season' }, { name: 'temperature', type: 'num', desc: 'Temperature °F' }, { name: 'humidity', type: 'num', desc: 'Humidity %' },
    { name: 'windSpeed', type: 'num', desc: 'Wind (mph)' }, { name: 'raining', type: 'cat', desc: 'Raining?' }, { name: 'weekend', type: 'cat', desc: 'Weekend?' }, { name: 'rentals', type: 'num', desc: 'Bikes rented that day' }], rows, sample: true };
})();
D.plants = gen({ name: 'Houseplant Finder', sharp: 2, seed: 221, n: 400, label: 'plant', desc: '400 plant owners described their homes and which houseplant thrived for them.',
  classes: { 'Snake plant': 1.2, 'Pothos': 1.2, 'Succulent': 1, 'Fern': .8, 'Peace lily': .8, 'Cactus': .7 },
  feats: [
    { name: 'sunlight', desc: 'How much sun?', by: { 'Snake plant': { low: 3, medium: 2, bright: 1 }, Pothos: { low: 2, medium: 3, bright: 1 }, Succulent: { low: .2, medium: 1, bright: 4 }, Fern: { low: 2, medium: 3, bright: .3 }, 'Peace lily': { low: 3, medium: 2, bright: .3 }, Cactus: { low: .1, medium: .5, bright: 5 } } },
    { name: 'waterHowOften', desc: 'How often will you water?', by: { 'Snake plant': { rarely: 3, weekly: 1, often: .2 }, Pothos: { rarely: 1, weekly: 3, often: 1 }, Succulent: { rarely: 3, weekly: 1, often: .1 }, Fern: { rarely: .1, weekly: 1, often: 4 }, 'Peace lily': { rarely: .3, weekly: 3, often: 2 }, Cactus: { rarely: 5, weekly: .5, often: .05 } } },
    { name: 'humidRoom', desc: 'Is the room humid?', by: { 'Snake plant': yn(.3), Pothos: yn(.5), Succulent: yn(.1), Fern: yn(.9), 'Peace lily': yn(.7), Cactus: yn(.05) } },
    { name: 'petsAtHome', desc: 'Cats or dogs at home?', by: { 'Snake plant': yn(.2), Pothos: yn(.2), Succulent: yn(.5), Fern: yn(.6), 'Peace lily': yn(.2), Cactus: yn(.4) } },
    { name: 'space', desc: 'Space for the plant', by: { 'Snake plant': { shelf: 1, floor: 3, hanging: .2 }, Pothos: { shelf: 2, floor: .5, hanging: 4 }, Succulent: { shelf: 5, floor: .2, hanging: .5 }, Fern: { shelf: 1, floor: 1, hanging: 3 }, 'Peace lily': { shelf: 1, floor: 3, hanging: .2 }, Cactus: { shelf: 4, floor: 1, hanging: .1 } } }
  ] });
D.dogs = gen({ name: 'Dog Breed Match', sharp: 2, seed: 231, n: 400, label: 'breed', desc: '400 families described their lifestyle and the dog breed that fit them best.',
  classes: { 'Labrador': 1.3, 'Beagle': 1, 'Poodle': .9, 'Bulldog': .8, 'Border Collie': .6, 'Chihuahua': .8 },
  feats: [
    { name: 'homeSize', desc: 'Home size', by: { Labrador: { small: .5, medium: 2, large: 3 }, Beagle: { small: 1, medium: 3, large: 1 }, Poodle: { small: 2, medium: 2, large: 1 }, Bulldog: { small: 3, medium: 2, large: .5 }, 'Border Collie': { small: .1, medium: 1, large: 4 }, Chihuahua: { small: 5, medium: 1, large: .3 } } },
    { name: 'exerciseHours', type: 'num', desc: 'Hours of exercise you can give per day', min: 0, max: 4, dp: 1, by: { Labrador: [1.8, .5], Beagle: [1.3, .5], Poodle: [1, .4], Bulldog: [.5, .3], 'Border Collie': [2.8, .6], Chihuahua: [.5, .3] } },
    { name: 'allergies', desc: 'Allergies at home?', by: { Labrador: yn(.05), Beagle: yn(.05), Poodle: yn(.7), Bulldog: yn(.05), 'Border Collie': yn(.05), Chihuahua: yn(.15) } },
    { name: 'kids', desc: 'Young kids at home?', by: { Labrador: yn(.7), Beagle: yn(.6), Poodle: yn(.4), Bulldog: yn(.5), 'Border Collie': yn(.3), Chihuahua: yn(.15) } },
    { name: 'wantsToTrain', desc: 'Want to teach lots of tricks?', by: { Labrador: yn(.6), Beagle: yn(.3), Poodle: yn(.7), Bulldog: yn(.2), 'Border Collie': yn(.95), Chihuahua: yn(.2) } }
  ] });
D.games = gen({ name: 'Video Game Picks', sharp: 2, seed: 241, n: 400, label: 'genre', desc: '400 players answered questions about how they like to play and their favorite game genre.',
  classes: { Puzzle: 1, Sports: 1, Adventure: 1.2, Strategy: .8, Racing: .8, Building: 1 },
  feats: [
    { name: 'likesCompeting', desc: 'Like competing against others?', by: { Puzzle: yn(.2), Sports: yn(.9), Adventure: yn(.3), Strategy: yn(.6), Racing: yn(.85), Building: yn(.15) } },
    { name: 'likesStory', desc: 'Care about the story?', by: { Puzzle: yn(.2), Sports: yn(.05), Adventure: yn(.95), Strategy: yn(.4), Racing: yn(.1), Building: yn(.2) } },
    { name: 'sessionMinutes', type: 'num', desc: 'Minutes per play session', min: 5, max: 180, by: { Puzzle: [15, 8], Sports: [40, 15], Adventure: [90, 30], Strategy: [100, 30], Racing: [30, 12], Building: [80, 30] } },
    { name: 'playsWith', desc: 'Plays mostly', by: { Puzzle: { alone: 4, friends: 1 }, Sports: { alone: 1, friends: 3 }, Adventure: { alone: 3, friends: 1 }, Strategy: { alone: 2, friends: 1.5 }, Racing: { alone: 1, friends: 2 }, Building: { alone: 1.5, friends: 2 } } },
    { name: 'likesCreating', desc: 'Like making your own things?', by: { Puzzle: yn(.2), Sports: yn(.1), Adventure: yn(.3), Strategy: yn(.4), Racing: yn(.2), Building: yn(.95) } }
  ] });

// Catalog of datasets offered in the Model Lab "all datasets" list
A.catalog = ['shapes', 'pizza', 'tacos', 'icecream', 'breakfast', 'books', 'zoo', 'pets', 'safari', 'driver', 'raspado', 'weekend', 'shoes', 'kim', 'isaac', 'penguins', 'seattle', 'cars', 'bikes', 'plants', 'dogs', 'games'];
}
