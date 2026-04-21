// ─── Curate.ai Demo Data ───────────────────────────────────────────────────

export const CURRENT_USER = {
  id: 'user_alex',
  username: 'alex_brews',
  name: 'Alex',
  bio: 'Coffee enthusiast & home barista. Sharing my daily brews and recipes.',
  postsCount: 24,
  followers: 1248,
  following: 342,
};

export const STORY_USERS = [
  { id: 'u1', username: 'alex_brews', displayName: 'Alex' },
  { id: 'u2', username: 'jamie_sips', displayName: 'Jamie' },
  { id: 'u3', username: 'sam_coffee', displayName: 'Sam' },
  { id: 'u4', username: 'riley_tea', displayName: 'Riley' },
  { id: 'u5', username: 'morgan_cafe', displayName: 'Morgan' },
];

export const INITIAL_RECIPES = [
  {
    id: 'r1',
    title: 'Iced Oat Latte',
    difficulty: 'Easy',
    time: '10 min',
    rating: 4.5,
    reviewCount: 47,
    tags: ['Coffee', 'Iced'],
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500&q=80',
    description: 'A smooth, creamy iced latte made with oat milk and rich espresso. Perfect for warm mornings with a beautiful layered look.',
    ingredients: [
      { name: 'Oat Milk', amount: '1 cup' },
      { name: 'Espresso', amount: '2 shots' },
      { name: 'Vanilla Syrup', amount: '1 tbsp' },
      { name: 'Ice', amount: '1 cup' },
    ],
    equipment: ['Espresso Machine', 'Tall Glass'],
    steps: [
      {
        instruction: 'Pull two shots of espresso and let cool slightly.',
        ingredients: [{ name: 'Espresso', amount: '2 shots' }],
        equipment: ['Espresso Machine'],
        tip: 'Use medium-fine grind for best extraction.',
      },
      {
        instruction: 'Fill a tall glass with ice cubes.',
        ingredients: [{ name: 'Ice', amount: '1 cup' }],
        equipment: ['Tall Glass'],
        tip: 'Larger ice cubes melt slower, keeping your drink from diluting too quickly.',
      },
      {
        instruction: 'Pour oat milk over the ice until glass is 3/4 full.',
        ingredients: [{ name: 'Oat Milk', amount: '1 cup' }],
        equipment: [],
        tip: 'Shake the oat milk well before pouring.',
      },
      {
        instruction: 'Add vanilla syrup and stir gently.',
        ingredients: [{ name: 'Vanilla Syrup', amount: '1 tbsp' }],
        equipment: [],
        tip: 'Adjust syrup amount to taste if you prefer less sweetness.',
      },
      {
        instruction: 'Slowly pour espresso shots over the back of a spoon to create layers.',
        ingredients: [],
        equipment: ['Spoon'],
        tip: 'Pouring slowly over a spoon helps keep the layers separated.',
      },
      {
        instruction: 'Stir before drinking and enjoy!',
        ingredients: [],
        equipment: [],
        tip: 'Enjoy your perfectly layered Iced Oat Latte!',
      },
    ],
    saved: true,
    savedDate: 'Today',
    missingItems: ['Oat Milk'],
  },
  {
    id: 'r2',
    title: 'Caffè Americano',
    difficulty: 'Easy',
    time: '10 min',
    rating: 4.2,
    reviewCount: 31,
    tags: ['Coffee', 'Hot'],
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80',
    description: 'Classic espresso diluted with hot water for a smooth, bold coffee experience. Simple, elegant, and timeless.',
    ingredients: [
      { name: 'Espresso', amount: '2 shots' },
      { name: 'Hot Water', amount: '150ml' },
    ],
    equipment: ['Espresso Machine', 'Mug'],
    steps: [
      {
        instruction: 'Pull two shots of espresso.',
        ingredients: [{ name: 'Espresso', amount: '2 shots' }],
        equipment: ['Espresso Machine'],
        tip: 'Use freshly ground beans for best flavor.',
      },
      {
        instruction: 'Heat water to just below boiling (90°C / 195°F).',
        ingredients: [{ name: 'Hot Water', amount: '150ml' }],
        equipment: [],
        tip: 'Avoid boiling water as it can make the coffee bitter.',
      },
      {
        instruction: 'Pour espresso into mug first, then gently add hot water.',
        ingredients: [],
        equipment: ['Mug'],
        tip: 'Adding water after espresso preserves the crema on top.',
      },
    ],
    saved: true,
    savedDate: 'Yesterday',
    missingItems: [],
  },
  {
    id: 'r3',
    title: 'Ethiopian Pour Over',
    difficulty: 'Medium',
    time: '15 min',
    rating: 4.8,
    reviewCount: 62,
    tags: ['Coffee', 'Hot'],
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&q=80',
    description: 'A clean, floral pour over highlighting Ethiopian single-origin beans with bright fruit notes. The terroir shines in every sip.',
    ingredients: [
      { name: 'Ethiopian Coffee Beans', amount: '20g (medium-fine grind)' },
      { name: 'Filtered Water', amount: '300ml (96°C / 205°F)' },
      { name: 'Cinnamon', amount: 'Pinch (optional)' },
    ],
    equipment: ['Pour Over Dripper', 'Gooseneck Kettle', 'Coffee Grinder', 'Paper Filter'],
    steps: [
      {
        instruction: 'Boil water and let cool to 96°C (205°F).',
        ingredients: [{ name: 'Filtered Water', amount: '300ml' }],
        equipment: ['Gooseneck Kettle'],
        tip: 'Precise temperature is key for Ethiopian beans.',
      },
      {
        instruction: 'Grind 20g of coffee beans to medium-fine consistency.',
        ingredients: [{ name: 'Ethiopian Coffee Beans', amount: '20g' }],
        equipment: ['Coffee Grinder'],
        tip: 'A burr grinder gives more consistent results.',
      },
      {
        instruction: 'Place paper filter in dripper, rinse with hot water, discard rinse.',
        ingredients: [],
        equipment: ['Pour Over Dripper', 'Paper Filter'],
        tip: 'Rinsing removes paper taste and preheats your vessel.',
      },
      {
        instruction: 'Add ground coffee and pour 40ml water to bloom. Wait 30 seconds.',
        ingredients: [],
        equipment: [],
        tip: 'The bloom releases CO2 for better extraction.',
      },
    ],
    saved: false,
    savedDate: null,
    missingItems: [],
  },
  {
    id: 'r4',
    title: 'Cold Brew',
    difficulty: 'Medium',
    time: '12 hr',
    rating: 4.7,
    reviewCount: 89,
    tags: ['Coffee', 'Iced'],
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&q=80',
    description: 'Smooth, low-acidity cold brew concentrate made by steeping coarsely ground coffee in cold water overnight.',
    ingredients: [
      { name: 'Coarse Ground Coffee', amount: '100g' },
      { name: 'Cold Water', amount: '800ml' },
    ],
    equipment: ['Mason Jar', 'Fine Mesh Strainer', 'Coffee Filter'],
    steps: [
      {
        instruction: 'Combine coarsely ground coffee with cold water in a mason jar.',
        ingredients: [{ name: 'Coarse Ground Coffee', amount: '100g' }, { name: 'Cold Water', amount: '800ml' }],
        equipment: ['Mason Jar'],
        tip: 'Use a 1:8 coffee to water ratio for concentrate.',
      },
      {
        instruction: 'Stir to ensure all grounds are saturated.',
        ingredients: [],
        equipment: [],
        tip: 'Make sure no dry clumps remain.',
      },
      {
        instruction: 'Cover and refrigerate for 12–24 hours.',
        ingredients: [],
        equipment: [],
        tip: 'Longer steep = stronger brew. 16 hours is the sweet spot.',
      },
      {
        instruction: 'Strain through fine mesh, then coffee filter. Serve over ice.',
        ingredients: [],
        equipment: ['Fine Mesh Strainer', 'Coffee Filter'],
        tip: 'Double straining gives you the clearest cold brew.',
      },
    ],
    saved: true,
    savedDate: '3 days ago',
    missingItems: [],
  },
  {
    id: 'r5',
    title: 'Vietnamese Coffee',
    difficulty: 'Easy',
    time: '8 min',
    rating: 4.6,
    reviewCount: 54,
    tags: ['Coffee', 'Iced'],
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&q=80',
    description: 'Rich Vietnamese-style drip coffee with sweetened condensed milk over ice. Intensely satisfying.',
    ingredients: [
      { name: 'Vietnamese Ground Coffee', amount: '20g' },
      { name: 'Hot Water', amount: '120ml' },
      { name: 'Sweetened Condensed Milk', amount: '2 tbsp' },
      { name: 'Ice', amount: '1 cup' },
    ],
    equipment: ['Phin Filter', 'Glass'],
    steps: [
      {
        instruction: 'Add condensed milk to the bottom of the glass.',
        ingredients: [{ name: 'Sweetened Condensed Milk', amount: '2 tbsp' }],
        equipment: ['Glass'],
        tip: 'Adjust amount to your sweetness preference.',
      },
      {
        instruction: 'Brew coffee through phin filter with hot water. Let drip (about 4 min).',
        ingredients: [{ name: 'Vietnamese Ground Coffee', amount: '20g' }, { name: 'Hot Water', amount: '120ml' }],
        equipment: ['Phin Filter'],
        tip: 'Patience is key — slow drip means full flavor.',
      },
      {
        instruction: 'Pour coffee over condensed milk, add ice, and stir.',
        ingredients: [{ name: 'Ice', amount: '1 cup' }],
        equipment: [],
        tip: 'Stir vigorously to combine condensed milk.',
      },
    ],
    saved: true,
    savedDate: '1 week ago',
    missingItems: [],
  },
  {
    id: 'r6',
    title: 'Chai Concentrate',
    difficulty: 'Easy',
    time: '15 min',
    rating: 4.8,
    reviewCount: 41,
    tags: ['Tea', 'Hot'],
    image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=500&q=80',
    description: 'A warming spiced chai concentrate perfect for lattes. Make a batch and store for the entire week.',
    ingredients: [
      { name: 'Black Tea Bags', amount: '4' },
      { name: 'Chai Tea Powder', amount: '2 tbsp' },
      { name: 'Water', amount: '500ml' },
      { name: 'Cinnamon Stick', amount: '1' },
    ],
    equipment: ['Saucepan', 'Strainer'],
    steps: [
      {
        instruction: 'Combine water, cinnamon stick, and chai powder in saucepan.',
        ingredients: [{ name: 'Water', amount: '500ml' }, { name: 'Chai Tea Powder', amount: '2 tbsp' }, { name: 'Cinnamon Stick', amount: '1' }],
        equipment: ['Saucepan'],
        tip: 'Toast spices first for deeper flavor.',
      },
      {
        instruction: 'Bring to boil, then reduce and simmer for 10 minutes.',
        ingredients: [],
        equipment: [],
        tip: 'Keep heat low after boiling to avoid bitterness.',
      },
      {
        instruction: 'Add tea bags, steep 5 minutes, then strain and store.',
        ingredients: [{ name: 'Black Tea Bags', amount: '4' }],
        equipment: ['Strainer'],
        tip: 'Keeps in fridge for up to 1 week.',
      },
    ],
    saved: false,
    savedDate: null,
    missingItems: ['Chai Tea Powder'],
  },
  {
    id: 'r7',
    title: 'Espresso Tonic',
    difficulty: 'Medium',
    time: '5 min',
    rating: 4.3,
    reviewCount: 28,
    tags: ['Coffee', 'Iced'],
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510bd9d4?w=500&q=80',
    description: 'A refreshing summer drink — bright espresso meets fizzy tonic water for an unexpected, delicious combination.',
    ingredients: [
      { name: 'Espresso', amount: '2 shots' },
      { name: 'Tonic Water', amount: '150ml' },
      { name: 'Ice', amount: '1 cup' },
      { name: 'Lime Slice', amount: '1' },
    ],
    equipment: ['Espresso Machine', 'Glass'],
    steps: [
      {
        instruction: 'Fill glass with ice and pour cold tonic water.',
        ingredients: [{ name: 'Tonic Water', amount: '150ml' }, { name: 'Ice', amount: '1 cup' }],
        equipment: ['Glass'],
        tip: 'Use premium tonic for best flavor.',
      },
      {
        instruction: 'Pull two espresso shots and let cool slightly.',
        ingredients: [{ name: 'Espresso', amount: '2 shots' }],
        equipment: ['Espresso Machine'],
        tip: 'Room-temp espresso keeps the bubbles alive.',
      },
      {
        instruction: 'Slowly pour espresso over tonic and garnish with lime.',
        ingredients: [{ name: 'Lime Slice', amount: '1' }],
        equipment: [],
        tip: 'Pour slowly to create a beautiful layered effect.',
      },
    ],
    saved: false,
    savedDate: null,
    missingItems: [],
  },
];

