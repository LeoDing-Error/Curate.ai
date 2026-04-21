const EXTRA_RECIPES = [
  {
    id: 'r8',
    title: 'Honey Lavender Latte',
    difficulty: 'Medium',
    time: '12 min',
    rating: 4.7,
    reviewCount: 36,
    tags: ['Coffee', 'Hot'],
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=700&q=80',
    description: 'A soft floral latte with espresso, steamed milk, honey, and a light lavender finish.',
    ingredients: ['Espresso', 'Whole Milk', 'Honey', 'Lavender Syrup'],
    equipment: ['Espresso Machine', 'Milk Frother', 'Mug'],
  },
  {
    id: 'r9',
    title: 'Matcha Cloud Latte',
    difficulty: 'Easy',
    time: '8 min',
    rating: 4.6,
    reviewCount: 44,
    tags: ['Tea', 'Iced', 'Quick'],
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=700&q=80',
    description: 'Iced matcha shaken smooth and topped with a lightly sweet milk foam.',
    ingredients: ['Matcha Powder', 'Cold Water', 'Oat Milk', 'Vanilla Syrup', 'Ice'],
    equipment: ['Bamboo Whisk', 'Tall Glass', 'Milk Frother'],
  },
  {
    id: 'r10',
    title: 'Brown Sugar Shaken Espresso',
    difficulty: 'Easy',
    time: '7 min',
    rating: 4.8,
    reviewCount: 72,
    tags: ['Coffee', 'Iced', 'Quick'],
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80',
    description: 'Espresso shaken with brown sugar and cinnamon, then poured over ice with oat milk.',
    ingredients: ['Espresso', 'Brown Sugar', 'Cinnamon', 'Oat Milk', 'Ice'],
    equipment: ['Espresso Machine', 'Cocktail Shaker', 'Tall Glass'],
  },
  {
    id: 'r11',
    title: 'London Fog',
    difficulty: 'Easy',
    time: '10 min',
    rating: 4.5,
    reviewCount: 29,
    tags: ['Tea', 'Hot', 'Quick'],
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700&q=80',
    description: 'Earl Grey tea with vanilla and steamed milk for a cozy cafe classic.',
    ingredients: ['Earl Grey Tea', 'Hot Water', 'Vanilla Syrup', 'Whole Milk'],
    equipment: ['Mug', 'Milk Frother', 'Kettle'],
  },
  {
    id: 'r12',
    title: 'Cortado',
    difficulty: 'Medium',
    time: '6 min',
    rating: 4.4,
    reviewCount: 21,
    tags: ['Coffee', 'Hot', 'Quick'],
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700&q=80',
    description: 'Equal parts espresso and silky steamed milk for a balanced short drink.',
    ingredients: ['Espresso', 'Whole Milk'],
    equipment: ['Espresso Machine', 'Milk Frother', 'Small Glass'],
  },
  {
    id: 'r13',
    title: 'Iced Hojicha Latte',
    difficulty: 'Easy',
    time: '8 min',
    rating: 4.6,
    reviewCount: 33,
    tags: ['Tea', 'Iced', 'Quick'],
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700&q=80',
    description: 'Roasted green tea powder whisked with water and layered with cold milk.',
    ingredients: ['Hojicha Powder', 'Cold Water', 'Oat Milk', 'Maple Syrup', 'Ice'],
    equipment: ['Bamboo Whisk', 'Tall Glass'],
  },
  {
    id: 'r14',
    title: 'Mocha Frappe',
    difficulty: 'Easy',
    time: '9 min',
    rating: 4.3,
    reviewCount: 58,
    tags: ['Coffee', 'Iced', 'Quick'],
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700&q=80',
    description: 'A blended iced coffee with cocoa, milk, and a smooth cafe-style finish.',
    ingredients: ['Cold Brew', 'Cocoa Powder', 'Whole Milk', 'Simple Syrup', 'Ice'],
    equipment: ['Blender', 'Tall Glass'],
  },
  {
    id: 'r15',
    title: 'AeroPress Classic',
    difficulty: 'Medium',
    time: '5 min',
    rating: 4.7,
    reviewCount: 64,
    tags: ['Coffee', 'Hot', 'Quick'],
    image: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=700&q=80',
    description: 'A clean, concentrated AeroPress brew with a quick immersion method.',
    ingredients: ['Medium Ground Coffee', 'Filtered Water'],
    equipment: ['AeroPress', 'Paper Filter', 'Kettle', 'Timer'],
  },
  {
    id: 'r16',
    title: 'Mint Green Iced Tea',
    difficulty: 'Easy',
    time: '12 min',
    rating: 4.4,
    reviewCount: 25,
    tags: ['Tea', 'Iced'],
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700&q=80',
    description: 'Refreshing green tea chilled with mint and a touch of honey.',
    ingredients: ['Green Tea Bags', 'Fresh Mint', 'Honey', 'Cold Water', 'Ice'],
    equipment: ['Kettle', 'Pitcher', 'Strainer'],
  },
  {
    id: 'r17',
    title: 'Cardamom Cappuccino',
    difficulty: 'Medium',
    time: '9 min',
    rating: 4.6,
    reviewCount: 39,
    tags: ['Coffee', 'Hot', 'Quick'],
    image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=700&q=80',
    description: 'A classic cappuccino warmed with ground cardamom and a tiny honey finish.',
    ingredients: ['Espresso', 'Whole Milk', 'Cardamom', 'Honey'],
    equipment: ['Espresso Machine', 'Milk Frother', 'Mug'],
  },
  {
    id: 'r18',
    title: 'Thai Iced Tea',
    difficulty: 'Easy',
    time: '15 min',
    rating: 4.7,
    reviewCount: 53,
    tags: ['Tea', 'Iced'],
    image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=700&q=80',
    description: 'Strong black tea sweetened and finished with creamy milk over ice.',
    ingredients: ['Thai Tea Leaves', 'Hot Water', 'Sweetened Condensed Milk', 'Evaporated Milk', 'Ice'],
    equipment: ['Saucepan', 'Strainer', 'Tall Glass'],
  },
  {
    id: 'r19',
    title: 'Chemex Citrus Pour Over',
    difficulty: 'Medium',
    time: '16 min',
    rating: 4.8,
    reviewCount: 48,
    tags: ['Coffee', 'Hot'],
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&q=80',
    description: 'A bright Chemex brew tuned for citrusy light-roast beans.',
    ingredients: ['Light Roast Coffee Beans', 'Filtered Water', 'Orange Peel'],
    equipment: ['Chemex', 'Paper Filter', 'Gooseneck Kettle', 'Coffee Grinder', 'Kitchen Scale'],
  },
  {
    id: 'r20',
    title: 'Maple Oat Cold Brew',
    difficulty: 'Easy',
    time: '5 min',
    rating: 4.5,
    reviewCount: 27,
    tags: ['Coffee', 'Iced', 'Quick'],
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700&q=80',
    description: 'Cold brew over ice with maple syrup and creamy oat milk.',
    ingredients: ['Cold Brew', 'Maple Syrup', 'Oat Milk', 'Ice'],
    equipment: ['Tall Glass', 'Spoon'],
  },
  {
    id: 'r21',
    title: 'Moka Pot Cafe Cubano',
    difficulty: 'Medium',
    time: '10 min',
    rating: 4.6,
    reviewCount: 42,
    tags: ['Coffee', 'Hot'],
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80',
    description: 'Bold moka pot coffee whipped with sugar into a glossy espuma.',
    ingredients: ['Fine Ground Coffee', 'Filtered Water', 'Sugar'],
    equipment: ['Moka Pot', 'Mug', 'Spoon'],
  },
  {
    id: 'r22',
    title: 'Rooibos Vanilla Latte',
    difficulty: 'Easy',
    time: '11 min',
    rating: 4.4,
    reviewCount: 19,
    tags: ['Tea', 'Hot'],
    image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=700&q=80',
    description: 'Naturally caffeine-free rooibos with vanilla and steamed milk.',
    ingredients: ['Rooibos Tea', 'Hot Water', 'Vanilla Syrup', 'Whole Milk'],
    equipment: ['Kettle', 'Mug', 'Milk Frother'],
  },
  {
    id: 'r23',
    title: 'Sea Salt Caramel Iced Latte',
    difficulty: 'Easy',
    time: '8 min',
    rating: 4.5,
    reviewCount: 46,
    tags: ['Coffee', 'Iced', 'Quick'],
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510bd9d4?w=700&q=80',
    description: 'Iced espresso with caramel, milk, and a small pinch of sea salt.',
    ingredients: ['Espresso', 'Caramel Sauce', 'Sea Salt', 'Whole Milk', 'Ice'],
    equipment: ['Espresso Machine', 'Tall Glass', 'Spoon'],
  },
  {
    id: 'r24',
    title: 'Genmaicha Latte',
    difficulty: 'Easy',
    time: '10 min',
    rating: 4.6,
    reviewCount: 31,
    tags: ['Tea', 'Hot'],
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700&q=80',
    description: 'Toasty green tea steeped strong and softened with steamed milk.',
    ingredients: ['Genmaicha Tea', 'Hot Water', 'Oat Milk', 'Honey'],
    equipment: ['Kettle', 'Mug', 'Milk Frother'],
  },
];

