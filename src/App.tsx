import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SVGProps,
  type SetStateAction,
} from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  type EquipmentItem,
  type IngredientItem,
  type Recipe,
  loadSavedRecipes,
  loadUserCafe,
  saveSavedRecipes,
  saveUserCafe,
  signInGuest,
  subscribeRecipes,
} from './services/curateData'
import { browseImages, homeFeedImages, myCafeImages } from './figmaAssets'

type ProfileTab = 'grid' | 'star' | 'bookmark'
type CategoryFilter = 'All' | 'Coffee' | 'Tea' | 'Iced' | 'Hot' | 'Quick'
type InventoryEditor = 'equipment' | 'ingredient' | null

type IngredientLine = {
  amount: string
  name: string
}

type RecipePreset = {
  image: string
  ingredients: IngredientLine[]
  rating: string
  tip: string
}

type CurateContextValue = {
  addEquipment: () => void
  addIngredient: () => void
  equipment: EquipmentItem[]
  ingredients: IngredientItem[]
  newEquipment: string
  newIngredient: string
  persistCafe: () => Promise<void>
  recipes: Recipe[]
  recipesLoading: boolean
  saveMessage: string
  savedRecipeIds: Set<string>
  setEquipment: Dispatch<SetStateAction<EquipmentItem[]>>
  setIngredients: Dispatch<SetStateAction<IngredientItem[]>>
  setNewEquipment: Dispatch<SetStateAction<string>>
  setNewIngredient: Dispatch<SetStateAction<string>>
  toggleSavedRecipe: (recipeId: string) => void
  userId: string
}

const STORIES = ['Alex', 'Jamie', 'Sam', 'Riley', 'Morgan', 'Casey', 'Drew'] as const
const CATEGORY_FILTERS: CategoryFilter[] = ['All', 'Coffee', 'Tea', 'Iced', 'Hot', 'Quick']

const FEED_POSTS = [
  {
    caption: 'Perfect morning pour over with Ethiopian beans and a caramel finish.',
    id: 'feed-a',
    image: homeFeedImages.postA,
    likes: 42,
    user: 'alex_brews',
  },
  {
    caption: 'Tried the new oat milk matcha recipe. Game changer for slow mornings.',
    id: 'feed-b',
    image: homeFeedImages.postB,
    likes: 89,
    user: 'jamie_sips',
  },
] as const

const PROFILE_GALLERY = [
  browseImages[0],
  browseImages[1],
  browseImages[2],
  browseImages[3],
  browseImages[4],
  browseImages[5],
  homeFeedImages.postA,
  homeFeedImages.postB,
  browseImages[0],
] as const

const RECIPE_PRESETS: Record<string, RecipePreset> = {
  caffeamericano: {
    image: browseImages[1],
    ingredients: [
      { amount: '2 shots', name: 'Espresso' },
      { amount: '6 oz', name: 'Hot water' },
    ],
    rating: '4.2',
    tip: 'Pour the water after the espresso so the crema stays visible.',
  },
  chaiconcentrate: {
    image: browseImages[2],
    ingredients: [
      { amount: '2 cups', name: 'Black tea' },
      { amount: '1 tbsp', name: 'Chai spices' },
      { amount: '2 tbsp', name: 'Honey' },
    ],
    rating: '4.8',
    tip: 'Steep the spices first, then add tea to keep the concentrate smooth.',
  },
  coldbrew: {
    image: browseImages[4],
    ingredients: [
      { amount: '1 cup', name: 'Coarse coffee' },
      { amount: '4 cups', name: 'Cold water' },
    ],
    rating: '4.7',
    tip: 'A paper filter after steeping gives you the cleanest cold brew finish.',
  },
  espressotonic: {
    image: browseImages[3],
    ingredients: [
      { amount: '2 shots', name: 'Espresso' },
      { amount: '4 oz', name: 'Tonic water' },
      { amount: '1 cup', name: 'Ice' },
    ],
    rating: '4.3',
    tip: 'Pour the espresso gently over the tonic to preserve the layered look.',
  },
  icedoatlatte: {
    image: browseImages[0],
    ingredients: [
      { amount: '2 shots', name: 'Espresso' },
      { amount: '1 cup', name: 'Oat milk' },
      { amount: '1 cup', name: 'Ice' },
      { amount: '1 tbsp', name: 'Vanilla syrup' },
    ],
    rating: '4.5',
    tip: 'Shake the oat milk well before pouring so the texture stays silky.',
  },
  vietnamesecoffee: {
    image: browseImages[5],
    ingredients: [
      { amount: '2 tbsp', name: 'Ground coffee' },
      { amount: '2 tbsp', name: 'Condensed milk' },
      { amount: '4 oz', name: 'Hot water' },
    ],
    rating: '4.6',
    tip: 'Let the condensed milk settle, then stir only right before serving.',
  },
}

