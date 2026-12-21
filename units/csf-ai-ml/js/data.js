/* Built-in datasets. All are sample data made for this unit (generated from simple rules plus randomness),
   except the zoo table, which lists real animal facts, and penguins, which is simulated from published species averages. */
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
D.penguins = (() => {
  const r = A.rng(201), rows = [];
  const sp = { Adelie: [38.8, 2.7, 18.3, 1.2, 190, 6.5, 3700, 460, { Biscoe: 1, Dream: 1.1, Torgersen: 1 }], Chinstrap: [48.8, 3.3, 18.4, 1.1, 196, 7, 3733, 384, { Dream: 1 }], Gentoo: [47.5, 3.1, 15, 1, 217, 6.5, 5076, 504, { Biscoe: 1 }] };
  for (let i = 0; i < 340; i++) {
    const s = pick(r, { Adelie: 1.5, Chinstrap: .7, Gentoo: 1.2 }), p = sp[s];
    rows.push({ island: pick(r, p[8]), billLength: +(p[0] + normal(r) * p[1]).toFixed(1), billDepth: +(p[2] + normal(r) * p[3]).toFixed(1), flipperLength: Math.round(p[4] + normal(r) * p[5]), bodyMass: Math.round((p[6] + normal(r) * p[7]) / 25) * 25, sex: r() < .5 ? 'female' : 'male', species: s });
  }
  return { name: 'Penguins', desc: '340 penguins from three islands, simulated from published measurements of real Antarctic penguin species.', cols: [
    { name: 'island', type: 'cat', desc: 'Island where it was seen' }, { name: 'billLength', type: 'num', desc: 'Bill length (mm)' }, { name: 'billDepth', type: 'num', desc: 'Bill depth (mm)' },
    { name: 'flipperLength', type: 'num', desc: 'Flipper length (mm)' }, { name: 'bodyMass', type: 'num', desc: 'Body mass (g)' }, { name: 'sex', type: 'cat', desc: 'Sex' }, { name: 'species', type: 'cat', desc: 'Penguin species' }], rows, sample: true };
})();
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
A.catalog = ['shapes', 'pizza', 'tacos', 'icecream', 'breakfast', 'books', 'zoo', 'pets', 'safari', 'driver', 'raspado', 'weekend', 'shoes', 'kim', 'isaac', 'penguins', 'bikes', 'plants', 'dogs', 'games'];
}