const EXTRA_STORY_USERS = [
  { id: 'u6', username: 'taylor_matcha', displayName: 'Taylor' },
  { id: 'u7', username: 'casey_crema', displayName: 'Casey' },
  { id: 'u8', username: 'nora_steeps', displayName: 'Nora' },
];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseMinutes(time) {
  const normalized = String(time || '').toLowerCase();
  const amount = Number.parseInt(normalized, 10);
  if (!Number.isFinite(amount)) return 10;
  if (normalized.includes('hr')) return amount * 60;
  return amount;
}

function imageObject(url, alt) {
  return {
    url,
    storagePath: null,
    alt,
    source: 'external',
  };
}

function toIngredientObjects(names) {
  return names.map((name) => ({ name, amount: defaultAmount(name) }));
}

function defaultAmount(name) {
  const lower = name.toLowerCase();
  if (lower.includes('espresso')) return '2 shots';
  if (lower.includes('coffee')) return '20g';
  if (lower.includes('tea')) return '2 tsp';
  if (lower.includes('milk')) return '3/4 cup';
  if (lower.includes('water')) return '200ml';
  if (lower.includes('ice')) return '1 cup';
  if (lower.includes('syrup') || lower.includes('honey') || lower.includes('sugar')) return '1 tbsp';
  return 'To taste';
}

