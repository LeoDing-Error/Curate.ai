# Curate.ai — React App

A coffee recipe & social app prototype built to match the Figma design exactly.

## Project Structure

```
src/
├── data/
│   └── demoData.js          # All mock data (recipes, feed, my cafe, reviews, substitutes)
├── context/
│   └── AppContext.js         # Global state management (all 4 task flows)
├── styles/
│   ├── global.css            # Figma design tokens + phone frame
│   └── components.css        # Shared component styles
├── components/
│   └── BottomNav.jsx/.css    # Bottom navigation bar
├── pages/
│   ├── AuthScreens.jsx/.css  # Login + Signup
│   ├── HomeScreen.jsx/.css   # Feed with stories, likes, comments
│   ├── RecipesScreen.jsx/.css# Browse + Saved list
│   ├── MyCafeScreen.jsx/.css # Add/remove ingredients & equipment (Task 3)
│   └── ProfileScreen.jsx/.css# Grid, Reviews, Saved tabs
├── modals/
│   ├── CreateMenuModal.jsx/.css   # + menu sheet
│   ├── CreatePostModal.jsx/.css   # 3-step post creation (Task 1)
│   ├── RecipeDetailModal.jsx/.css # Recipe view + settings + missing items (Task 4)
│   ├── SubstituteModal.jsx/.css   # Ingredient substitution (Task 4)
│   ├── StartMakingModal.jsx/.css  # Step-by-step + review (Task 2)
│   └── ReviewsModal.jsx/.css      # Reviews list + submit
└── App.jsx                   # Root — wires everything together
```

## Quick Start

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## The 4 Task Flows

### Task 1 — Create a Post (Complex)
1. Tap **+** (Create) in the bottom nav → select **Post**
2. Choose a photo from the gallery (or upload your own)
3. Tap **Next** → write a caption, optionally link a recipe
4. Tap **Done** → preview → **Post** → appears live in Home Feed

### Task 2 — Follow a Recipe + Leave a Review (Complex)
1. **Recipes** tab → tap any recipe card
2. Tap **Start Making**
3. Step through all steps using **Next Step →**
4. After the final step, tap **✓ Finish**
5. Rate & review → posts to Profile → Reviews tab

### Task 3 — Add & Remove from My Cafe (Medium)
1. **My Cafe** tab
2. Tap **+** button → search for ingredient or equipment
3. Select from suggestions or type a custom item → **Add**
4. Tap **✕** next to any item to remove it

### Task 4 — Substitute an Ingredient (Medium)
1. **Recipes** tab → tap **Iced Oat Latte** (has missing items)
2. See the missing item notification
3. Tap the **↺** button next to "Oat Milk"
4. Choose a substitute → **Use Selected** → ingredient updates live

## Design Tokens (matching Figma)

All colours, radii, fonts, and spacing defined in `src/styles/global.css`:

- **Font**: Playfair Display (headings) + DM Sans (body)
- **Primary colour**: `#5C3A1E` (brown)
- **Accent**: `#C17A3A`
- **Background**: `#FAF7F2` (cream)
- **Card**: `#F5EFE8`
- **Border**: `#E0D5C8`
