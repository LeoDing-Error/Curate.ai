import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Link,
  NavLink,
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
import {
  createMenu,
  homeFeed,
  myCafe as myCafeAssets,
  navIcons,
  profileUi,
  recipeCardImages,
  recipesUi,
} from './figmaAssets'

type ProfileSubTab = 'grid' | 'star' | 'bookmark'
type CategoryFilter = 'All' | 'Coffee' | 'Tea' | 'Iced' | 'Hot' | 'Quick'

const STORIES = ['Alex', 'Jamie', 'Sam', 'Riley', 'Morgan', 'Casey', 'Drew'] as const

const CATEGORY_FILTERS: CategoryFilter[] = ['All', 'Coffee', 'Tea', 'Iced', 'Hot', 'Quick']

function difficultyLabel(d: Recipe['difficulty']): string {
  if (d === 'Beginner') return 'Easy'
  if (d === 'Intermediate') return 'Medium'
  return 'Advanced'
}

function recipeRating(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  const v = 4 + (h % 7) / 10
  return v.toFixed(1)
}

function formatMinutes(recipe: Recipe): string {
  if (recipe.minutes >= 60) return `${recipe.minutes} hr`
  return `${recipe.minutes} min`
}

function formatHandle(userId: string): string {
  if (userId === 'guest-user') return 'alex_brews'
  const short = userId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8)
  return short ? `${short}_brews` : 'curate_user'
}

function StackedIcon({ layers, className = '' }: { layers: string[]; className?: string }) {
  return (
    <span className={`stacked-icon ${className}`.trim()}>
      {layers.map((src) => (
        <img key={src} src={src} alt="" />
      ))}
    </span>
  )
}

function matchesCategory(recipe: Recipe, cat: CategoryFilter): boolean {
  if (cat === 'All') return true
  if (cat === 'Coffee') return recipe.type === 'Coffee'
  if (cat === 'Tea') return recipe.type === 'Tea'
  if (cat === 'Iced') return /cold|iced|ice/i.test(recipe.name + recipe.description)
  if (cat === 'Hot') return !/cold|iced|ice/i.test(recipe.name + recipe.description)
  if (cat === 'Quick') return recipe.minutes <= 15
  return true
}

type CurateContextValue = {
  userId: string
  recipes: Recipe[]
  recipesLoading: boolean
  savedRecipeIds: Set<string>
  toggleSavedRecipe: (recipeId: string) => void
  equipment: EquipmentItem[]
  setEquipment: React.Dispatch<React.SetStateAction<EquipmentItem[]>>
  ingredients: IngredientItem[]
  setIngredients: React.Dispatch<React.SetStateAction<IngredientItem[]>>
  newEquipment: string
  setNewEquipment: React.Dispatch<React.SetStateAction<string>>
  newIngredient: string
  setNewIngredient: React.Dispatch<React.SetStateAction<string>>
  addEquipment: () => void
  addIngredient: () => void
  saveMessage: string
  persistCafe: () => Promise<void>
}

const CurateContext = createContext<CurateContextValue | null>(null)

function useCurate() {
  const v = useContext(CurateContext)
  if (!v) throw new Error('useCurate must be used within CurateContext.Provider')
  return v
}

function AppLayout() {
  const location = useLocation()
  const from = `${location.pathname}${location.search}`

  return (
    <div className="app">
      <Outlet />
      <nav className="bottom-nav" aria-label="Main">
        <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
          <StackedIcon layers={[navIcons.homeA, navIcons.homeB]} />
          <span className="label">Home</span>
        </NavLink>
        <NavLink to="/recipes" className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
          <StackedIcon layers={[navIcons.bookA, navIcons.bookB]} />
          <span className="label">Recipes</span>
        </NavLink>
        <Link to="/create" state={{ from }} className="nav-item nav-item--create">
          <StackedIcon className="stacked-icon--lg" layers={[navIcons.createA, navIcons.createB, navIcons.createC]} />
          <span className="label">Create</span>
        </Link>
        <NavLink to="/my-cafe" className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
          <StackedIcon layers={[navIcons.cafeA, navIcons.cafeB]} />
          <span className="label">My Cafe</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}>
          <StackedIcon layers={[navIcons.profileA, navIcons.profileB]} />
          <span className="label">Profile</span>
        </NavLink>
      </nav>
    </div>
  )
}