function buildSteps(recipe) {
  const firstIngredient = recipe.ingredients[0];
  const secondIngredient = recipe.ingredients[1];

  return [
    {
      instruction: `Prepare ${firstIngredient.toLowerCase()} for ${recipe.title}.`,
      ingredients: [{ name: firstIngredient, amount: defaultAmount(firstIngredient) }],
      equipment: recipe.equipment.slice(0, 1),
      tip: 'Use fresh ingredients for the clearest flavor.',
    },
    {
      instruction: secondIngredient
        ? `Combine with ${secondIngredient.toLowerCase()} and mix until smooth.`
        : 'Combine the prepared base with the remaining ingredients.',
      ingredients: secondIngredient ? [{ name: secondIngredient, amount: defaultAmount(secondIngredient) }] : [],
      equipment: recipe.equipment.slice(1, 2),
      tip: recipe.tags.includes('Iced') ? 'Chill the serving glass before building the drink.' : 'Preheat the cup to keep the drink warm.',
    },
    {
      instruction: 'Taste, adjust sweetness, and serve immediately.',
      ingredients: recipe.ingredients.slice(2).map((name) => ({ name, amount: defaultAmount(name) })),
      equipment: recipe.equipment.slice(2),
      tip: 'Small adjustments at the end make the drink feel cafe-made.',
    },
  ];
}

function normalizeRecipe(recipe, index) {
  const title = recipe.title || recipe.name || `Recipe ${index + 1}`;
  const imageUrl = typeof recipe.image === 'string' ? recipe.image : recipe.image?.url || '';
  const ingredients = Array.isArray(recipe.ingredients) && typeof recipe.ingredients[0] === 'object'
    ? recipe.ingredients
    : toIngredientObjects(recipe.ingredients || []);

  return {
    id: recipe.id || `recipe_${index + 1}`,
    title,
    slug: slugify(title),
    difficulty: recipe.difficulty || 'Easy',
    time: recipe.time || '10 min',
    prepMinutes: recipe.prepMinutes || parseMinutes(recipe.time),
    ratingSummary: {
      average: Number(recipe.rating || recipe.ratingSummary?.average || 4.5),
      count: Number(recipe.reviewCount || recipe.ratingSummary?.count || 0),
    },
    tags: recipe.tags || ['Coffee'],
    description: recipe.description || '',
    ingredients,
    equipment: recipe.equipment || [],
    steps: Array.isArray(recipe.steps) && recipe.steps.length > 0 ? recipe.steps : buildSteps({ ...recipe, ingredients: ingredients.map((entry) => entry.name) }),
    substitutions: recipe.substitutions || {},
    missingItems: recipe.missingItems || [],
    image: imageObject(imageUrl, recipe.description || title),
    status: 'published',
    sortOrder: index + 1,
  };
}