export const INITIAL_FEED = [
  {
    id: 'fp1',
    userId: 'user_alex',
    username: 'alex_brews',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
    caption: 'Perfect morning pour over with Ethiopian beans. The floral notes are incredible today.',
    likes: 42,
    liked: false,
    recipeTag: 'Ethiopian Pour Over Recipe',
    recipeId: 'r3',
    time: '2 hours ago',
    comments: [
      { userId: 'u2', username: 'jamie_sips', text: 'This looks amazing! What grinder are you using?', time: '2h ago' },
      { userId: 'u3', username: 'sam_coffee', text: 'Ethiopian beans are my favorite too!', time: '3h ago' },
      { userId: 'u4', username: 'riley_tea', text: 'Need to try this recipe asap', time: '4h ago' },
      { userId: 'u5', username: 'morgan_cafe', text: 'The color on that brew is perfect', time: '5h ago' },
    ],
  },
  {
    id: 'fp2',
    userId: 'u2',
    username: 'jamie_sips',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80',
    caption: 'Cold brew season never ends 🧊',
    likes: 89,
    liked: false,
    recipeTag: null,
    recipeId: null,
    time: '5 hours ago',
    comments: [],
  },
  {
    id: 'fp3',
    userId: 'u3',
    username: 'sam_coffee',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80',
    caption: 'Vietnamese coffee hits different every single time.',
    likes: 67,
    liked: true,
    recipeTag: 'Vietnamese Coffee Recipe',
    recipeId: 'r5',
    time: '8 hours ago',
    comments: [
      { userId: 'u1', username: 'alex_brews', text: 'So good!', time: '7h ago' },
    ],
  },
];