function HomePage() {
  return (
    <div className="screen">
      <header className="home-header">
        <span className="home-brand">Curate</span>
        <Link to="/profile" className="icon-btn" aria-label="Profile shortcut">
          <StackedIcon layers={[homeFeed.headerProfileA, homeFeed.headerProfileB]} />
        </Link>
      </header>
      <div className="stories-row">
        {STORIES.map((name) => (
          <div key={name} className="story">
            <div className="story-avatar">
              <img src={homeFeed.storyAvatar} alt="" />
            </div>
            <span>{name}</span>
          </div>
        ))}
      </div>
      <div className="feed">
        <article className="feed-post">
          <div className="feed-post-header">
            <div className="feed-avatar" />
            <span className="feed-user">alex_brews</span>
          </div>
          <div className="feed-photo">
            <img src={homeFeed.postA} alt="" />
          </div>
          <div className="feed-actions">
            <img src={homeFeed.likeIcon} alt="" />
            <img src={homeFeed.commentIcon} alt="" />
            <img src={homeFeed.shareIcon} alt="" />
          </div>
          <p className="feed-likes">42 likes</p>
          <p className="feed-caption">
            <span className="handle">alex_brews</span>
            <span className="muted"> Perfect morning pour over with Ethiopian beans...</span>
          </p>
        </article>
        <article className="feed-post">
          <div className="feed-post-header">
            <div className="feed-avatar" />
            <span className="feed-user">jamie_sips</span>
          </div>
          <div className="feed-photo">
            <img src={homeFeed.postB} alt="" />
          </div>
          <div className="feed-actions">
            <img src={homeFeed.likeIcon} alt="" />
            <img src={homeFeed.commentIcon} alt="" />
            <img src={homeFeed.shareIcon} alt="" />
          </div>
          <p className="feed-likes">89 likes</p>
          <p className="feed-caption">
            <span className="handle">jamie_sips</span>
            <span className="muted"> Tried the new oat milk matcha recipe. Game changer!</span>
          </p>
        </article>
      </div>
    </div>
  )
}