const CurateContext = createContext<CurateContextValue | null>(null)

function normalizeRecipeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase()
}

function difficultyLabel(difficulty: Recipe['difficulty']): string {
  if (difficulty === 'Beginner') return 'Easy'
  if (difficulty === 'Intermediate') return 'Medium'
  return 'Advanced'
}

function formatMinutes(minutes: number): string {
  if (minutes >= 60) {
    const hours = minutes / 60
    return Number.isInteger(hours) ? `${hours} hr` : `${hours.toFixed(1)} hr`
  }
  return `${minutes} min`
}

function formatHandle(userId: string): string {
  if (userId === 'guest-user') return 'alex_brews'
  const short = userId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8)
  return short ? `${short}_brews` : 'curate_user'
}

function recipeRating(id: string): string {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return (4 + (hash % 8) / 10).toFixed(1)
}

function matchesCategory(recipe: Recipe, category: CategoryFilter): boolean {
  if (category === 'All') return true
  if (category === 'Coffee') return recipe.type === 'Coffee'
  if (category === 'Tea') return recipe.type === 'Tea'
  if (category === 'Iced') return /cold|iced|ice|tonic/i.test(`${recipe.name} ${recipe.description}`)
  if (category === 'Hot') return !/cold|iced|ice|tonic/i.test(`${recipe.name} ${recipe.description}`)
  if (category === 'Quick') return recipe.minutes <= 15
  return true
}

function recipePreset(recipe: Recipe, index: number): RecipePreset {
  const preset = RECIPE_PRESETS[normalizeRecipeKey(recipe.name)]
  if (preset) return preset

  return {
    image: browseImages[index % browseImages.length],
    ingredients: [
      {
        amount: recipe.type === 'Coffee' ? '2 tbsp' : '1 tbsp',
        name: recipe.type === 'Coffee' ? 'Ground coffee' : 'Tea base',
      },
      { amount: '6 oz', name: 'Water' },
      { amount: 'To taste', name: 'Sweetener' },
    ],
    rating: recipeRating(recipe.id),
    tip: 'Taste after each step so the final cup matches your preferred balance.',
  }
}

function useCurate() {
  const value = useContext(CurateContext)
  if (!value) throw new Error('useCurate must be used within CurateContext.Provider')
  return value
}

function PhoneShell({ children, withNav = false }: { children: ReactNode; withNav?: boolean }) {
  return (
    <div className="app-shell">
      <div className="phone-frame">
        <StatusBar />
        <div className="phone-body">{children}</div>
        {withNav ? <BottomNav /> : null}
      </div>
    </div>
  )
}

function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span className="status-time">9:41</span>
      <span className="status-island" />
      <span className="status-meters">
        <span />
        <span />
        <span />
      </span>
    </div>
  )
}

function TabsShell() {
  return (
    <PhoneShell withNav>
      <Outlet />
    </PhoneShell>
  )
}

function FullscreenShell() {
  return (
    <PhoneShell>
      <Outlet />
    </PhoneShell>
  )
}

function BottomNav() {
  const location = useLocation()
  const from = `${location.pathname}${location.search}`

  return (
    <nav className="bottom-nav" aria-label="Primary">
      <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
        <HomeIcon className="nav-icon" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/recipes" className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
        <RecipeIcon className="nav-icon" />
        <span>Recipes</span>
      </NavLink>
      <Link to="/create" state={{ from }} className="nav-item nav-item--create">
        <PlusIcon className="nav-icon nav-icon--create" />
        <span>Create</span>
      </Link>
      <NavLink to="/my-cafe" className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
        <CafeIcon className="nav-icon" />
        <span>My Cafe</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
        <ProfileIcon className="nav-icon" />
        <span>Profile</span>
      </NavLink>
    </nav>
  )
}

