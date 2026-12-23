// --- Supermarkets with price multipliers ---
const SUPERMARKETS = [
  { id: 'lotuss', name: "Lotus's", multiplier: 0.90, badge: 'Budget Saver', color: 'border-teal-500 bg-teal-50 text-teal-900' },
  { id: 'aeon', name: 'AEON', multiplier: 1.05, badge: 'One-Stop Shop', color: 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-900' },
  { id: 'jaya', name: 'Jaya Grocer', multiplier: 1.25, badge: 'Premium Fresh', color: 'border-emerald-500 bg-emerald-50 text-emerald-900' },
  { id: 'village', name: 'Village Grocer', multiplier: 1.30, badge: 'Artisan', color: 'border-amber-500 bg-amber-50 text-amber-900' },
  { id: 'aldi', name: 'Aldi', multiplier: 0.85, badge: 'Lowest Cost', color: 'border-blue-500 bg-blue-50 text-blue-900' },
  { id: 'walmart', name: 'Walmart', multiplier: 0.95, badge: 'Everyday Low', color: 'border-sky-500 bg-sky-50 text-sky-900' },
  { id: 'tesco', name: 'Tesco', multiplier: 1.00, badge: 'Balanced', color: 'border-indigo-500 bg-indigo-50 text-indigo-900' }
];

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const APPLIANCES = ['Stove', 'Oven', 'Microwave', 'Air Fryer', 'Toaster', 'Blender', 'Rice Cooker', 'Slow Cooker'];
const DIETS = ['Balanced', 'Vegan', 'Vegetarian', 'High Protein', 'Keto/Low Carb', 'Halal', 'Gluten-Free'];
const VIBES = ['Quick & Easy', 'Comfort Meal', 'Batch Cooking', 'Fiber Forward', 'Budget Saver', 'One-Pot'];
const ALLERGIES = ['Peanuts', 'Tree Nuts', 'Dairy', 'Eggs', 'Shellfish', 'Soy', 'Gluten', 'Sesame'];
const PANTRY_STAPLES = ['Rice', 'Eggs', 'Garlic', 'Soy Sauce', 'Oats', 'Pasta', 'Olive Oil', 'Onion', 'Salt & Pepper'];

// --- Curated Recipe Database (Base prices in MYR per adult serving) ---
const RECIPES = [
  // BREAKFAST
  {
    id: 'b1', name: 'Overnight Peanut Banana Oats', type: 'Breakfast', emoji: '🥣',
    time: 10, cal: 380, appliance: 'Microwave', costBase: 4.5,
    diets: ['Vegetarian', 'Halal', 'Balanced'], vibes: ['Quick & Easy', 'Fiber Forward', 'Budget Saver'],
    allergies: ['Peanuts', 'Dairy', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Oats', qty: '50g', aisle: 'Pantry & Grains', cost: 1.2 },
      { name: 'Banana', qty: '1', aisle: 'Produce', cost: 1.0 },
      { name: 'Milk', qty: '150ml', aisle: 'Protein & Dairy', cost: 1.3 },
      { name: 'Peanut Butter', qty: '1 tbsp', aisle: 'Pantry & Grains', cost: 1.0 }
    ],
    steps: ['Combine oats and milk in a bowl.', 'Microwave for 90 seconds if you prefer it warm.', 'Top with sliced banana and peanut butter.']
  },
  {
    id: 'b2', name: 'Avocado & Egg Toast', type: 'Breakfast', emoji: '🥑',
    time: 12, cal: 410, appliance: 'Toaster', costBase: 7.5,
    diets: ['Vegetarian', 'Halal', 'Balanced'], vibes: ['Quick & Easy', 'Fiber Forward'],
    allergies: ['Eggs', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Wholemeal Bread', qty: '2 slices', aisle: 'Pantry & Grains', cost: 1.5 },
      { name: 'Avocado', qty: '0.5', aisle: 'Produce', cost: 4.0 },
      { name: 'Eggs', qty: '2', aisle: 'Protein & Dairy', cost: 1.5 },
      { name: 'Salt & Pepper', qty: 'pinch', aisle: 'Spices & Sauces', cost: 0.5 }
    ],
    steps: ['Toast the bread until golden.', 'Mash avocado with salt & pepper and spread on toast.', 'Top with fried or boiled eggs.']
  },
  {
    id: 'b3', name: 'Berry Protein Smoothie', type: 'Breakfast', emoji: '🫐',
    time: 5, cal: 320, appliance: 'Blender', costBase: 6.5,
    diets: ['Vegetarian', 'High Protein', 'Gluten-Free', 'Halal'], vibes: ['Quick & Easy', 'Fiber Forward'],
    allergies: ['Dairy'], kidFriendly: true,
    ingredients: [
      { name: 'Frozen Berries', qty: '1 cup', aisle: 'Frozen', cost: 3.5 },
      { name: 'Greek Yogurt', qty: '100g', aisle: 'Protein & Dairy', cost: 2.0 },
      { name: 'Banana', qty: '1', aisle: 'Produce', cost: 1.0 }
    ],
    steps: ['Add all ingredients to your blender.', 'Blend on high for 45 seconds until silky smooth.', 'Serve immediately.']
  },
  {
    id: 'b4', name: 'Classic Veg Fried Rice', type: 'Breakfast', emoji: '🍳',
    time: 15, cal: 440, appliance: 'Stove', costBase: 5.5,
    diets: ['Vegetarian', 'Halal', 'Balanced'], vibes: ['Quick & Easy', 'Budget Saver', 'One-Pot'],
    allergies: ['Eggs', 'Soy', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Rice', qty: '1 cup', aisle: 'Pantry & Grains', cost: 1.2 },
      { name: 'Eggs', qty: '2', aisle: 'Protein & Dairy', cost: 1.5 },
      { name: 'Mixed Veggies', qty: '100g', aisle: 'Frozen', cost: 1.5 },
      { name: 'Soy Sauce', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 0.8 },
      { name: 'Garlic', qty: '2 cloves', aisle: 'Produce', cost: 0.5 }
    ],
    steps: ['Sauté minced garlic in a pan over medium heat.', 'Add veggies and day-old rice, stir-frying for 4 min.', 'Push aside, scramble eggs, mix with soy sauce.']
  },
  {
    id: 'b5', name: 'Vegan Chia Pudding', type: 'Breakfast', emoji: '🥥',
    time: 5, cal: 290, appliance: 'Microwave', costBase: 5.0,
    diets: ['Vegan', 'Vegetarian', 'Halal', 'Keto/Low Carb'], vibes: ['Quick & Easy', 'Fiber Forward', 'Batch Cooking'],
    allergies: ['Gluten'], kidFriendly: false,
    ingredients: [
      { name: 'Chia Seeds', qty: '2 tbsp', aisle: 'Pantry & Grains', cost: 2.0 },
      { name: 'Oat Milk', qty: '200ml', aisle: 'Protein & Dairy', cost: 2.0 },
      { name: 'Banana', qty: '0.5', aisle: 'Produce', cost: 1.0 }
    ],
    steps: ['Whisk chia seeds and oat milk together.', 'Let sit 15 min (or overnight) until thickened.', 'Top with sliced banana.']
  },

  // LUNCH
  {
    id: 'l1', name: 'Air Fryer Crispy Chicken Bowl', type: 'Lunch', emoji: '🍗',
    time: 18, cal: 520, appliance: 'Air Fryer', costBase: 9.5,
    diets: ['High Protein', 'Halal', 'Balanced', 'Gluten-Free'], vibes: ['Quick & Easy', 'Comfort Meal'],
    allergies: [], kidFriendly: true,
    ingredients: [
      { name: 'Chicken Breast', qty: '180g', aisle: 'Protein & Dairy', cost: 5.5 },
      { name: 'Rice', qty: '1 cup', aisle: 'Pantry & Grains', cost: 1.2 },
      { name: 'Cucumber', qty: '0.5', aisle: 'Produce', cost: 1.3 },
      { name: 'Olive Oil', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.5 }
    ],
    steps: ['Toss diced chicken with olive oil and spices.', 'Air fry at 190°C for 12–14 minutes.', 'Serve over rice with crisp cucumber.']
  },
  {
    id: 'l2', name: 'One-Pot Garlic Tomato Pasta', type: 'Lunch', emoji: '🍝',
    time: 20, cal: 490, appliance: 'Stove', costBase: 6.8,
    diets: ['Vegan', 'Vegetarian', 'Halal', 'Balanced'], vibes: ['Comfort Meal', 'One-Pot', 'Budget Saver'],
    allergies: ['Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Pasta', qty: '100g', aisle: 'Pantry & Grains', cost: 1.8 },
      { name: 'Cherry Tomatoes', qty: '120g', aisle: 'Produce', cost: 3.0 },
      { name: 'Garlic', qty: '3 cloves', aisle: 'Produce', cost: 0.5 },
      { name: 'Olive Oil', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.5 }
    ],
    steps: ['Simmer pasta, halved tomatoes, garlic, and olive oil in one pot.', 'Cook until pasta is al dente and sauce thickens.', 'Season with salt & pepper and serve.']
  },
  {
    id: 'l3', name: 'Rice Cooker Chicken & Ginger Rice', type: 'Lunch', emoji: '🍚',
    time: 25, cal: 540, appliance: 'Rice Cooker', costBase: 8.2,
    diets: ['High Protein', 'Halal', 'Balanced'], vibes: ['One-Pot', 'Comfort Meal', 'Batch Cooking'],
    allergies: ['Soy', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Chicken Thigh', qty: '180g', aisle: 'Protein & Dairy', cost: 5.0 },
      { name: 'Rice', qty: '1 cup', aisle: 'Pantry & Grains', cost: 1.2 },
      { name: 'Ginger', qty: '15g', aisle: 'Produce', cost: 0.8 },
      { name: 'Soy Sauce', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.2 }
    ],
    steps: ['Add washed rice, water, sliced ginger, and soy sauce to rice cooker.', 'Place seasoned chicken thigh on top.', 'Press cook; fluff and slice once done.']
  },
  {
    id: 'l4', name: 'Tofu & Broccoli Stir-Fry', type: 'Lunch', emoji: '🥦',
    time: 15, cal: 390, appliance: 'Stove', costBase: 6.5,
    diets: ['Vegan', 'Vegetarian', 'High Protein', 'Halal', 'Keto/Low Carb'], vibes: ['Quick & Easy', 'Fiber Forward', 'Budget Saver'],
    allergies: ['Soy', 'Gluten'], kidFriendly: false,
    ingredients: [
      { name: 'Firm Tofu', qty: '150g', aisle: 'Protein & Dairy', cost: 2.5 },
      { name: 'Broccoli', qty: '150g', aisle: 'Produce', cost: 2.5 },
      { name: 'Garlic', qty: '2 cloves', aisle: 'Produce', cost: 0.5 },
      { name: 'Soy Sauce', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.0 }
    ],
    steps: ['Pan-sear cubed tofu until golden.', 'Add broccoli florets and garlic with a splash of water.', 'Toss with soy sauce for 2 minutes.']
  },
  {
    id: 'l5', name: 'Oven-Baked Salmon & Greens', type: 'Lunch', emoji: '🐟',
    time: 22, cal: 510, appliance: 'Oven', costBase: 14.0,
    diets: ['High Protein', 'Keto/Low Carb', 'Gluten-Free', 'Halal'], vibes: ['Comfort Meal', 'Fiber Forward'],
    allergies: [], kidFriendly: true,
    ingredients: [
      { name: 'Salmon Fillet', qty: '150g', aisle: 'Protein & Dairy', cost: 10.0 },
      { name: 'Asparagus', qty: '100g', aisle: 'Produce', cost: 2.5 },
      { name: 'Olive Oil', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.5 }
    ],
    steps: ['Preheat oven to 200°C.', 'Drizzle salmon and asparagus with olive oil.', 'Bake for 15 minutes until flaky.']
  },

  // DINNER
  {
    id: 'd1', name: 'Air Fryer Honey Soy Chicken', type: 'Dinner', emoji: '🍱',
    time: 20, cal: 560, appliance: 'Air Fryer', costBase: 9.8,
    diets: ['High Protein', 'Halal', 'Balanced'], vibes: ['Quick & Easy', 'Comfort Meal', 'Batch Cooking'],
    allergies: ['Soy', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Chicken Breast', qty: '200g', aisle: 'Protein & Dairy', cost: 6.0 },
      { name: 'Honey', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.3 },
      { name: 'Soy Sauce', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.0 },
      { name: 'Rice', qty: '1 cup', aisle: 'Pantry & Grains', cost: 1.5 }
    ],
    steps: ['Coat chicken in honey and soy sauce.', 'Air fry at 185°C for 14 minutes, turning halfway.', 'Serve hot over steamed rice.']
  },
  {
    id: 'd2', name: 'Slow Cooker Hearty Beef Stew', type: 'Dinner', emoji: '🍲',
    time: 30, cal: 590, appliance: 'Slow Cooker', costBase: 12.5,
    diets: ['High Protein', 'Halal', 'Balanced', 'Gluten-Free'], vibes: ['Comfort Meal', 'Batch Cooking', 'One-Pot'],
    allergies: [], kidFriendly: true,
    ingredients: [
      { name: 'Beef Chuck', qty: '200g', aisle: 'Protein & Dairy', cost: 8.5 },
      { name: 'Potatoes', qty: '150g', aisle: 'Produce', cost: 1.5 },
      { name: 'Carrots', qty: '100g', aisle: 'Produce', cost: 1.5 },
      { name: 'Onion', qty: '1', aisle: 'Produce', cost: 1.0 }
    ],
    steps: ['Chop beef, potatoes, carrots, and onion.', 'Add everything to the slow cooker with broth.', 'Cook on Low for 6–8 hours until fork-tender.']
  },
  {
    id: 'd3', name: 'Garlic Butter Prawn Pasta', type: 'Dinner', emoji: '🍤',
    time: 18, cal: 540, appliance: 'Stove', costBase: 13.5,
    diets: ['High Protein', 'Halal', 'Balanced'], vibes: ['Quick & Easy', 'Comfort Meal'],
    allergies: ['Shellfish', 'Dairy', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Prawns', qty: '150g', aisle: 'Protein & Dairy', cost: 8.5 },
      { name: 'Pasta', qty: '100g', aisle: 'Pantry & Grains', cost: 1.8 },
      { name: 'Butter', qty: '1 tbsp', aisle: 'Protein & Dairy', cost: 1.7 },
      { name: 'Garlic', qty: '3 cloves', aisle: 'Produce', cost: 1.5 }
    ],
    steps: ['Boil pasta until al dente.', 'Sauté garlic and prawns in butter for 3 minutes.', 'Toss pasta in pan with a splash of pasta water.']
  },
  {
    id: 'd4', name: 'Sheet-Pan Roasted Veggie & Chickpeas', type: 'Dinner', emoji: '🥗',
    time: 25, cal: 460, appliance: 'Oven', costBase: 6.2,
    diets: ['Vegan', 'Vegetarian', 'Halal', 'Gluten-Free', 'Balanced'], vibes: ['Fiber Forward', 'Batch Cooking', 'Budget Saver', 'One-Pot'],
    allergies: [], kidFriendly: false,
    ingredients: [
      { name: 'Chickpeas (can)', qty: '150g', aisle: 'Pantry & Grains', cost: 2.0 },
      { name: 'Sweet Potato', qty: '150g', aisle: 'Produce', cost: 2.2 },
      { name: 'Olive Oil', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.0 },
      { name: 'Onion', qty: '1', aisle: 'Produce', cost: 1.0 }
    ],
    steps: ['Toss chickpeas and diced veggies with olive oil.', 'Roast at 200°C for 22 minutes.', 'Season generously and serve warm.']
  },
  {
    id: 'd5', name: 'Microwave Teriyaki Salmon Bowl', type: 'Dinner', emoji: '🍚',
    time: 10, cal: 490, appliance: 'Microwave', costBase: 11.5,
    diets: ['High Protein', 'Halal', 'Balanced'], vibes: ['Quick & Easy', 'One-Pot'],
    allergies: ['Soy', 'Gluten'], kidFriendly: true,
    ingredients: [
      { name: 'Salmon Fillet', qty: '130g', aisle: 'Protein & Dairy', cost: 8.5 },
      { name: 'Rice', qty: '1 cup', aisle: 'Pantry & Grains', cost: 1.5 },
      { name: 'Soy Sauce', qty: '1 tbsp', aisle: 'Spices & Sauces', cost: 1.5 }
    ],
    steps: ['Brush salmon with soy sauce in a covered microwave-safe dish.', 'Microwave 3–4 minutes until cooked through.', 'Serve over warm rice.']
  },

  // SNACKS
  {
    id: 's1', name: 'Apple & Peanut Butter Slices', type: 'Snacks', emoji: '🍎',
    time: 3, cal: 210, appliance: 'Toaster', costBase: 3.0,
    diets: ['Vegan', 'Vegetarian', 'Halal', 'Gluten-Free', 'Balanced'], vibes: ['Quick & Easy', 'Fiber Forward', 'Budget Saver'],
    allergies: ['Peanuts'], kidFriendly: true,
    ingredients: [
      { name: 'Apple', qty: '1', aisle: 'Produce', cost: 2.0 },
      { name: 'Peanut Butter', qty: '1 tbsp', aisle: 'Pantry & Grains', cost: 1.0 }
    ],
    steps: ['Slice apple into wedges.', 'Serve with a spoonful of peanut butter for dipping.']
  },
  {
    id: 's2', name: 'Greek Yogurt & Berry Cup', type: 'Snacks', emoji: '🍓',
    time: 2, cal: 180, appliance: 'Microwave', costBase: 4.0,
    diets: ['Vegetarian', 'High Protein', 'Gluten-Free', 'Halal'], vibes: ['Quick & Easy', 'Fiber Forward'],
    allergies: ['Dairy'], kidFriendly: true,
    ingredients: [
      { name: 'Greek Yogurt', qty: '120g', aisle: 'Protein & Dairy', cost: 2.2 },
      { name: 'Frozen Berries', qty: '0.5 cup', aisle: 'Frozen', cost: 1.8 }
    ],
    steps: ['Scoop yogurt into a bowl.', 'Top with berries (microwave berries 20 sec for a warm compote).']
  },
  {
    id: 's3', name: 'Air Fryer Roasted Chickpeas', type: 'Snacks', emoji: '🫘',
    time: 12, cal: 220, appliance: 'Air Fryer', costBase: 2.8,
    diets: ['Vegan', 'Vegetarian', 'Halal', 'Gluten-Free'], vibes: ['Fiber Forward', 'Budget Saver', 'Quick & Easy'],
    allergies: [], kidFriendly: true,
    ingredients: [
      { name: 'Chickpeas (can)', qty: '100g', aisle: 'Pantry & Grains', cost: 1.8 },
      { name: 'Olive Oil', qty: '1 tsp', aisle: 'Spices & Sauces', cost: 1.0 }
    ],
    steps: ['Pat chickpeas dry and toss with olive oil.', 'Air fry at 190°C for 10–12 minutes until crunchy.']
  }
];
