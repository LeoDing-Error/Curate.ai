# Curate Figma Parity Checklist

Source of truth: `design/ai_chat.json` (screens A1-A10, B1-B8)

Status keys:
- `DONE`: screen exists and core interactions are wired
- `PARTIAL`: screen exists but one or more key interactions are static/placeholder
- `MISSING`: screen/flow does not exist yet

## Priority Order
1. Idea B core task flow gaps: B2, B7, B8
2. Recipe social parity gaps tied to recipe detail: A9, A10
3. Remaining create/post and comments flows: A2, A3, A5, A6, A7
4. Inventory management advanced flows: B4, B5

## Screen-by-Screen Matrix
| Screen | Prototype Name | Implemented Route/Entry | Status | Pass Criteria |
| --- | --- | --- | --- | --- |
| A1 | Home Feed | `/` | DONE | Stories row, feed cards, nav, profile shortcut |
| A2 | Single Post View | `/posts/:postId` | DONE | Post detail with actions, comments link, recipe tag |
| A3 | Comments Section | `/posts/:postId/comments` | DONE | Comment list + composer + post action |
| A4 | Create Type Selection | `/create` | DONE | 4 tiles exist and all options open real flows |
| A5 | Create Post Upload | `/create/post/upload` | DONE | Image picker/preview + next action |
| A6 | Create Post Add Details | `/create/post/details` | DONE | Caption, recipe link, toggles, preview snippet |
| A7 | Post Preview | `/create/post/preview` | DONE | Final preview with post and edit actions |
| A8 | User Profile | `/profile` | DONE | Tabbed profile exists; settings and edit profile actions open sheets and persist saved changes |
| A9 | Recipe Page with Reviews | `/recipes/:recipeId` | DONE | Review list preview + add review + see all wired, including attached review photos |
| A10 | Add Review | `/recipes/:recipeId/reviews/new` | DONE | Rating selector + textarea + camera/gallery attach, preview, remove/replace, and post action |
| B1 | Recipe Home/Browse | `/recipes` | DONE | Browse exists; filter button must open dedicated filter screen |
| B2 | Filter/Search Screen | `/recipes/filter` | DONE | Filter screen with sections, reset, apply, results count |
| B3 | My Cafe | `/my-cafe` | DONE | Grid exists; add flow supports list/search parity |
| B4 | Add Equipment/Ingredient | `/my-cafe/add/:mode` | DONE | Searchable list + selected state + done flow |
| B5 | Add Custom Item | `/my-cafe/add/custom` | DONE | Custom item form (name/type/upload/tags) |
| B6 | Recipe Detail | `/recipes/:recipeId` | DONE | Hero/meta/ingredients/equipment/steps with substitute/settings sheet parity |
| B7 | Ingredient Substitution Sheet | Recipe detail bottom sheet | DONE | Ranked alternatives + select + use selected |
| B8 | Recipe Settings Sheet | Recipe detail bottom sheet | DONE | Units/servings/taste profile with apply/reset |

## Current Sprint Scope
- A8 profile settings/edit interactions completed
- Update checklist statuses after each merge-ready pass