function HomePage() {
  return (
    <section className="screen-scroll">
      <header className="page-header page-header--brand">
        <h1 className="brand-title">Curate</h1>
        <Link to="/profile" className="avatar-shortcut" aria-label="Open profile">
          AB
        </Link>
      </header>

      <div className="stories-row">
        {STORIES.map((name) => (
          <div key={name} className="story-card">
            <div className="story-avatar">{name[0]}</div>
            <span>{name}</span>
          </div>
        ))}
      </div>

      <div className="feed-list">
        {FEED_POSTS.map((post) => (
          <article key={post.id} className="feed-card">
            <header className="feed-card__header">
              <div className="mini-avatar">{post.user[0].toUpperCase()}</div>
              <span>{post.user}</span>
            </header>
            <img className="feed-card__image" src={post.image} alt={post.user} />
            <div className="feed-card__actions">
              <HeartIcon className="action-icon" />
              <CommentIcon className="action-icon" />
              <ShareIcon className="action-icon" />
            </div>
            <p className="feed-card__likes">{post.likes} likes</p>
            <p className="feed-card__caption">
              <strong>{post.user}</strong> {post.caption}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

function RecipesPage() {
  const navigate = useNavigate()
  const { equipment, recipes, recipesLoading, savedRecipeIds, toggleSavedRecipe } = useCurate()
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [note, setNote] = useState('')

  const filteredRecipes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return recipes.filter((recipe) => {
      if (!matchesCategory(recipe, category)) return false
      if (!query) return true
      return (
        recipe.name.toLowerCase().includes(query) ||
        recipe.description.toLowerCase().includes(query) ||
        recipe.type.toLowerCase().includes(query)
      )
    })
  }, [category, recipes, searchQuery])

  return (
    <section className="screen-scroll">
      <header className="page-header">
        <div>
          <h1 className="page-title">Curated Recipes</h1>
        </div>
        <div className="page-actions">
          <Link className="icon-button" to="/profile?tab=bookmark" aria-label="Saved recipes">
            <BookmarkIcon />
          </Link>
          <button
            type="button"
            className="icon-button"
            aria-label="Open settings"
            onClick={() => setNote('Filtering and recipe settings will land in the next pass.')}
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      {note ? <p className="status-note">{note}</p> : null}

      <div className="search-row">
        <label className="search-field">
          <SearchIcon className="search-field__icon" />
          <input
            aria-label="Search recipes"
            placeholder="Search recipes..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="icon-button icon-button--soft"
          aria-label="Focus filters"
          onClick={() => setNote('Use the category chips to narrow the recipe grid.')}
        >
          <FilterIcon />
        </button>
      </div>

      <div className="chip-row" role="tablist" aria-label="Recipe filters">
        {CATEGORY_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip${category === item ? ' is-active' : ''}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {recipesLoading ? <p className="loading-state">Loading recipes…</p> : null}

      <div className="recipes-grid">
        {filteredRecipes.map((recipe, index) => {
          const preset = recipePreset(recipe, index)
          const saved = savedRecipeIds.has(recipe.id)
          const hasEquipment = recipe.requiredEquipment.every((item) =>
            equipment.some((owned) => owned.name.toLowerCase() === item.toLowerCase()),
          )

          return (
            <article
              key={recipe.id}
              className="recipe-card"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/recipes/${recipe.id}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  navigate(`/recipes/${recipe.id}`)
                }
              }}
            >
              <div className="recipe-card__media">
                <img src={preset.image} alt={recipe.name} />
              </div>
              <div className="recipe-card__body">
                <h2>{recipe.name}</h2>
                <button
                  type="button"
                  className={`bookmark-toggle${saved ? ' is-saved' : ''}`}
                  aria-label={saved ? 'Remove bookmark' : 'Save recipe'}
                  onClick={(event) => {
                    event.stopPropagation()
                    toggleSavedRecipe(recipe.id)
                  }}
                >
                  <BookmarkIcon />
                </button>
                {!hasEquipment ? (
                  <span className="card-warning" title="Missing equipment">
                    <AlertIcon />
                  </span>
                ) : null}
                <div className="recipe-card__meta">
                  <span>
                    {difficultyLabel(recipe.difficulty)} · {formatMinutes(recipe.minutes)}
                  </span>
                  <span className="rating-pill">
                    <StarIcon />
                    {preset.rating}
                  </span>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {!recipesLoading && filteredRecipes.length === 0 ? (
        <p className="empty-state">No recipes match this search yet.</p>
      ) : null}
    </section>
  )
}

function RecipeDetailPage() {
  const navigate = useNavigate()
  const { recipeId } = useParams()
  const { recipes, recipesLoading, savedRecipeIds, toggleSavedRecipe } = useCurate()
  const [note, setNote] = useState('')

  const recipeIndex = useMemo(() => recipes.findIndex((item) => item.id === recipeId), [recipeId, recipes])
  const recipe = recipeIndex >= 0 ? recipes[recipeIndex] : null

  if (!recipe && recipesLoading) {
    return <ScreenMessage message="Loading recipe…" />
  }

  if (!recipe) {
    return <Navigate to="/recipes" replace />
  }

  const preset = recipePreset(recipe, recipeIndex)
  const saved = savedRecipeIds.has(recipe.id)

  return (
    <section className="screen-scroll">
      <div className="hero-card">
        <img className="hero-card__image" src={preset.image} alt={recipe.name} />
        <div className="hero-card__actions">
          <button type="button" className="hero-button" aria-label="Go back" onClick={() => navigate('/recipes')}>
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            className={`hero-button${saved ? ' is-saved' : ''}`}
            aria-label={saved ? 'Remove bookmark' : 'Save recipe'}
            onClick={() => toggleSavedRecipe(recipe.id)}
          >
            <BookmarkIcon />
          </button>
        </div>
      </div>

      <div className="detail-content">
        <header className="detail-header">
          <div>
            <h1 className="page-title">{recipe.name}</h1>
            <div className="detail-subline">
              <span>{difficultyLabel(recipe.difficulty)}</span>
              <span>{formatMinutes(recipe.minutes)}</span>
              <span className="rating-pill">
                <StarIcon />
                {preset.rating}
              </span>
            </div>
          </div>
          <button type="button" className="inline-link" onClick={() => setNote('Reviews are not wired yet.')}>
            View Reviews
          </button>
        </header>

        {note ? <p className="status-note">{note}</p> : null}

        <section className="detail-section">
          <h2>Ingredients</h2>
          <div className="detail-list">
            {preset.ingredients.map((ingredient) => (
              <div key={`${recipe.id}-${ingredient.name}`} className="detail-list__row">
                <span>{ingredient.name}</span>
                <span>{ingredient.amount}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="detail-section">
          <h2>Equipment</h2>
          <div className="equipment-wrap">
            {recipe.requiredEquipment.map((item) => (
              <span key={item} className="equipment-tag">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="detail-section">
          <h2>Steps</h2>
          <ol className="step-list">
            {recipe.steps.map((step, index) => (
              <li key={step}>
                <span className="step-index">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="tip-card">
          <div className="tip-card__icon">
            <InfoIcon />
          </div>
          <div>
            <strong>Pro Tip</strong>
            <p>{preset.tip}</p>
          </div>
        </section>
      </div>

      <div className="detail-footer">
        <button type="button" className="detail-footer__secondary" onClick={() => navigate('/recipes')}>
          Back
        </button>
        <button type="button" className="detail-footer__primary" onClick={() => navigate(`/recipes/${recipe.id}/make/1`)}>
          Start Making
        </button>
      </div>
    </section>
  )
}

function StartMakingPage() {
  const navigate = useNavigate()
  const { recipeId, stepIndex } = useParams()
  const { recipes, recipesLoading } = useCurate()

  const recipeIndex = useMemo(() => recipes.findIndex((item) => item.id === recipeId), [recipeId, recipes])
  const recipe = recipeIndex >= 0 ? recipes[recipeIndex] : null

  if (!recipe && recipesLoading) {
    return <ScreenMessage message="Preparing step guide…" />
  }

  if (!recipe) {
    return <Navigate to="/recipes" replace />
  }

  const preset = recipePreset(recipe, recipeIndex)
  const totalSteps = Math.max(recipe.steps.length, 1)
  const currentStep = Math.min(Math.max(Number(stepIndex ?? '1') || 1, 1), totalSteps)
  const currentInstruction = recipe.steps[currentStep - 1] ?? recipe.steps[0]
  const nextStep = currentStep + 1

  return (
    <section className="screen-scroll">
      <header className="step-header">
        <button
          type="button"
          className="icon-button icon-button--soft"
          aria-label="Go back"
          onClick={() => {
            if (currentStep === 1) navigate(`/recipes/${recipe.id}`)
            else navigate(`/recipes/${recipe.id}/make/${currentStep - 1}`)
          }}
        >
          <ArrowLeftIcon />
        </button>
        <h1>Step {currentStep} of {totalSteps}</h1>
      </header>

      <div className="step-progress">
        {Array.from({ length: totalSteps }, (_, index) => (
          <span key={index} className={index < currentStep ? 'is-complete' : ''} />
        ))}
      </div>

      <section className="step-card step-card--headline">
        <h2>{currentInstruction}</h2>
      </section>

      <section className="step-card step-card--ingredients">
        <div className="step-card__block">
          <span className="eyebrow">Ingredients needed</span>
          {preset.ingredients.slice(0, 3).map((ingredient) => (
            <div key={`${recipe.id}-${ingredient.name}`} className="detail-list__row">
              <span>{ingredient.name}</span>
              <span>{ingredient.amount}</span>
            </div>
          ))}
        </div>
        <div className="step-card__block">
          <span className="eyebrow">Equipment</span>
          <div className="equipment-wrap">
            {recipe.requiredEquipment.slice(0, 3).map((item) => (
              <span key={item} className="equipment-tag equipment-tag--light">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="tip-card tip-card--light">
        <div className="tip-card__icon">
          <InfoIcon />
        </div>
        <div>
          <strong>Pro Tip</strong>
          <p>{preset.tip}</p>
        </div>
      </section>

      <div className="detail-footer detail-footer--step">
        <button type="button" className="detail-footer__secondary detail-footer__secondary--square" onClick={() => navigate(`/recipes/${recipe.id}`)}>
          <BookmarkIcon />
        </button>
        <button
          type="button"
          className="detail-footer__primary"
          onClick={() => {
            if (nextStep <= totalSteps) navigate(`/recipes/${recipe.id}/make/${nextStep}`)
            else navigate(`/recipes/${recipe.id}`)
          }}
        >
          {nextStep <= totalSteps ? 'Next Step' : 'Finish'}
        </button>
      </div>
    </section>
  )
}

function CreatePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [note, setNote] = useState('')

  const close = useCallback(() => {
    const from = (location.state as { from?: string } | null)?.from
    navigate(from && from !== '/create' ? from : '/', { replace: true })
  }, [location.state, navigate])

  return (
    <section className="create-overlay">
      <div className="create-backdrop" onClick={close} />
      <div className="create-sheet" role="dialog" aria-modal="true" aria-labelledby="create-title">
        <div className="sheet-handle" />
        <header className="page-header">
          <h1 id="create-title" className="page-title">
            Create
          </h1>
          <button type="button" className="icon-button" aria-label="Close" onClick={close}>
            <CloseIcon />
          </button>
        </header>
        {note ? <p className="status-note">{note}</p> : null}
        <div className="create-grid">
          <button type="button" className="create-tile" onClick={() => navigate('/recipes')}>
            <RecipeIcon className="create-tile__icon" />
            <span>Recipe</span>
          </button>
          <button type="button" className="create-tile" onClick={() => setNote('Post creation is still a placeholder screen.')}>
            <PostIcon className="create-tile__icon" />
            <span>Post</span>
          </button>
          <button type="button" className="create-tile" onClick={() => setNote('Story creation is still a placeholder screen.')}>
            <SparkIcon className="create-tile__icon" />
            <span>Story</span>
          </button>
          <button type="button" className="create-tile" onClick={() => setNote('Review creation is still a placeholder screen.')}>
            <StarIcon className="create-tile__icon" />
            <span>Review</span>
          </button>
        </div>
      </div>
    </section>
  )
}

function MyCafePage() {
  const {
    addEquipment,
    addIngredient,
    equipment,
    ingredients,
    newEquipment,
    newIngredient,
    persistCafe,
    recipes,
    saveMessage,
    setNewEquipment,
    setNewIngredient,
  } = useCurate()
  const [editor, setEditor] = useState<InventoryEditor>(null)

  const canMakeNow = useMemo(
    () =>
      recipes.filter((recipe) =>
        recipe.requiredEquipment.every((item) =>
          equipment.some((owned) => owned.name.toLowerCase() === item.toLowerCase()),
        ),
      ),
    [equipment, recipes],
  )

  const equipmentImages = [myCafeImages.kettle, myCafeImages.frenchPress, myCafeImages.keurig]
  const ingredientImages = [myCafeImages.oatMilk, myCafeImages.sugar, myCafeImages.honey, myCafeImages.cinnamon]

  const submitEditor = () => {
    if (editor === 'equipment') {
      if (!newEquipment.trim()) return
      addEquipment()
      setEditor(null)
      return
    }
    if (!newIngredient.trim()) return
    addIngredient()
    setEditor(null)
  }

  return (
    <section className="screen-scroll">
      <header className="page-header">
        <div className="title-with-icon">
          <h1 className="page-title">My Cafe</h1>
          <span className="icon-badge">
            <InfoIcon />
          </span>
        </div>
        <button type="button" className="icon-button" aria-label="Edit my cafe" onClick={() => setEditor('equipment')}>
          <EditIcon />
        </button>
      </header>

      <div className="inventory-section">
        <h2>My Equipment</h2>
        <div className="inventory-grid">
          {equipment.map((item, index) => (
            <article key={item.id} className="inventory-card">
              <div className="inventory-card__media">
                {equipmentImages[index % equipmentImages.length] ? (
                  <img src={equipmentImages[index % equipmentImages.length]} alt="" />
                ) : (
                  <CafeIcon />
                )}
              </div>
              <span>{item.name}</span>
            </article>
          ))}
          <button type="button" className="inventory-card inventory-card--add" onClick={() => setEditor('equipment')}>
            <PlusIcon />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="inventory-section">
        <h2>My Ingredients</h2>
        <div className="inventory-grid">
          {ingredients.map((item, index) => (
            <article key={item.id} className="inventory-card">
              <div className="inventory-card__media">
                {ingredientImages[index % ingredientImages.length] ? (
                  <img src={ingredientImages[index % ingredientImages.length]} alt="" />
                ) : (
                  <BeanIcon />
                )}
              </div>
              <span>{item.name}</span>
            </article>
          ))}
          <button type="button" className="inventory-card inventory-card--add" onClick={() => setEditor('ingredient')}>
            <PlusIcon />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="save-row">
        <button type="button" className="primary-button" onClick={() => void persistCafe()}>
          Save My Cafe
        </button>
        {saveMessage ? <p className="status-note">{saveMessage}</p> : null}
      </div>

      <section className="detail-section">
        <h2>What can I make now?</h2>
        {canMakeNow.length === 0 ? (
          <p className="empty-state">Add more equipment to unlock personalized recommendations.</p>
        ) : (
          <div className="recommendation-list">
            {canMakeNow.map((recipe, index) => (
              <Link key={recipe.id} to={`/recipes/${recipe.id}`} className="recommendation-card">
                <img src={recipePreset(recipe, index).image} alt={recipe.name} />
                <div>
                  <strong>{recipe.name}</strong>
                  <span>
                    {difficultyLabel(recipe.difficulty)} · {formatMinutes(recipe.minutes)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {editor ? (
        <div className="sheet-layer" role="dialog" aria-modal="true">
          <button type="button" className="sheet-backdrop" aria-label="Close editor" onClick={() => setEditor(null)} />
          <div className="bottom-sheet">
            <div className="sheet-handle" />
            <h2>{editor === 'equipment' ? 'Add equipment' : 'Add ingredient'}</h2>
            <label className="sheet-field">
              <span>{editor === 'equipment' ? 'Equipment name' : 'Ingredient name'}</span>
              <input
                autoFocus
                placeholder={editor === 'equipment' ? 'AeroPress' : 'Oat milk'}
                value={editor === 'equipment' ? newEquipment : newIngredient}
                onChange={(event) => {
                  if (editor === 'equipment') setNewEquipment(event.target.value)
                  else setNewIngredient(event.target.value)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') submitEditor()
                }}
              />
            </label>
            <div className="sheet-actions">
              <button type="button" className="detail-footer__secondary" onClick={() => setEditor(null)}>
                Cancel
              </button>
              <button type="button" className="detail-footer__primary" onClick={submitEditor}>
                Save
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function ProfilePage() {
  const { recipes, savedRecipeIds, userId } = useCurate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [note, setNote] = useState('')

  const rawTab = searchParams.get('tab')
  const activeTab: ProfileTab =
    rawTab === 'bookmark' || rawTab === 'star' || rawTab === 'grid' ? rawTab : 'grid'

  const bookmarkedRecipes = useMemo(() => recipes.filter((recipe) => savedRecipeIds.has(recipe.id)), [recipes, savedRecipeIds])

  const setTab = (tab: ProfileTab) => {
    if (tab === 'grid') setSearchParams({}, { replace: true })
    else setSearchParams({ tab }, { replace: true })
  }

  return (
    <section className="screen-scroll">
      <header className="page-header page-header--compact">
        <h1 className="profile-handle">{formatHandle(userId)}</h1>
        <button type="button" className="icon-button" aria-label="Profile settings" onClick={() => setNote('Profile settings are still static.')}>
          <SettingsIcon />
        </button>
      </header>

      {note ? <p className="status-note">{note}</p> : null}

      <section className="profile-top">
        <div className="profile-top__row">
          <div className="profile-avatar">AB</div>
          <div className="profile-stats">
            <div>
              <strong>24</strong>
              <span>Posts</span>
            </div>
            <div>
              <strong>1248</strong>
              <span>Followers</span>
            </div>
            <div>
              <strong>342</strong>
              <span>Following</span>
            </div>
          </div>
        </div>
        <button type="button" className="outline-button" onClick={() => setNote('Profile editing is not wired yet.')}>
          Edit Profile
        </button>
        <p className="profile-bio">Coffee enthusiast &amp; home barista. Sharing my daily brews and recipes.</p>
      </section>

      <div className="profile-tabs" role="tablist" aria-label="Profile tabs">
        <button type="button" className={activeTab === 'grid' ? 'is-active' : ''} onClick={() => setTab('grid')} aria-label="Posts">
          <GridIcon />
        </button>
        <button type="button" className={activeTab === 'star' ? 'is-active' : ''} onClick={() => setTab('star')} aria-label="Favorites">
          <StarIcon />
        </button>
        <button type="button" className={activeTab === 'bookmark' ? 'is-active' : ''} onClick={() => setTab('bookmark')} aria-label="Saved recipes">
          <BookmarkIcon />
        </button>
      </div>

      {activeTab === 'grid' ? (
        <div className="profile-grid">
          {PROFILE_GALLERY.map((image, index) => (
            <img key={`${image}-${index}`} src={image} alt="" />
          ))}
        </div>
      ) : null}

      {activeTab === 'star' ? (
        <div className="empty-state empty-state--panel">Favorites will appear here after review and rating flows are added.</div>
      ) : null}

      {activeTab === 'bookmark' ? (
        bookmarkedRecipes.length === 0 ? (
          <div className="empty-state empty-state--panel">Saved recipes will appear here.</div>
        ) : (
          <div className="recommendation-list">
            {bookmarkedRecipes.map((recipe, index) => (
              <Link key={recipe.id} to={`/recipes/${recipe.id}`} className="recommendation-card">
                <img src={recipePreset(recipe, index).image} alt={recipe.name} />
                <div>
                  <strong>{recipe.name}</strong>
                  <span>
                    {difficultyLabel(recipe.difficulty)} · {formatMinutes(recipe.minutes)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : null}
    </section>
  )
}

function ScreenMessage({ message }: { message: string }) {
  return <section className="screen-message">{message}</section>
}

export default function App() {
  const [userId, setUserId] = useState('guest-user')
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [recipesLoading, setRecipesLoading] = useState(true)
  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<string>>(() => new Set())
  const [equipment, setEquipment] = useState<EquipmentItem[]>([])
  const [ingredients, setIngredients] = useState<IngredientItem[]>([])
  const [newEquipment, setNewEquipment] = useState('')
  const [newIngredient, setNewIngredient] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  useEffect(() => {
    const unsubscribe = subscribeRecipes(
      (list) => {
        setRecipes(list)
        setRecipesLoading(false)
      },
      () => setRecipesLoading(false),
    )

    return () => {
      unsubscribe?.()
    }
  }, [])

  useEffect(() => {
    const load = async () => {
      const uid = await signInGuest()
      const [cafeState, savedIds] = await Promise.all([loadUserCafe(uid), loadSavedRecipes(uid)])
      setUserId(uid)
      setEquipment(cafeState.equipment)
      setIngredients(cafeState.ingredients)
      setSavedRecipeIds(new Set(savedIds))
    }

    void load()
  }, [])

  const toggleSavedRecipe = useCallback(
    (recipeId: string) => {
      setSavedRecipeIds((current) => {
        const next = new Set(current)
        if (next.has(recipeId)) next.delete(recipeId)
        else next.add(recipeId)
        void saveSavedRecipes(userId, [...next])
        return next
      })
    },
    [userId],
  )

  const addEquipment = useCallback(() => {
    const value = newEquipment.trim()
    if (!value) return
    setEquipment((current) => [...current, { id: crypto.randomUUID(), name: value }])
    setNewEquipment('')
  }, [newEquipment])

  const addIngredient = useCallback(() => {
    const value = newIngredient.trim()
    if (!value) return
    setIngredients((current) => [...current, { id: crypto.randomUUID(), name: value }])
    setNewIngredient('')
  }, [newIngredient])

  const persistCafe = useCallback(async () => {
    await saveUserCafe(userId, { equipment, ingredients })
    setSaveMessage('Saved to Firebase successfully.')
    window.setTimeout(() => setSaveMessage(''), 2500)
  }, [equipment, ingredients, userId])

  const contextValue = useMemo<CurateContextValue>(
    () => ({
      addEquipment,
      addIngredient,
      equipment,
      ingredients,
      newEquipment,
      newIngredient,
      persistCafe,
      recipes,
      recipesLoading,
      saveMessage,
      savedRecipeIds,
      setEquipment,
      setIngredients,
      setNewEquipment,
      setNewIngredient,
      toggleSavedRecipe,
      userId,
    }),
    [
      addEquipment,
      addIngredient,
      equipment,
      ingredients,
      newEquipment,
      newIngredient,
      persistCafe,
      recipes,
      recipesLoading,
      saveMessage,
      savedRecipeIds,
      toggleSavedRecipe,
      userId,
    ],
  )

  return (
    <CurateContext.Provider value={contextValue}>
      <Routes>
        <Route element={<TabsShell />}>
          <Route index element={<HomePage />} />
          <Route path="recipes" element={<RecipesPage />} />
          <Route path="my-cafe" element={<MyCafePage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route element={<FullscreenShell />}>
          <Route path="create" element={<CreatePage />} />
          <Route path="recipes/:recipeId" element={<RecipeDetailPage />} />
          <Route path="recipes/:recipeId/make/:stepIndex" element={<StartMakingPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CurateContext.Provider>
  )
}

function iconDefaults(props: SVGProps<SVGSVGElement>) {
  return {
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: 1.8,
    viewBox: '0 0 24 24',
    ...props,
  }
}

function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M4 11.5 12 5l8 6.5" />
      <path d="M6.5 10.5V19h11v-8.5" />
    </svg>
  )
}

function RecipeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M6 4.5h12a1.5 1.5 0 0 1 1.5 1.5v12.5L15 16l-3 2-4.5-2.5V6A1.5 1.5 0 0 1 9 4.5Z" />
      <path d="M9.5 8h5" />
      <path d="M9.5 11h5" />
    </svg>
  )
}

function PlusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  )
}

function CafeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M6 8.5h9v5.5a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" />
      <path d="M15 10h2a2 2 0 0 1 0 4h-2" />
      <path d="M8.5 4.5c0 1 .75 1.4.75 2.4" />
      <path d="M11.5 4.5c0 1 .75 1.4.75 2.4" />
    </svg>
  )
}

function ProfileIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <circle cx="12" cy="8" r="3.25" />
      <path d="M6 19a6 6 0 0 1 12 0" />
    </svg>
  )
}

function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <circle cx="11" cy="11" r="5" />
      <path d="m15 15 4 4" />
    </svg>
  )
}

function FilterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M4.5 6.5h15" />
      <path d="M7.5 12h9" />
      <path d="M10.5 17.5h3" />
    </svg>
  )
}

function BookmarkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M7 5.5h10v13l-5-3-5 3Z" />
    </svg>
  )
}

function SettingsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <circle cx="12" cy="12" r="2.75" />
      <path d="M19 12a7 7 0 0 0-.07-.96l2.07-1.61-2-3.46-2.48 1a7.3 7.3 0 0 0-1.67-.96L14.5 3h-5l-.35 3.01a7.3 7.3 0 0 0-1.67.96l-2.48-1-2 3.46 2.07 1.61A7 7 0 0 0 5 12c0 .32.02.64.07.96L3 14.57l2 3.46 2.48-1a7.3 7.3 0 0 0 1.67.96L9.5 21h5l.35-3.01a7.3 7.3 0 0 0 1.67-.96l2.48 1 2-3.46-2.07-1.61c.05-.32.07-.64.07-.96Z" />
    </svg>
  )
}

function HeartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M12 19.25 5.5 12.8a4.1 4.1 0 0 1 5.8-5.8L12 7.7l.7-.7a4.1 4.1 0 1 1 5.8 5.8Z" />
    </svg>
  )
}

function CommentIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M5.5 17.5V6.5A1.5 1.5 0 0 1 7 5h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 17 15H9l-3.5 2.5Z" />
    </svg>
  )
}

function ShareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m14 5 5 5-5 5" />
      <path d="M19 10H9a4 4 0 0 0-4 4v5" />
    </svg>
  )
}

function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m12 4 2.2 4.45 4.9.71-3.55 3.46.84 4.88L12 15.2l-4.39 2.3.84-4.88L4.9 9.16l4.9-.71Z" />
    </svg>
  )
}

function AlertIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M12 4.5 4.5 18h15Z" />
      <path d="M12 9v4.5" />
      <path d="M12 16.5h.01" />
    </svg>
  )
}

function ArrowLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m14.5 6.5-6 5.5 6 5.5" />
    </svg>
  )
}

function InfoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10.5v5" />
      <path d="M12 7.5h.01" />
    </svg>
  )
}

function EditIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m4 20 4.5-1 8.2-8.2a1.8 1.8 0 0 0 0-2.6l-.9-.9a1.8 1.8 0 0 0-2.6 0L5 15.5Z" />
      <path d="m11.5 8.5 4 4" />
    </svg>
  )
}