export const INITIAL_MY_CAFE = {
  ingredients: ['Espresso Beans', 'Vanilla Syrup', 'Ice', 'Almond Milk', 'Whole Milk'],
  equipment: ['Espresso Machine', 'Tall Glass', 'Gooseneck Kettle', 'Pour Over Dripper'],
};

export const INITIAL_REVIEWS = {
  r1: [
    { username: 'Sarah M.', rating: 5, text: 'Best Coffee Recipe. Will definitely be making this again!', time: '2 days ago', helpful: 0 },
    { username: 'Mike C.', rating: 4, text: 'Great recipe! Easy to follow. Could use more espresso for a stronger coffee flavor.', time: '1 week ago', helpful: 8 },
    { username: 'Emma L.', rating: 5, text: 'This is my new morning drink. Simple and easy to make. Highly recommend!', time: '1 week ago', helpful: 3 },
  ],
  r2: [
    { username: 'Jamie S.', rating: 5, text: 'Classic and perfect. Never fails.', time: '3 days ago', helpful: 0 },
  ],
  r3: [
    { username: 'Riley T.', rating: 5, text: 'Incredible floral notes. This changed my pour over game!', time: '5 days ago', helpful: 2 },
  ],
  r4: [], r5: [], r6: [], r7: [],
};