function buildFeedPosts(recipes, demoFeed) {
  const basePosts = demoFeed.map((post, index) => ({
    id: post.id,
    author: {
      uid: post.userId,
      username: post.username,
      displayName: post.username,
      avatar: null,
    },
    image: imageObject(post.image, post.caption),
    caption: post.caption,
    recipeTag: post.recipeTag || null,
    recipeId: post.recipeId || null,
    likeCount: post.likes || 0,
    commentCount: (post.comments || []).length,
    status: 'published',
    sortOrder: index + 1,
    createdAt: `2026-04-${String(18 - index).padStart(2, '0')}T15:00:00.000Z`,
    comments: (post.comments || []).map((comment, commentIndex) => ({
      id: `${post.id}_comment_${commentIndex + 1}`,
      author: {
        uid: comment.userId,
        username: comment.username,
        displayName: comment.username,
        avatar: null,
      },
      text: comment.text,
      createdAt: `2026-04-${String(18 - index).padStart(2, '0')}T15:${String(commentIndex + 10).padStart(2, '0')}:00.000Z`,
    })),
  }));

  const generated = recipes.slice(7, 16).map((recipe, index) => ({
    id: `fp${index + 4}`,
    author: {
      uid: EXTRA_STORY_USERS[index % EXTRA_STORY_USERS.length].id,
      username: EXTRA_STORY_USERS[index % EXTRA_STORY_USERS.length].username,
      displayName: EXTRA_STORY_USERS[index % EXTRA_STORY_USERS.length].displayName,
      avatar: null,
    },
    image: recipe.image,
    caption: `Dialed in ${recipe.title.toLowerCase()} today. ${recipe.description}`,
    recipeTag: `${recipe.title} Recipe`,
    recipeId: recipe.id,
    likeCount: 24 + index * 7,
    commentCount: 2,
    status: 'published',
    sortOrder: index + 4,
    createdAt: `2026-04-${String(14 - index).padStart(2, '0')}T14:00:00.000Z`,
    comments: [
      {
        id: `fp${index + 4}_comment_1`,
        author: { uid: 'u2', username: 'jamie_sips', displayName: 'Jamie', avatar: null },
        text: 'Saving this one for the weekend.',
        createdAt: `2026-04-${String(14 - index).padStart(2, '0')}T14:10:00.000Z`,
      },
      {
        id: `fp${index + 4}_comment_2`,
        author: { uid: 'u4', username: 'riley_tea', displayName: 'Riley', avatar: null },
        text: 'The texture looks perfect.',
        createdAt: `2026-04-${String(14 - index).padStart(2, '0')}T14:20:00.000Z`,
      },
    ],
  }));

  return [...basePosts, ...generated];
}

function buildReviews(recipes, demoReviews) {
  const reviewers = [
    { uid: 'u2', username: 'jamie_sips', displayName: 'Jamie' },
    { uid: 'u3', username: 'sam_coffee', displayName: 'Sam' },
    { uid: 'u4', username: 'riley_tea', displayName: 'Riley' },
    { uid: 'u6', username: 'taylor_matcha', displayName: 'Taylor' },
  ];

  return recipes.flatMap((recipe, index) => {
    const existing = (demoReviews[recipe.id] || []).map((review, reviewIndex) => ({
      id: `${recipe.id}_review_${reviewIndex + 1}`,
      recipeId: recipe.id,
      author: {
        uid: reviewers[reviewIndex % reviewers.length].uid,
        username: review.username,
        displayName: review.username,
        avatar: null,
      },
      rating: review.rating,
      text: review.text,
      helpfulCount: review.helpful || 0,
      createdAt: `2026-04-${String(12 - reviewIndex).padStart(2, '0')}T13:00:00.000Z`,
    }));

    if (existing.length > 0) return existing;

    return [0, 1].map((offset) => {
      const reviewer = reviewers[(index + offset) % reviewers.length];
      return {
        id: `${recipe.id}_review_${offset + 1}`,
        recipeId: recipe.id,
        author: { ...reviewer, avatar: null },
        rating: offset === 0 ? 5 : 4,
        text: offset === 0
          ? `The ${recipe.title.toLowerCase()} came out balanced and easy to repeat.`
          : 'Clear steps and a good baseline for small tweaks.',
        helpfulCount: 1 + ((index + offset) % 6),
        createdAt: `2026-04-${String(10 - offset).padStart(2, '0')}T12:${String(index).padStart(2, '0')}:00.000Z`,
      };
    });
  });
}

