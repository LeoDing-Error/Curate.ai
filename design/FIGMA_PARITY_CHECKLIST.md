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
| A2 | Single Post View | Not wired | MISSING | Post detail with actions, comments link, recipe tag |
| A3 | Comments Section | Not wired | MISSING | Comment list + composer + post action |
| A4 | Create Type Selection | `/create` | PARTIAL | 4 tiles exist; non-recipe options must open real flows |
| A5 | Create Post Upload | Not wired | MISSING | Image picker/preview + next action |
| A6 | Create Post Add Details | Not wired | MISSING | Caption, recipe link, toggles, preview snippet |
| A7 | Post Preview | Not wired | MISSING | Final preview with post and edit actions |
| A8 | User Profile | `/profile` | PARTIAL | Tabbed profile exists; settings/edit actions must be functional |
| A9 | Recipe Page with Reviews | `/recipes/:recipeId` | DONE | Review list preview + add review + see all wired |
| A10 | Add Review | `/recipes/:recipeId/reviews/new` | PARTIAL | Rating selector + textarea + post action |
| B1 | Recipe Home/Browse | `/recipes` | DONE | Browse exists; filter button must open dedicated filter screen |
| B2 | Filter/Search Screen | `/recipes/filter` | DONE | Filter screen with sections, reset, apply, results count |
| B3 | My Cafe | `/my-cafe` | PARTIAL | Grid exists; add flow should support list/search parity |
| B4 | Add Equipment/Ingredient | Bottom sheet in `/my-cafe` | PARTIAL | Searchable list + selected state + done flow |
| B5 | Add Custom Item | Not wired | MISSING | Custom item form (name/type/upload/tags) |
| B6 | Recipe Detail | `/recipes/:recipeId` | DONE | Hero/meta/ingredients/equipment/steps with substitute/settings sheet parity |
| B7 | Ingredient Substitution Sheet | Recipe detail bottom sheet | DONE | Ranked alternatives + select + use selected |
| B8 | Recipe Settings Sheet | Recipe detail bottom sheet | DONE | Units/servings/taste profile with apply/reset |

## Current Sprint Scope
- Implement B2, B7, B8 first
- Wire A9/A10 review interactions on recipe detail
- Update checklist statuses after each merge-ready pass