export const SUBSTITUTES = {
  'Oat Milk': [
    { name: 'Almond Milk', description: 'Similar nutty flavor, slightly thinner', match: 'Best Match', color: '#2d7a2d' },
    { name: '2% Milk', description: 'Creamier, less plant-based flavor', match: 'Good Match', color: '#5a7a2d' },
    { name: 'Coconut Milk', description: 'Adds subtle tropical sweetness', match: 'Good Match', color: '#5a7a2d' },
    { name: 'Soy Milk', description: 'Neutral taste, froths well', match: 'Okay', color: '#7a5a2d' },
  ],
  'Chai Tea Powder': [
    { name: 'Chai Tea Bags', description: 'Similar flavor, slightly less concentrated', match: 'Best Match', color: '#2d7a2d' },
    { name: 'Masala Spice Mix', description: 'Make your own blend from scratch', match: 'Good Match', color: '#5a7a2d' },
  ],
};

export const ALL_INGREDIENTS = [
  'Espresso Beans', 'Oat Milk', 'Vanilla Syrup', 'Ice', 'Almond Milk', 'Whole Milk',
  'Vietnamese Ground Coffee', 'Sweetened Condensed Milk', 'Chai Tea Powder', 'Black Tea Bags',
  'Cinnamon Stick', 'Tonic Water', 'Lime', 'Cold Water', 'Filtered Water', 'Hot Water',
  'Ethiopian Coffee Beans', 'Coarse Ground Coffee', '2% Milk', 'Coconut Milk', 'Soy Milk',
  'Brown Sugar', 'Honey', 'Matcha Powder', 'Cocoa Powder',
];

export const ALL_EQUIPMENT = [
  'Espresso Machine', 'Tall Glass', 'Gooseneck Kettle', 'Pour Over Dripper', 'Paper Filter',
  'Coffee Grinder', 'Mason Jar', 'Fine Mesh Strainer', 'Phin Filter', 'Saucepan',
  'Mug', 'French Press', 'AeroPress', 'Milk Frother', 'Kitchen Scale', 'Timer',
  'Chemex', 'Moka Pot', 'Spoon', 'Strainer',
];

export const DEMO_GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&q=80',
  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80',
  'https://images.unsplash.com/photo-1485808191679-5f86510bd9d4?w=600&q=80',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
  'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=600&q=80',
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80',
  'https://images.unsplash.com/photo-1606483956061-46a898dce538?w=600&q=80',
];