function RecipesPage() {
  const navigate = useNavigate()
  const { recipes, recipesLoading, savedRecipeIds, toggleSavedRecipe } = useCurate()
  const { recipeId } = useParams()
  const searchRef = useRef<HTMLInputElement>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [stubNote, setStubNote] = useState('')
  const [filterHint, setFilterHint] = useState(false)

  const selectedRecipe = useMemo(() => {
    if (!recipeId) return null
    return recipes.find((r) => r.id === recipeId) ?? null
  }, [recipeId, recipes])

  useEffect(() => {
    if (recipeId && !recipesLoading && !selectedRecipe) {
      navigate('/recipes', { replace: true })
    }
  }, [recipeId, selectedRecipe, recipesLoading, navigate])

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return recipes.filter((r) => {
      if (!matchesCategory(r, category)) return false
      if (!q) return true
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q)
      )
    })
  }, [recipes, searchQuery, category])

  const recipeImage = (index: number) => recipeCardImages[index % recipeCardImages.length]

  const closeRecipe = () => navigate('/recipes')

  const openRecipe = (recipe: Recipe) => navigate(`/recipes/${recipe.id}`)

  return (
    <div className="screen">
      <header className="recipes-header">
        <h1 className="recipes-title">Curated Recipes</h1>
        <div className="recipes-actions">
          <Link to="/profile?tab=bookmark" className="icon-btn" aria-label="Saved bookmarks">
            <img src={recipesUi.headerBookmark} alt="" />
          </Link>
          <button
            type="button"
            className="icon-btn"
            aria-label="Settings"
            onClick={() => setStubNote('Settings are coming soon.')}
          >
            <img src={recipesUi.headerSettings} alt="" />
          </button>
        </div>
      </header>
      {stubNote ? <p className="cafe-status">{stubNote}</p> : null}
      {recipesLoading ? (
        <p className="cafe-status" role="status">
          Loading recipes…
        </p>
      ) : null}
      <div className="search-row">
        <div className="search-field">
          <img src={recipesUi.searchIcon} alt="" />
          <input
            ref={searchRef}
            placeholder="Search recipes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search recipes"
          />
        </div>
        <button
          type="button"
          className="filter-square"
          aria-label="Focus search and filters"
          onClick={() => {
            searchRef.current?.focus()
            setFilterHint(true)
          }}
        >
          <img src={recipesUi.filterIcon} alt="" />
        </button>
      </div>
      {filterHint ? (
        <p className="cafe-status" role="status">
          Use search and the category chips below to narrow recipes.
        </p>
      ) : null}
      <div className="filter-scroll">
        {CATEGORY_FILTERS.map((c) => (
          <button
            key={c}
            type="button"
            className={`filter-pill${category === c ? ' is-active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="recipe-scroll">
        <div className="recipe-grid-figma">
          {filteredRecipes.map((recipe, index) => {
            const saved = savedRecipeIds.has(recipe.id)
            const showAlert = recipe.name.toLowerCase().includes('chai')
            return (
              <div
                key={recipe.id}
                className="recipe-card-figma"
                role="button"
                tabIndex={0}
                onClick={() => openRecipe(recipe)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openRecipe(recipe)
                  }
                }}
              >
                <div className="thumb">
                  <img src={recipeImage(index)} alt="" />
                </div>
                <div className="recipe-card-body">
                  <h3>{recipe.name}</h3>
                  <button
                    type="button"
                    className="recipe-card-bookmark"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleSavedRecipe(recipe.id)
                    }}
                    aria-label={saved ? 'Remove bookmark' : 'Bookmark'}
                  >
                    <img src={saved ? recipesUi.bookmarkFilled : recipesUi.bookmarkOutline} alt="" />
                  </button>
                  {showAlert ? (
                    <span className="recipe-card-alert">
                      <img src={recipesUi.alertIcon} alt="" />
                    </span>
                  ) : null}
                  <div className="recipe-card-meta-row">
                    <span className="meta">
                      {difficultyLabel(recipe.difficulty)} · {formatMinutes(recipe)}
                    </span>
                    <div className="rating">
                      <img src={recipesUi.starIcon} alt="" />
                      <span>{recipeRating(recipe.id)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedRecipe ? (
        <div className="modal-backdrop" onClick={closeRecipe}>
          <article className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedRecipe.name}</h3>
            <p>{selectedRecipe.description}</p>
            <p>
              {difficultyLabel(selectedRecipe.difficulty)} · {formatMinutes(selectedRecipe)}
            </p>
            <h4>Required equipment</h4>
            <ul>
              {selectedRecipe.requiredEquipment.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h4>Steps</h4>
            <ol>
              {selectedRecipe.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <button type="button" className="close-btn" onClick={closeRecipe}>
              Close
            </button>
          </article>
        </div>
      ) : null}
    </div>
  )
}

function CreatePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [tileHint, setTileHint] = useState('')

  const close = useCallback(() => {
    const state = location.state as { from?: string } | null
    const target = state?.from && state.from !== '/create' ? state.from : '/'
    navigate(target, { replace: true })
  }, [location.state, navigate])

  return (
    <div className="app">
      <div className="create-overlay" role="dialog" aria-modal="true" aria-labelledby="create-title">
        <div className="create-sheet">
          <div className="create-handle" />
          <div className="create-head">
            <h2 id="create-title">Create</h2>
            <button type="button" className="create-close" aria-label="Close" onClick={close}>
              <StackedIcon layers={[createMenu.closeA, createMenu.closeB]} />
            </button>
          </div>
          {tileHint ? <p className="cafe-status">{tileHint}</p> : null}
          <div className="create-grid">
            <button type="button" className="create-tile" onClick={() => navigate('/recipes')}>
              <img src={createMenu.recipe} alt="" />
              <span>Recipe</span>
            </button>
            <button
              type="button"
              className="create-tile"
              onClick={() => setTileHint('Posts are coming soon.')}
            >
              <img src={createMenu.post} alt="" />
              <span>Post</span>
            </button>
            <button
              type="button"
              className="create-tile"
              onClick={() => setTileHint('Stories are coming soon.')}
            >
              <img src={createMenu.story} alt="" />
              <span>Story</span>
            </button>
            <button
              type="button"
              className="create-tile"
              onClick={() => setTileHint('Reviews are coming soon.')}
            >
              <img src={createMenu.review} alt="" />
              <span>Review</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function MyCafePage() {
  const {
    recipes,
    equipment,
    ingredients,
    newEquipment,
    setNewEquipment,
    newIngredient,
    setNewIngredient,
    addEquipment,
    addIngredient,
    saveMessage,
    persistCafe,
  } = useCurate()

  const canMakeNow = useMemo(
    () =>
      recipes.filter((recipe) =>
        recipe.requiredEquipment.every((item) =>
          equipment.some((owned) => owned.name.toLowerCase() === item.toLowerCase()),
        ),
      ),
    [recipes, equipment],
  )

  const focusEquipmentForm = () => document.getElementById('eq-input')?.focus()

  return (
    <div className="screen">
      <header className="cafe-header">
        <div className="cafe-title-block">
          <h1 className="cafe-title">My Cafe</h1>
          <span className="info">
            <img src={myCafeAssets.info} alt="" />
          </span>
        </div>
        <button type="button" className="cafe-edit" aria-label="Edit" onClick={focusEquipmentForm}>
          <img src={myCafeAssets.edit} alt="" />
        </button>
      </header>
      <div className="cafe-body">
        <section className="cafe-section">
          <h3>My Equipment</h3>
          <div className="cafe-grid">
            {equipment.map((item, i) => (
              <div key={item.id} className="cafe-card">
                <img
                  className="cafe-card-img"
                  src={[myCafeAssets.kettle, myCafeAssets.frenchPress, myCafeAssets.keurig, myCafeAssets.mug][i % 4]}
                  alt=""
                />
                <span>{item.name}</span>
              </div>
            ))}
            <button type="button" className="cafe-card cafe-card--add" onClick={focusEquipmentForm}>
              <span className="add-cross">
                <img src={myCafeAssets.addH} alt="" />
                <img src={myCafeAssets.addV} alt="" />
              </span>
              <span>Add</span>
            </button>
          </div>
        </section>
        <section className="cafe-section">
          <h3>My Ingredients</h3>
          <div className="cafe-grid">
            {ingredients.map((item, i) => (
              <div key={item.id} className="cafe-card">
                <img
                  className="cafe-card-img"
                  src={
                    [myCafeAssets.beans, myCafeAssets.oatMilk, myCafeAssets.sugar, myCafeAssets.honey, myCafeAssets.cinnamon][
                      i % 5
                    ]
                  }
                  alt=""
                />
                <span>{item.name}</span>
              </div>
            ))}
            <button
              type="button"
              className="cafe-card cafe-card--add"
              onClick={() => document.getElementById('ing-input')?.focus()}
            >
              <span className="add-cross">
                <img src={myCafeAssets.addH} alt="" />
                <img src={myCafeAssets.addV} alt="" />
              </span>
              <span>Add</span>
            </button>
          </div>
        </section>
        <div className="cafe-form">
          <div className="cafe-form-row">
            <input
              id="eq-input"
              value={newEquipment}
              onChange={(e) => setNewEquipment(e.target.value)}
              placeholder="Add equipment"
              onKeyDown={(e) => e.key === 'Enter' && addEquipment()}
            />
            <button type="button" onClick={addEquipment}>
              Add
            </button>
          </div>
          <div className="cafe-form-row">
            <input
              id="ing-input"
              value={newIngredient}
              onChange={(e) => setNewIngredient(e.target.value)}
              placeholder="Add ingredient"
              onKeyDown={(e) => e.key === 'Enter' && addIngredient()}
            />
            <button type="button" onClick={addIngredient}>
              Add
            </button>
          </div>
        </div>
        <button type="button" className="cafe-save" onClick={() => void persistCafe()}>
          Save My Cafe
        </button>
        {saveMessage ? <p className="cafe-status">{saveMessage}</p> : null}
        <section className="cafe-section">
          <h3>What can I make now?</h3>
          <ul className="modal-list">
            {canMakeNow.length === 0 ? (
              <li>Add equipment to unlock recommendations.</li>
            ) : (
              canMakeNow.map((r) => <li key={r.id}>{r.name}</li>)
            )}
          </ul>
        </section>
      </div>
    </div>
  )
}

function ProfilePage() {
  const { userId, recipes, savedRecipeIds } = useCurate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [stubNote, setStubNote] = useState('')

  const rawTab = searchParams.get('tab')
  const profileSubTab: ProfileSubTab =
    rawTab === 'bookmark' || rawTab === 'star' || rawTab === 'grid' ? rawTab : 'grid'

  const setTab = (tab: ProfileSubTab) => {
    if (tab === 'grid') setSearchParams({}, { replace: true })
    else setSearchParams({ tab }, { replace: true })
  }

  const scrollToBio = () => document.getElementById('profile-bio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const bookmarkedRecipes = useMemo(
    () => recipes.filter((r) => savedRecipeIds.has(r.id)),
    [recipes, savedRecipeIds],
  )

  return (
    <div className="screen">
      <header className="profile-header">
        <span className="profile-handle">{formatHandle(userId)}</span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Settings"
          onClick={() => {
            setStubNote('Settings are coming soon.')
            scrollToBio()
          }}
        >
          <img src={profileUi.settings} alt="" />
        </button>
      </header>
      {stubNote ? <p className="cafe-status">{stubNote}</p> : null}
      <div className="profile-top">
        <div className="profile-row">
          <div className="profile-avatar-lg">
            <img src={profileUi.avatar} alt="" />
          </div>
          <div className="profile-stats">
            <div className="stat">
              <strong>24</strong>
              <span>Posts</span>
            </div>
            <div className="stat">
              <strong>1248</strong>
              <span>Followers</span>
            </div>
            <div className="stat">
              <strong>342</strong>
              <span>Following</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          className="profile-edit"
          onClick={() => {
            setStubNote('Profile editing is coming soon.')
            scrollToBio()
          }}
        >
          Edit Profile
        </button>
        <p id="profile-bio" className="profile-bio">
          Coffee enthusiast &amp; home barista. Sharing my daily brews and recipes.
        </p>
      </div>
      <div className="profile-tabs">
        <button
          type="button"
          className={profileSubTab === 'grid' ? 'is-active' : ''}
          onClick={() => setTab('grid')}
          aria-label="Grid"
        >
          <img src={profileUi.tabGrid} alt="" />
        </button>
        <button
          type="button"
          className={profileSubTab === 'star' ? 'is-active' : ''}
          onClick={() => setTab('star')}
          aria-label="Favorites"
        >
          <img src={profileUi.tabStar} alt="" />
        </button>
        <button
          type="button"
          className={profileSubTab === 'bookmark' ? 'is-active' : ''}
          onClick={() => setTab('bookmark')}
          aria-label="Bookmarks"
        >
          <img src={profileUi.tabBookmark} alt="" />
        </button>
      </div>
      {profileSubTab === 'grid' ? (
        <div className="profile-grid">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="profile-grid-cell">
              {i + 1}
            </div>
          ))}
        </div>
      ) : profileSubTab === 'bookmark' ? (
        bookmarkedRecipes.length === 0 ? (
          <p className="profile-note">Saved bookmarks will appear here.</p>
        ) : (
          <ul className="modal-list profile-bookmarks">
            {bookmarkedRecipes.map((r) => (
              <li key={r.id}>
                <Link to={`/recipes/${r.id}`}>{r.name}</Link>
              </li>
            ))}
          </ul>
        )
      ) : (
        <p className="profile-note">Favorites will appear here.</p>
      )}
    </div>
  )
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
  const userIdRef = useRef(userId)
  userIdRef.current = userId

  useEffect(() => {
    setRecipesLoading(true)
    const unsub = subscribeRecipes(
      (list) => {
        setRecipes(list)
        setRecipesLoading(false)
      },
      () => setRecipesLoading(false),
    )
    return () => {
      unsub?.()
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

  const toggleSavedRecipe = useCallback((recipeId: string) => {
    setSavedRecipeIds((prev) => {
      const next = new Set(prev)
      if (next.has(recipeId)) next.delete(recipeId)
      else next.add(recipeId)
      void saveSavedRecipes(userIdRef.current, [...next])
      return next
    })
  }, [])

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
    setTimeout(() => setSaveMessage(''), 2500)
  }, [userId, equipment, ingredients])

  const curateValue = useMemo<CurateContextValue>(
    () => ({
      userId,
      recipes,
      recipesLoading,
      savedRecipeIds,
      toggleSavedRecipe,
      equipment,
      setEquipment,
      ingredients,
      setIngredients,
      newEquipment,
      setNewEquipment,
      newIngredient,
      setNewIngredient,
      addEquipment,
      addIngredient,
      saveMessage,
      persistCafe,
    }),
    [
      userId,
      recipes,
      recipesLoading,
      savedRecipeIds,
      toggleSavedRecipe,
      equipment,
      ingredients,
      newEquipment,
      newIngredient,
      saveMessage,
      addEquipment,
      addIngredient,
      persistCafe,
    ],
  )

  return (
    <CurateContext.Provider value={curateValue}>
      <Routes>
        <Route path="/create" element={<CreatePage />} />
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="recipes/:recipeId" element={<RecipesPage />} />
          <Route path="recipes" element={<RecipesPage />} />
          <Route path="my-cafe" element={<MyCafePage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </CurateContext.Provider>
  )
}