function uniqueNames(values) {
  return Array.from(new Set(values.map((value) => String(value || '').trim()).filter(Boolean))).sort();
}

function buildCatalogs(recipes, demo) {
  const ingredientNames = uniqueNames([
    ...(demo.ALL_INGREDIENTS || []),
    ...recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredient.name)),
  ]);
  const equipmentNames = uniqueNames([
    ...(demo.ALL_EQUIPMENT || []),
    ...recipes.flatMap((recipe) => recipe.equipment),
  ]);

  return {
    ingredients: ingredientNames.map((name, index) => ({
      id: slugify(name),
      name,
      canonicalName: name,
      aliases: [],
      category: inferIngredientCategory(name),
      icon: slugify(name),
      substitutes: demo.SUBSTITUTES?.[name] || [],
      sortOrder: index + 1,
    })),
    equipment: equipmentNames.map((name, index) => ({
      id: slugify(name),
      name,
      canonicalName: name,
      aliases: [],
      category: inferEquipmentCategory(name),
      icon: slugify(name),
      sortOrder: index + 1,
    })),
  };
}

function inferIngredientCategory(name) {
  const lower = name.toLowerCase();
  if (lower.includes('milk')) return 'milk';
  if (lower.includes('tea') || lower.includes('matcha') || lower.includes('hojicha')) return 'tea';
  if (lower.includes('coffee') || lower.includes('espresso')) return 'coffee';
  if (lower.includes('syrup') || lower.includes('sugar') || lower.includes('honey')) return 'sweetener';
  return 'pantry';
}

function inferEquipmentCategory(name) {
  const lower = name.toLowerCase();
  if (lower.includes('machine') || lower.includes('pot') || lower.includes('press')) return 'brewer';
  if (lower.includes('glass') || lower.includes('mug')) return 'serveware';
  if (lower.includes('kettle') || lower.includes('frother') || lower.includes('grinder')) return 'tool';
  return 'accessory';
}

function updateRecipeRatings(recipes, reviews) {
  const reviewsByRecipe = reviews.reduce((acc, review) => {
    acc[review.recipeId] ||= [];
    acc[review.recipeId].push(review);
    return acc;
  }, {});

  return recipes.map((recipe) => {
    const recipeReviews = reviewsByRecipe[recipe.id] || [];
    if (recipeReviews.length === 0) return recipe;
    const average = recipeReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / recipeReviews.length;
    return {
      ...recipe,
      ratingSummary: {
        average: Number(average.toFixed(1)),
        count: Math.max(recipe.ratingSummary.count, recipeReviews.length),
      },
    };
  });
}

export function buildProductionSeed(demo) {
  const baseRecipes = (demo.INITIAL_RECIPES || []).map((recipe, index) => normalizeRecipe(recipe, index));
  const extraRecipes = EXTRA_RECIPES.map((recipe, index) => normalizeRecipe(recipe, baseRecipes.length + index));
  const reviews = buildReviews([...baseRecipes, ...extraRecipes], demo.INITIAL_REVIEWS || {});
  const recipes = updateRecipeRatings([...baseRecipes, ...extraRecipes], reviews);
  const feedPosts = buildFeedPosts(recipes, demo.INITIAL_FEED || []);
  const catalogs = buildCatalogs(recipes, demo);
  const storyUsers = [...(demo.STORY_USERS || []), ...EXTRA_STORY_USERS].map((user, index) => ({
    ...user,
    avatar: null,
    sortOrder: index + 1,
  }));

  return {
    recipes,
    feedPosts,
    reviews,
    storyUsers,
    ingredients: catalogs.ingredients,
    equipment: catalogs.equipment,
    users: [
      {
        id: 'user_alex',
        profile: demo.CURRENT_USER,
        myCafe: demo.INITIAL_MY_CAFE,
        likedPostIds: (demo.INITIAL_FEED || []).filter((post) => post.liked).map((post) => post.id),
        savedRecipeIds: (demo.INITIAL_RECIPES || []).filter((recipe) => recipe.saved).map((recipe) => recipe.id),
        recipeSubstitutions: {},
        createdPostIds: [],
        createdReviewIds: [],
      },
    ],
  };
}