function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </svg>
  )
}

function PostIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <rect x="4.5" y="5.5" width="15" height="13" rx="2" />
      <path d="m8.5 14 2.5-2.5 2 2 2.5-3 2.5 3.5" />
      <circle cx="9" cy="9" r="1" />
    </svg>
  )
}

function SparkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m12 4 1.3 4.2L17.5 9.5l-4.2 1.3L12 15l-1.3-4.2L6.5 9.5l4.2-1.3Z" />
      <path d="m18.5 4.5.6 2 .9.3-1 .3-.5 1.9-.6-2-.9-.3 1-.3Z" />
      <path d="m5 14 .8 2.4 2.2.7-2.2.7L5 20.2l-.8-2.4-2.2-.7 2.2-.7Z" />
    </svg>
  )
}

function GridIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <rect x="5" y="5" width="5.5" height="5.5" rx="1" />
      <rect x="13.5" y="5" width="5.5" height="5.5" rx="1" />
      <rect x="5" y="13.5" width="5.5" height="5.5" rx="1" />
      <rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1" />
    </svg>
  )
}

function BeanIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M13.5 4.5c-1 2.25-4.5 4-4.5 7.5a4.5 4.5 0 0 0 9 0c0-3.5-3.5-5.25-4.5-7.5Z" />
      <path d="M12 5.5c1.6 2 2.5 3.8 2.5 6.3a4.7 4.7 0 0 1-1.4 3.4" />
    </svg>
  )
}
