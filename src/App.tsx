import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type FormEvent,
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
  type UserProfileSettings,
  loadUserProfile,
  saveUserProfilePatch,
  signInGuest,
  subscribeRecipes,
} from './services/curateData'
import { browseImages, homeFeedImages, myCafeImages } from './figmaAssets'

type ProfileTab = 'grid' | 'star' | 'bookmark'
type CategoryFilter = 'All' | 'Coffee' | 'Tea' | 'Iced' | 'Hot' | 'Quick'
type InventoryMode = 'equipment' | 'ingredient'
type DrinkTypeFilter = 'Coffee' | 'Tea' | 'Smoothie' | 'Other'
type DifficultyFilter = 'Any' | 'Easy' | 'Medium' | 'Advanced'
type PrepTimeFilter = 'Any' | 'Under 5 min' | '5-15 min' | '15+ min'
type RecipeTagFilter = 'Quick' | 'Iced' | 'Caffeine-free' | 'Seasonal'
type UnitPreference = 'Metric (ml, g)' | 'Imperial (oz, cups)'
type TasteProfile = 'Balanced' | 'Sweeter' | 'Bolder'
type CustomItemTag =
  | 'Quick Setup'
  | 'Daily Use'
  | 'Milk Base'
  | 'Sweetener'
  | 'Dairy-Free'
  | 'Espresso'
  | 'Tea'
  | 'Cold Brew'
  | 'Spice'

type CustomInventoryItem = {
  id: string
  name: string
  tags: CustomItemTag[]
  type: InventoryMode
}

type AddInventoryRouteState = {
  customItems?: CustomInventoryItem[]
  searchQuery?: string
  selectedNames?: string[]
}

type AddCustomItemRouteState = AddInventoryRouteState & {
  originMode?: InventoryMode
}

type RecipeAdvancedFilters = {
  difficulty: DifficultyFilter
  drinkTypes: DrinkTypeFilter[]
  equipment: string[]
  ingredients: string[]
  prepTime: PrepTimeFilter
  tags: RecipeTagFilter[]
}

type RecipeSettings = {
  servings: number
  tasteProfile: TasteProfile
  units: UnitPreference
}

type RecipeReview = {
  author: string
  createdAt: number
  id: string
  photos: string[]
  rating: number
  text: string
}

type FeedPost = {
  caption: string
  createdAt: number
  id: string
  image: string
  likes: number
  recipeId?: string
  recipeTag: string
  user: string
}

type StoryItem = {
  caption: string
  createdAt: number
  id: string
  image: string
  user: string
}

type CreatePostDraft = {
  caption: string
  image: string
  recipeId: string
  shareToStory: boolean
  tagLocation: boolean
}

type PostComment = {
  author: string
  createdAt: number
  id: string
  liked: boolean
  postId: string
  text: string
}

type CurateContextValue = {
  addEquipment: () => void
  addIngredient: () => void
  addPostComment: (postId: string, text: string) => void
  addRecipeReview: (recipeId: string, rating: number, text: string, photos?: string[]) => void
  addStory: (image: string, caption: string) => void
  createPostDraft: CreatePostDraft
  equipment: EquipmentItem[]
  feedPosts: FeedPost[]
  ingredients: IngredientItem[]
  newEquipment: string
  newIngredient: string
  postComments: Record<string, PostComment[]>
  profileBio: string
  profileDisplayName: string
  profileSettings: UserProfileSettings
  publishCreatePostDraft: () => string | null
  recipeAdvancedFilters: RecipeAdvancedFilters
  recipeCategory: CategoryFilter
  recipeReviews: Record<string, RecipeReview[]>
  recipeSearchQuery: string
  recipeSettings: RecipeSettings
  recipes: Recipe[]
  recipesLoading: boolean
  savedRecipeIds: Set<string>
  stories: StoryItem[]
  setEquipment: Dispatch<SetStateAction<EquipmentItem[]>>
  setIngredients: Dispatch<SetStateAction<IngredientItem[]>>
  setNewEquipment: Dispatch<SetStateAction<string>>
  setNewIngredient: Dispatch<SetStateAction<string>>
  setCreatePostDraft: Dispatch<SetStateAction<CreatePostDraft>>
  setProfileBio: Dispatch<SetStateAction<string>>
  setProfileDisplayName: Dispatch<SetStateAction<string>>
  setProfileSettings: Dispatch<SetStateAction<UserProfileSettings>>
  setRecipeAdvancedFilters: Dispatch<SetStateAction<RecipeAdvancedFilters>>
  setRecipeCategory: Dispatch<SetStateAction<CategoryFilter>>
  setRecipeSearchQuery: Dispatch<SetStateAction<string>>
  setRecipeSettings: Dispatch<SetStateAction<RecipeSettings>>
  toggleSavedRecipe: (recipeId: string) => void
  userId: string
}

const STORIES = ['Alex', 'Jamie', 'Sam', 'Riley', 'Morgan', 'Casey', 'Drew'] as const
const CATEGORY_FILTERS: CategoryFilter[] = ['All', 'Coffee', 'Tea', 'Iced', 'Hot', 'Quick']
const FILTER_DRINK_TYPES: DrinkTypeFilter[] = ['Coffee', 'Tea', 'Smoothie', 'Other']
const FILTER_TAGS: RecipeTagFilter[] = ['Quick', 'Iced', 'Caffeine-free', 'Seasonal']
const FILTER_INGREDIENTS = ['Oat milk', 'Honey', 'Sugar', 'Black tea', 'Espresso'] as const
const FILTER_EQUIPMENT = ['Kettle', 'French Press', 'Espresso Machine', 'Keurig'] as const
const FILTER_DIFFICULTIES: DifficultyFilter[] = ['Any', 'Easy', 'Medium', 'Advanced']
const FILTER_PREP_TIMES: PrepTimeFilter[] = ['Any', 'Under 5 min', '5-15 min', '15+ min']
const INVENTORY_BASE_OPTIONS: Record<InventoryMode, string[]> = {
  equipment: [
    'Espresso Machine',
    'Milk Frother',
    'French Press',
    'Kettle',
    'Mug',
    'Tall Glass',
    'Coffee Grinder',
    'Scale',
    'Pour-over Dripper',
    'Thermometer',
  ],
  ingredient: [
    'Espresso',
    'Oat milk',
    'Whole milk',
    'Sugar',
    'Honey',
    'Vanilla syrup',
    'Brown sugar syrup',
    'Black tea',
    'Tonic water',
    'Ice',
  ],
}
const CUSTOM_ITEM_TAG_OPTIONS: CustomItemTag[] = [
  'Quick Setup',
  'Daily Use',
  'Milk Base',
  'Sweetener',
  'Dairy-Free',
  'Espresso',
  'Tea',
  'Cold Brew',
  'Spice',
]

const DEFAULT_RECIPE_ADVANCED_FILTERS: RecipeAdvancedFilters = {
  difficulty: 'Any',
  drinkTypes: [],
  equipment: [],
  ingredients: [],
  prepTime: 'Any',
  tags: [],
}

const DEFAULT_RECIPE_SETTINGS: RecipeSettings = {
  servings: 1,
  tasteProfile: 'Balanced',
  units: 'Metric (ml, g)',
}

const DEFAULT_RECIPE_REVIEWS: Record<string, RecipeReview[]> = {
  'recipe-iced-oat-latte': [
    {
      author: 'jamie_sips',
      createdAt: Date.now() - 1000 * 60 * 60 * 5,
      id: 'review-iced-1',
      photos: [],
      rating: 5,
      text: 'Creamy and quick. I swapped vanilla for maple and it still worked.',
    },
    {
      author: 'caseybrews',
      createdAt: Date.now() - 1000 * 60 * 60 * 29,
      id: 'review-iced-2',
      photos: [],
      rating: 4,
      text: 'Great afternoon drink, but I like it with less syrup.',
    },
  ],
}

type SubstitutionOption = {
  label: string
  note: string
  quality: 'Best Match' | 'Good Match'
}

const SUBSTITUTION_LIBRARY: Record<string, SubstitutionOption[]> = {
  'black tea': [
    { label: 'English Breakfast', note: 'Closest body and aroma.', quality: 'Best Match' },
    { label: 'Assam Tea', note: 'Slightly maltier finish.', quality: 'Good Match' },
  ],
  'condensed milk': [
    { label: 'Whole Milk + Sugar', note: 'Similar sweetness, thinner body.', quality: 'Good Match' },
    { label: 'Evaporated Milk + Sugar', note: 'Closest richness to condensed milk.', quality: 'Best Match' },
  ],
  espresso: [
    { label: 'Strong Brewed Coffee', note: 'Less concentrated but similar roast profile.', quality: 'Good Match' },
    { label: 'Moka Pot Coffee', note: 'Closest intensity to espresso.', quality: 'Best Match' },
  ],
  honey: [
    { label: 'Maple Syrup', note: 'Round sweetness with caramel notes.', quality: 'Good Match' },
    { label: 'Brown Sugar Syrup', note: 'Matches sweetness, less floral.', quality: 'Best Match' },
  ],
  'oat milk': [
    { label: 'Almond Milk', note: 'Nutty and slightly lighter texture.', quality: 'Good Match' },
    { label: '2% Milk', note: 'Neutral flavor and creamy finish.', quality: 'Best Match' },
    { label: 'Coconut Milk', note: 'Richer texture with tropical note.', quality: 'Good Match' },
  ],
}

const FEED_POSTS: FeedPost[] = [
  {
    caption: 'Perfect morning pour over with Ethiopian beans and a caramel finish.',
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
    id: 'feed-a',
    image: homeFeedImages.postA,
    likes: 42,
    recipeId: 'recipe-iced-oat-latte',
    recipeTag: 'Iced Oat Latte',
    user: 'alex_brews',
  },
  {
    caption: 'Tried the new oat milk matcha recipe. Game changer for slow mornings.',
    createdAt: Date.now() - 1000 * 60 * 60 * 8,
    id: 'feed-b',
    image: homeFeedImages.postB,
    likes: 89,
    recipeTag: 'Oat Matcha',
    user: 'jamie_sips',
  },
]

const CREATE_POST_GALLERY_IMAGES = [
  homeFeedImages.postA,
  homeFeedImages.postB,
  browseImages[0],
  browseImages[1],
  browseImages[2],
  browseImages[3],
  browseImages[4],
  browseImages[5],
] as const

const DEFAULT_STORIES: StoryItem[] = STORIES.map((name, index) => ({
  caption: '',
  createdAt: Date.now() - 1000 * 60 * 60 * (index + 1),
  id: `story-${index + 1}`,
  image: CREATE_POST_GALLERY_IMAGES[index % CREATE_POST_GALLERY_IMAGES.length],
  user: name,
}))

const DEFAULT_CREATE_POST_DRAFT: CreatePostDraft = {
  caption: '',
  image: CREATE_POST_GALLERY_IMAGES[0],
  recipeId: '',
  shareToStory: false,
  tagLocation: false,
}

const DEFAULT_POST_COMMENTS: Record<string, PostComment[]> = {
  'feed-a': [
    {
      author: 'sam_daily',
      createdAt: Date.now() - 1000 * 60 * 40,
      id: 'post-comment-a-1',
      liked: false,
      postId: 'feed-a',
      text: 'That crema looks incredible.',
    },
    {
      author: 'morgan_tea',
      createdAt: Date.now() - 1000 * 60 * 18,
      id: 'post-comment-a-2',
      liked: true,
      postId: 'feed-a',
      text: 'Which grinder setting did you use?',
    },
  ],
  'feed-b': [
    {
      author: 'caseybrews',
      createdAt: Date.now() - 1000 * 60 * 75,
      id: 'post-comment-b-1',
      liked: false,
      postId: 'feed-b',
      text: 'Need this recipe for tomorrow morning.',
    },
  ],
}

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

const RECIPE_IMAGE_BY_KEY: Record<string, string> = {
  'browse-0': browseImages[0],
  'browse-1': browseImages[1],
  'browse-2': browseImages[2],
  'browse-3': browseImages[3],
  'browse-4': browseImages[4],
  'browse-5': browseImages[5],
}

const CurateContext = createContext<CurateContextValue | null>(null)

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

function initialsFromDisplayName(displayName: string): string {
  const parts = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return 'CU'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function isInventoryMode(value: unknown): value is InventoryMode {
  return value === 'equipment' || value === 'ingredient'
}

function isCustomItemTag(value: unknown): value is CustomItemTag {
  return (
    value === 'Quick Setup' ||
    value === 'Daily Use' ||
    value === 'Milk Base' ||
    value === 'Sweetener' ||
    value === 'Dairy-Free' ||
    value === 'Espresso' ||
    value === 'Tea' ||
    value === 'Cold Brew' ||
    value === 'Spice'
  )
}

function normalizeInventoryName(value: string): string {
  return value.trim().toLowerCase()
}

function uniqueInventoryNames(names: string[]): string[] {
  const seen = new Set<string>()
  const next: string[] = []
  names.forEach((rawName) => {
    const name = rawName.trim()
    if (!name) return
    const key = normalizeInventoryName(name)
    if (seen.has(key)) return
    seen.add(key)
    next.push(name)
  })
  return next
}

function readAddInventoryRouteState(state: unknown): AddInventoryRouteState {
  if (!state || typeof state !== 'object') return {}
  const record = state as Record<string, unknown>

  const selectedNames = Array.isArray(record.selectedNames)
    ? uniqueInventoryNames(record.selectedNames.filter((item): item is string => typeof item === 'string'))
    : undefined

  const searchQuery = typeof record.searchQuery === 'string' ? record.searchQuery : undefined

  const customItems = Array.isArray(record.customItems)
    ? record.customItems
        .filter((value): value is Record<string, unknown> => value !== null && typeof value === 'object')
        .map((value) => {
          const id = typeof value.id === 'string' ? value.id : ''
          const name = typeof value.name === 'string' ? value.name.trim() : ''
          const type = value.type
          const tags = Array.isArray(value.tags)
            ? value.tags.filter((tag): tag is CustomItemTag => isCustomItemTag(tag))
            : []
          if (!id || !name || !isInventoryMode(type)) return null
          return { id, name, tags, type }
        })
        .filter((item): item is CustomInventoryItem => item !== null)
    : undefined

  return {
    customItems,
    searchQuery,
    selectedNames,
  }
}

function readAddCustomItemRouteState(state: unknown): AddCustomItemRouteState {
  const base = readAddInventoryRouteState(state)
  if (!state || typeof state !== 'object') return base
  const record = state as Record<string, unknown>
  return {
    ...base,
    originMode: isInventoryMode(record.originMode) ? record.originMode : undefined,
  }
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

function toggleInList<T extends string>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

function difficultyMatches(recipe: Recipe, difficulty: DifficultyFilter): boolean {
  if (difficulty === 'Any') return true
  return difficultyLabel(recipe.difficulty) === difficulty
}

function prepTimeMatches(recipe: Recipe, prepTime: PrepTimeFilter): boolean {
  if (prepTime === 'Any') return true
  if (prepTime === 'Under 5 min') return recipe.minutes <= 5
  if (prepTime === '5-15 min') return recipe.minutes > 5 && recipe.minutes <= 15
  return recipe.minutes > 15
}

function tagMatchesRecipe(recipe: Recipe, tag: RecipeTagFilter): boolean {
  const haystack = `${recipe.name} ${recipe.description}`.toLowerCase()
  if (tag === 'Quick') return recipe.minutes <= 15
  if (tag === 'Iced') return /cold|iced|ice|tonic/.test(haystack)
  if (tag === 'Caffeine-free') return /decaf|herbal|caffeine-free/.test(haystack)
  return /pumpkin|peppermint|holiday|seasonal|spiced/.test(haystack)
}

function drinkTypeMatches(recipe: Recipe, drinkType: DrinkTypeFilter): boolean {
  const haystack = `${recipe.name} ${recipe.description}`.toLowerCase()
  if (drinkType === 'Coffee') return recipe.type === 'Coffee'
  if (drinkType === 'Tea') return recipe.type === 'Tea'
  if (drinkType === 'Smoothie') return /smoothie/.test(haystack)
  return recipe.type !== 'Coffee' && recipe.type !== 'Tea'
}

function matchesAdvancedFilters(recipe: Recipe, filters: RecipeAdvancedFilters): boolean {
  if (filters.drinkTypes.length > 0 && !filters.drinkTypes.some((item) => drinkTypeMatches(recipe, item))) {
    return false
  }

  if (!difficultyMatches(recipe, filters.difficulty)) return false
  if (!prepTimeMatches(recipe, filters.prepTime)) return false

  if (filters.tags.length > 0 && !filters.tags.every((tag) => tagMatchesRecipe(recipe, tag))) {
    return false
  }

  const ingredientNames = recipe.ingredients.map((item) => item.name.toLowerCase())
  if (
    filters.ingredients.length > 0 &&
    !filters.ingredients.every((item) =>
      ingredientNames.some((name) => name.includes(item.toLowerCase()) || item.toLowerCase().includes(name)),
    )
  ) {
    return false
  }

  const equipmentNames = recipe.requiredEquipment.map((item) => item.toLowerCase())
  if (
    filters.equipment.length > 0 &&
    !filters.equipment.every((item) =>
      equipmentNames.some((name) => name.includes(item.toLowerCase()) || item.toLowerCase().includes(name)),
    )
  ) {
    return false
  }

  return true
}

function substitutionsFor(target: string): SubstitutionOption[] {
  const normalized = target.toLowerCase()
  const known = SUBSTITUTION_LIBRARY[normalized]
  if (known) return known
  return [
    { label: `Alternative ${target}`, note: 'Closest available pantry replacement.', quality: 'Best Match' },
    { label: `Similar ${target}`, note: 'Slight taste change, still workable.', quality: 'Good Match' },
  ]
}

function timeAgoLabel(timestamp: number): string {
  const deltaMs = Date.now() - timestamp
  const deltaHours = Math.max(1, Math.floor(deltaMs / (1000 * 60 * 60)))
  if (deltaHours < 24) return `${deltaHours}h ago`
  const days = Math.floor(deltaHours / 24)
  return `${days}d ago`
}

function recipeImage(recipe: Recipe, index: number): string {
  return RECIPE_IMAGE_BY_KEY[recipe.imageKey] ?? browseImages[index % browseImages.length]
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
  const navigate = useNavigate()
  const { feedPosts, stories } = useCurate()

  return (
    <section className="screen-scroll">
      <header className="page-header page-header--brand">
        <h1 className="brand-title">Curate</h1>
        <Link to="/profile" className="avatar-shortcut" aria-label="Open profile">
          AB
        </Link>
      </header>

      <div className="stories-row">
        {stories.map((story) => (
          <div key={story.id} className="story-card">
            <div className="story-avatar">{story.user[0].toUpperCase()}</div>
            <span>{story.user}</span>
          </div>
        ))}
      </div>

      <div className="feed-list">
        {feedPosts.map((post) => (
          <article
            key={post.id}
            className="feed-card feed-card--interactive"
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/posts/${post.id}`)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                navigate(`/posts/${post.id}`)
              }
            }}
          >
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

function PostDetailPage() {
  const navigate = useNavigate()
  const { postId } = useParams()
  const { addPostComment, feedPosts, postComments, recipes } = useCurate()
  const [newComment, setNewComment] = useState('')
  const post = useMemo(() => feedPosts.find((item) => item.id === postId) ?? null, [feedPosts, postId])

  if (!post) {
    return <Navigate to="/" replace />
  }

  const comments = postComments[post.id] ?? []

  const back = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate('/')
  }

  const openRecipe = () => {
    if (post.recipeId && recipes.some((item) => item.id === post.recipeId)) {
      navigate(`/recipes/${post.recipeId}`)
      return
    }
    navigate('/recipes')
  }

  const submitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = newComment.trim()
    if (!value) return
    addPostComment(post.id, value)
    setNewComment('')
  }

  return (
    <section className="screen-scroll post-detail-screen">
      <header className="page-header page-header--compact post-detail-header">
        <button type="button" className="icon-button icon-button--soft" aria-label="Back" onClick={back}>
          <ArrowLeftIcon />
        </button>
        <h1 className="page-title">Post</h1>
        <div className="post-detail-header__spacer" aria-hidden="true" />
      </header>

      <article className="post-detail-card">
        <header className="feed-card__header">
          <div className="mini-avatar">{post.user[0].toUpperCase()}</div>
          <span>{post.user}</span>
        </header>
        <img className="post-detail-image" src={post.image} alt={post.user} />

        <div className="post-detail-actions">
          <div className="post-detail-actions__left">
            <button type="button" className="icon-button" aria-label="Like post">
              <HeartIcon />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Open comments"
              onClick={() => navigate(`/posts/${post.id}/comments`)}
            >
              <CommentIcon />
            </button>
            <button type="button" className="icon-button" aria-label="Share post">
              <ShareIcon />
            </button>
          </div>
          <button type="button" className="icon-button" aria-label="Save post">
            <BookmarkIcon />
          </button>
        </div>

        <p className="post-detail-likes">{post.likes} likes</p>
        <p className="post-detail-caption">
          <strong>{post.user}</strong> {post.caption}
        </p>
        <button type="button" className="inline-link inline-link--block post-detail-comments-link" onClick={() => navigate(`/posts/${post.id}/comments`)}>
          View all {comments.length} comments
        </button>
        <div className="post-detail-meta">
          <button type="button" className="post-recipe-tag" onClick={openRecipe}>
            {post.recipeTag}
          </button>
          <span className="post-detail-time">{timeAgoLabel(post.createdAt)}</span>
        </div>
      </article>

      <form className="post-inline-composer" onSubmit={submitComment}>
        <label className="post-inline-composer__field">
          <span className="sr-only">Add comment</span>
          <input
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            placeholder="Add a comment..."
            aria-label="Add a comment"
          />
        </label>
        <button type="submit" className="post-inline-composer__submit" disabled={!newComment.trim()}>
          Post
        </button>
      </form>
    </section>
  )
}

function PostCommentsPage() {
  const navigate = useNavigate()
  const { postId } = useParams()
  const { addPostComment, feedPosts, postComments } = useCurate()
  const [newComment, setNewComment] = useState('')
  const post = useMemo(() => feedPosts.find((item) => item.id === postId) ?? null, [feedPosts, postId])

  if (!post) {
    return <Navigate to="/" replace />
  }

  const comments = postComments[post.id] ?? []

  const submitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = newComment.trim()
    if (!value) return
    addPostComment(post.id, value)
    setNewComment('')
  }

  const back = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate(`/posts/${post.id}`)
  }

  return (
    <section className="screen-scroll comments-screen">
      <header className="page-header page-header--compact comments-screen__header">
        <button type="button" className="icon-button icon-button--soft" aria-label="Back" onClick={back}>
          <ArrowLeftIcon />
        </button>
        <h1 className="page-title">Comments</h1>
        <div className="comments-screen__spacer" aria-hidden="true" />
      </header>

      <div className="comments-screen__list" role="list" aria-label="Post comments">
        {comments.map((comment) => (
          <article key={comment.id} className="comment-row" role="listitem">
            <div className="mini-avatar">{comment.author[0].toUpperCase()}</div>
            <div className="comment-row__content">
              <p className="comment-row__text">
                <strong>{comment.author}</strong> {comment.text}
              </p>
              <span className="comment-row__time">{timeAgoLabel(comment.createdAt)}</span>
            </div>
            <button type="button" className={`comment-row__like${comment.liked ? ' is-active' : ''}`} aria-label="Like comment">
              <HeartIcon />
            </button>
          </article>
        ))}
      </div>

      <form className="comments-screen__composer" onSubmit={submitComment}>
        <label className="comments-screen__input">
          <span className="sr-only">Write a comment</span>
          <input
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            placeholder="Write a comment..."
            aria-label="Write a comment"
          />
        </label>
        <button type="submit" className="comments-screen__submit" disabled={!newComment.trim()}>
          Post
        </button>
      </form>
    </section>
  )
}

function RecipesPage() {
  const navigate = useNavigate()
  const {
    equipment,
    recipeAdvancedFilters,
    recipeCategory,
    recipeSearchQuery,
    recipes,
    recipesLoading,
    savedRecipeIds,
    setRecipeCategory,
    setRecipeSearchQuery,
    toggleSavedRecipe,
  } = useCurate()

  const filteredRecipes = useMemo(() => {
    const query = recipeSearchQuery.trim().toLowerCase()
    return recipes.filter((recipe) => {
      if (!matchesCategory(recipe, recipeCategory)) return false
      if (!matchesAdvancedFilters(recipe, recipeAdvancedFilters)) return false
      if (!query) return true
      return (
        recipe.name.toLowerCase().includes(query) ||
        recipe.description.toLowerCase().includes(query) ||
        recipe.type.toLowerCase().includes(query)
      )
    })
  }, [recipeAdvancedFilters, recipeCategory, recipeSearchQuery, recipes])

  const activeFilterCount =
    recipeAdvancedFilters.drinkTypes.length +
    recipeAdvancedFilters.ingredients.length +
    recipeAdvancedFilters.equipment.length +
    recipeAdvancedFilters.tags.length +
    (recipeAdvancedFilters.difficulty === 'Any' ? 0 : 1) +
    (recipeAdvancedFilters.prepTime === 'Any' ? 0 : 1)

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
          <button type="button" className="icon-button" aria-label="Open filters" onClick={() => navigate('/recipes/filter')}>
            <SettingsIcon />
          </button>
        </div>
      </header>

      {activeFilterCount > 0 ? <p className="status-note">{activeFilterCount} advanced filters active.</p> : null}

      <div className="search-row">
        <label className="search-field">
          <SearchIcon className="search-field__icon" />
          <input
            aria-label="Search recipes"
            placeholder="Search recipes..."
            value={recipeSearchQuery}
            onChange={(event) => setRecipeSearchQuery(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="icon-button icon-button--soft"
          aria-label="Open filter recipes screen"
          onClick={() => navigate('/recipes/filter')}
        >
          <FilterIcon />
        </button>
      </div>

      <div className="chip-row" role="tablist" aria-label="Recipe filters">
        {CATEGORY_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip${recipeCategory === item ? ' is-active' : ''}`}
            onClick={() => setRecipeCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {recipesLoading ? <p className="loading-state">Loading recipes…</p> : null}

      <div className="recipes-grid">
        {filteredRecipes.map((recipe, index) => {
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
                <img src={recipeImage(recipe, index)} alt={recipe.name} />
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
                    {recipe.rating}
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

function FilterRecipesPage() {
  const navigate = useNavigate()
  const { recipeAdvancedFilters, recipes, setRecipeAdvancedFilters } = useCurate()
  const [draft, setDraft] = useState<RecipeAdvancedFilters>(recipeAdvancedFilters)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    difficulty: true,
    drink: true,
    equipment: true,
    ingredients: true,
    prepTime: true,
    tags: true,
  })

  useEffect(() => {
    setDraft(recipeAdvancedFilters)
  }, [recipeAdvancedFilters])

  const matchingCount = useMemo(
    () => recipes.filter((recipe) => matchesAdvancedFilters(recipe, draft)).length,
    [draft, recipes],
  )

  const toggleSection = (key: string) => {
    setExpanded((current) => ({
      ...current,
      [key]: !current[key],
    }))
  }

  const close = () => navigate('/recipes')

  return (
    <section className="screen-scroll filter-screen">
      <header className="filter-header">
        <button type="button" className="icon-button" aria-label="Close filters" onClick={close}>
          <CloseIcon />
        </button>
        <h1 className="page-title">Filter Recipes</h1>
        <button
          type="button"
          className="filter-reset"
          onClick={() => {
            setDraft(DEFAULT_RECIPE_ADVANCED_FILTERS)
          }}
        >
          Reset
        </button>
      </header>

      <div className="filter-sections">
        <section className="filter-section">
          <button type="button" className="filter-section__header" onClick={() => toggleSection('drink')}>
            <span>Drink Type</span>
            <ChevronDownIcon className={expanded.drink ? 'is-open' : ''} />
          </button>
          {expanded.drink ? (
            <div className="filter-grid">
              {FILTER_DRINK_TYPES.map((item) => (
                <label key={item} className="filter-choice">
                  <input
                    type="checkbox"
                    checked={draft.drinkTypes.includes(item)}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        drinkTypes: toggleInList(current.drinkTypes, item),
                      }))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          ) : null}
        </section>

        <section className="filter-section">
          <button type="button" className="filter-section__header" onClick={() => toggleSection('ingredients')}>
            <span>Ingredients</span>
            <ChevronDownIcon className={expanded.ingredients ? 'is-open' : ''} />
          </button>
          {expanded.ingredients ? (
            <div className="filter-grid">
              {FILTER_INGREDIENTS.map((item) => (
                <label key={item} className="filter-choice">
                  <input
                    type="checkbox"
                    checked={draft.ingredients.includes(item)}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        ingredients: toggleInList(current.ingredients, item),
                      }))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          ) : null}
        </section>

        <section className="filter-section">
          <button type="button" className="filter-section__header" onClick={() => toggleSection('equipment')}>
            <span>Equipment</span>
            <ChevronDownIcon className={expanded.equipment ? 'is-open' : ''} />
          </button>
          {expanded.equipment ? (
            <div className="filter-grid">
              {FILTER_EQUIPMENT.map((item) => (
                <label key={item} className="filter-choice">
                  <input
                    type="checkbox"
                    checked={draft.equipment.includes(item)}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        equipment: toggleInList(current.equipment, item),
                      }))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          ) : null}
        </section>

        <section className="filter-section">
          <button type="button" className="filter-section__header" onClick={() => toggleSection('tags')}>
            <span>Tags</span>
            <ChevronDownIcon className={expanded.tags ? 'is-open' : ''} />
          </button>
          {expanded.tags ? (
            <div className="chip-row filter-chip-row">
              {FILTER_TAGS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip${draft.tags.includes(item) ? ' is-active' : ''}`}
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      tags: toggleInList(current.tags, item),
                    }))
                  }
                >
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </section>

        <section className="filter-section">
          <button type="button" className="filter-section__header" onClick={() => toggleSection('difficulty')}>
            <span>Difficulty</span>
            <ChevronDownIcon className={expanded.difficulty ? 'is-open' : ''} />
          </button>
          {expanded.difficulty ? (
            <div className="filter-grid">
              {FILTER_DIFFICULTIES.map((item) => (
                <label key={item} className="filter-choice">
                  <input
                    type="radio"
                    name="difficulty-filter"
                    checked={draft.difficulty === item}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        difficulty: item,
                      }))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          ) : null}
        </section>

        <section className="filter-section">
          <button type="button" className="filter-section__header" onClick={() => toggleSection('prepTime')}>
            <span>Prep Time</span>
            <ChevronDownIcon className={expanded.prepTime ? 'is-open' : ''} />
          </button>
          {expanded.prepTime ? (
            <div className="filter-grid">
              {FILTER_PREP_TIMES.map((item) => (
                <label key={item} className="filter-choice">
                  <input
                    type="radio"
                    name="prep-time-filter"
                    checked={draft.prepTime === item}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        prepTime: item,
                      }))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          ) : null}
        </section>
      </div>

      <div className="filter-footer">
        <p className="status-note">{matchingCount} recipes match</p>
        <button
          type="button"
          className="detail-footer__primary"
          onClick={() => {
            setRecipeAdvancedFilters(draft)
            navigate('/recipes')
          }}
        >
          Apply Filters
        </button>
      </div>
    </section>
  )
}

function RecipeDetailPage() {
  const navigate = useNavigate()
  const { recipeId } = useParams()
  const {
    recipeReviews,
    recipeSettings,
    recipes,
    recipesLoading,
    savedRecipeIds,
    setRecipeSettings,
    toggleSavedRecipe,
  } = useCurate()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsDraft, setSettingsDraft] = useState<RecipeSettings>(recipeSettings)
  const [substituteTarget, setSubstituteTarget] = useState<string | null>(null)
  const [substituteSelected, setSubstituteSelected] = useState('')
  const [substitutions, setSubstitutions] = useState<Record<string, string>>({})
  const [showAllReviews, setShowAllReviews] = useState(false)

  const recipeIndex = useMemo(() => recipes.findIndex((item) => item.id === recipeId), [recipeId, recipes])
  const recipe = recipeIndex >= 0 ? recipes[recipeIndex] : null

  if (!recipe && recipesLoading) {
    return <ScreenMessage message="Loading recipe…" />
  }

  if (!recipe) {
    return <Navigate to="/recipes" replace />
  }

  const saved = savedRecipeIds.has(recipe.id)
  const reviews = recipeReviews[recipe.id] ?? []
  const reviewsToRender = showAllReviews ? reviews : reviews.slice(0, 3)

  return (
    <section className="screen-scroll">
      <div className="hero-card">
        <img className="hero-card__image" src={recipeImage(recipe, recipeIndex)} alt={recipe.name} />
        <div className="hero-card__actions">
          <button type="button" className="hero-button" aria-label="Go back" onClick={() => navigate('/recipes')}>
            <ArrowLeftIcon />
          </button>
          <div className="hero-card__actions-right">
            <button
              type="button"
              className="hero-button"
              aria-label="Open recipe settings"
              onClick={() => {
                setSettingsDraft(recipeSettings)
                setSettingsOpen(true)
              }}
            >
              <SettingsIcon />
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
                {recipe.rating}
              </span>
            </div>
          </div>
          <button type="button" className="inline-link" onClick={() => setShowAllReviews(true)}>
            View Reviews
          </button>
        </header>

        <p className="status-note">
          {recipeSettings.units} · Servings {recipeSettings.servings} · {recipeSettings.tasteProfile}
        </p>

        <section className="detail-section">
          <h2>Ingredients</h2>
          <div className="detail-list">
            {recipe.ingredients.map((ingredient) => (
              <div key={`${recipe.id}-${ingredient.name}`} className="detail-list__row">
                <div className="detail-list__label">
                  <span>{substitutions[ingredient.name] ?? ingredient.name}</span>
                  <small>{ingredient.amount}</small>
                </div>
                <button
                  type="button"
                  className="swap-button"
                  aria-label={`Substitute ${ingredient.name}`}
                  onClick={() => {
                    const firstOption = substitutionsFor(ingredient.name)[0]
                    setSubstituteTarget(ingredient.name)
                    setSubstituteSelected(firstOption?.label ?? '')
                  }}
                >
                  <SwapIcon />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="detail-section">
          <h2>Equipment</h2>
          <div className="detail-list">
            {recipe.requiredEquipment.map((item) => (
              <div key={item} className="detail-list__row">
                <span>{substitutions[item] ?? item}</span>
                <button
                  type="button"
                  className="swap-button"
                  aria-label={`Substitute ${item}`}
                  onClick={() => {
                    const firstOption = substitutionsFor(item)[0]
                    setSubstituteTarget(item)
                    setSubstituteSelected(firstOption?.label ?? '')
                  }}
                >
                  <SwapIcon />
                </button>
              </div>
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
            <p>{recipe.tip}</p>
          </div>
        </section>

        <section className="detail-section">
          <div className="detail-section__heading">
            <h2>Reviews</h2>
            <button type="button" className="inline-link" onClick={() => navigate(`/recipes/${recipe.id}/reviews/new`)}>
              Add +
            </button>
          </div>
          {reviews.length === 0 ? (
            <p className="empty-state">No reviews yet. Be the first to rate this recipe.</p>
          ) : (
            <div className="review-list">
              {reviewsToRender.map((review) => (
                <article key={review.id} className="review-card">
                  <header>
                    <strong>{review.author}</strong>
                    <span>{timeAgoLabel(review.createdAt)}</span>
                  </header>
                  <p className="review-rating">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</p>
                  <p>{review.text}</p>
                  {review.photos.length > 0 ? (
                    <div className="review-card__photos">
                      {review.photos.map((photo, index) => (
                        <img key={`${review.id}-photo-${index}`} src={photo} alt="" loading="lazy" />
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
              {reviews.length > 3 && !showAllReviews ? (
                <button type="button" className="inline-link inline-link--block" onClick={() => setShowAllReviews(true)}>
                  See all reviews
                </button>
              ) : null}
            </div>
          )}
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

      {settingsOpen ? (
        <div className="sheet-layer" role="dialog" aria-modal="true" aria-label="Recipe settings">
          <button type="button" className="sheet-backdrop" aria-label="Close settings" onClick={() => setSettingsOpen(false)} />
          <div className="bottom-sheet">
            <div className="sheet-handle" />
            <div className="sheet-title-row">
              <h2>Recipe Settings</h2>
              <button type="button" className="icon-button" aria-label="Close" onClick={() => setSettingsOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <section className="sheet-fieldset">
              <span className="eyebrow">Measurement Units</span>
              <div className="filter-grid">
                {(['Metric (ml, g)', 'Imperial (oz, cups)'] as UnitPreference[]).map((item) => (
                  <label key={item} className="filter-choice">
                    <input
                      type="radio"
                      name="units"
                      checked={settingsDraft.units === item}
                      onChange={() => setSettingsDraft((current) => ({ ...current, units: item }))}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="sheet-fieldset">
              <span className="eyebrow">Default Servings</span>
              <div className="servings-row">
                <button
                  type="button"
                  className="icon-button icon-button--soft"
                  aria-label="Decrease servings"
                  onClick={() =>
                    setSettingsDraft((current) => ({
                      ...current,
                      servings: Math.max(1, current.servings - 1),
                    }))
                  }
                >
                  <MinusIcon />
                </button>
                <strong>{settingsDraft.servings}</strong>
                <button
                  type="button"
                  className="icon-button icon-button--soft"
                  aria-label="Increase servings"
                  onClick={() =>
                    setSettingsDraft((current) => ({
                      ...current,
                      servings: Math.min(8, current.servings + 1),
                    }))
                  }
                >
                  <PlusIcon />
                </button>
              </div>
            </section>

            <section className="sheet-fieldset">
              <span className="eyebrow">Taste Profile</span>
              <div className="chip-row filter-chip-row">
                {(['Balanced', 'Sweeter', 'Bolder'] as TasteProfile[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`chip${settingsDraft.tasteProfile === item ? ' is-active' : ''}`}
                    onClick={() => setSettingsDraft((current) => ({ ...current, tasteProfile: item }))}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </section>

            <div className="sheet-actions">
              <button
                type="button"
                className="detail-footer__secondary"
                onClick={() => setSettingsDraft(DEFAULT_RECIPE_SETTINGS)}
              >
                Reset
              </button>
              <button
                type="button"
                className="detail-footer__primary"
                onClick={() => {
                  setRecipeSettings(settingsDraft)
                  setSettingsOpen(false)
                }}
              >
                Apply Settings
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {substituteTarget ? (
        <div className="sheet-layer" role="dialog" aria-modal="true" aria-label="Ingredient substitution">
          <button type="button" className="sheet-backdrop" aria-label="Close substitution" onClick={() => setSubstituteTarget(null)} />
          <div className="bottom-sheet">
            <div className="sheet-handle" />
            <h2>Substitute for: {substituteTarget}</h2>
            <p className="sheet-subtext">You do not have this item. Here are alternatives:</p>
            <div className="substitute-list">
              {substitutionsFor(substituteTarget).map((option) => (
                <label key={option.label} className="substitute-option">
                  <div>
                    <span className={`quality-badge${option.quality === 'Best Match' ? ' is-best' : ''}`}>
                      {option.quality}
                    </span>
                    <strong>{option.label}</strong>
                    <small>{option.note}</small>
                  </div>
                  <input
                    type="radio"
                    checked={substituteSelected === option.label}
                    onChange={() => setSubstituteSelected(option.label)}
                  />
                </label>
              ))}
            </div>
            <div className="sheet-actions">
              <button type="button" className="detail-footer__secondary" onClick={() => setSubstituteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="detail-footer__primary"
                onClick={() => {
                  if (!substituteSelected) return
                  setSubstitutions((current) => ({
                    ...current,
                    [substituteTarget]: substituteSelected,
                  }))
                  setSubstituteTarget(null)
                }}
              >
                Use Selected
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function AddReviewPage() {
  const navigate = useNavigate()
  const { recipeId } = useParams()
  const { addRecipeReview, recipes, recipesLoading } = useCurate()
  const [rating, setRating] = useState(0)
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([])
  const [text, setText] = useState('')
  const addPhotosInputRef = useRef<HTMLInputElement | null>(null)
  const replacePhotosInputRef = useRef<HTMLInputElement | null>(null)

  const recipeIndex = useMemo(() => recipes.findIndex((item) => item.id === recipeId), [recipeId, recipes])
  const recipe = recipeIndex >= 0 ? recipes[recipeIndex] : null

  if (!recipe && recipesLoading) {
    return <ScreenMessage message="Loading review form…" />
  }

  if (!recipe) {
    return <Navigate to="/recipes" replace />
  }

  const readImageFile = (file: File) =>
    new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => {
        resolve(typeof reader.result === 'string' ? reader.result : '')
      }
      reader.onerror = () => resolve('')
      reader.readAsDataURL(file)
    })

  const onPhotoUpload = async (event: ChangeEvent<HTMLInputElement>, mode: 'append' | 'replace') => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    const nextPhotos = (await Promise.all(files.map((file) => readImageFile(file)))).filter(Boolean)
    if (nextPhotos.length === 0) return

    setReviewPhotos((current) => (mode === 'replace' ? nextPhotos : [...current, ...nextPhotos]))
  }

  return (
    <section className="screen-scroll">
      <header className="page-header">
        <button type="button" className="icon-button" aria-label="Close add review" onClick={() => navigate(`/recipes/${recipe.id}`)}>
          <CloseIcon />
        </button>
        <h1 className="page-title">Add Review</h1>
        <span style={{ width: 36 }} />
      </header>

      <div className="detail-content">
        <article className="recommendation-card">
          <img src={recipeImage(recipe, recipeIndex)} alt={recipe.name} />
          <div>
            <strong>{recipe.name}</strong>
            <span>{difficultyLabel(recipe.difficulty)} · {formatMinutes(recipe.minutes)}</span>
          </div>
        </article>

        <section className="detail-section">
          <h2>Tap to rate</h2>
          <div className="rating-picker">
            {Array.from({ length: 5 }, (_, index) => {
              const value = index + 1
              return (
                <button key={value} type="button" className={`star-button${rating >= value ? ' is-active' : ''}`} onClick={() => setRating(value)}>
                  ★
                </button>
              )
            })}
          </div>
        </section>

        <section className="detail-section">
          <h2>Share your thoughts</h2>
          <label className="sheet-field">
            <textarea
              rows={6}
              className="review-textarea"
              placeholder="Share your thoughts on this recipe..."
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </label>
        </section>

        <section className="detail-section">
          <h2>Add Photo</h2>
          {reviewPhotos.length === 0 ? (
            <div className="upload-placeholder review-photo-placeholder" role="presentation">
              <CameraIcon />
              <strong>Add a review photo</strong>
              <small>Select from camera roll or capture now</small>
            </div>
          ) : (
            <div className="review-photo-preview-list">
              {reviewPhotos.map((photo, index) => (
                <figure key={`${photo}-${index}`} className="review-photo-preview">
                  <img src={photo} alt="" />
                  <button
                    type="button"
                    className="review-photo-remove"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => setReviewPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}
                  >
                    <CloseIcon />
                  </button>
                </figure>
              ))}
            </div>
          )}

          <div className="review-photo-actions">
            <button type="button" className="detail-footer__secondary" onClick={() => addPhotosInputRef.current?.click()}>
              <CameraIcon />
              {reviewPhotos.length === 0 ? 'Add Photo' : 'Add More'}
            </button>
            {reviewPhotos.length > 0 ? (
              <button type="button" className="detail-footer__secondary" onClick={() => replacePhotosInputRef.current?.click()}>
                Replace
              </button>
            ) : null}
          </div>
          <input
            ref={addPhotosInputRef}
            type="file"
            className="sr-only"
            accept="image/*"
            capture="environment"
            multiple
            onChange={(event) => {
              void onPhotoUpload(event, 'append')
            }}
          />
          <input
            ref={replacePhotosInputRef}
            type="file"
            className="sr-only"
            accept="image/*"
            capture="environment"
            multiple
            onChange={(event) => {
              void onPhotoUpload(event, 'replace')
            }}
          />
        </section>
      </div>

      <div className="detail-footer">
        <button
          type="button"
          className="detail-footer__primary"
          onClick={() => {
            if (!rating || !text.trim()) return
            addRecipeReview(recipe.id, rating, text.trim(), reviewPhotos)
            navigate(`/recipes/${recipe.id}`)
          }}
        >
          Post Review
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
          {recipe.ingredients.slice(0, 3).map((ingredient) => (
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
          <p>{recipe.tip}</p>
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
        <div className="create-grid">
          <button type="button" className="create-tile" onClick={() => navigate('/recipes')}>
            <RecipeIcon className="create-tile__icon" />
            <span>Recipe</span>
          </button>
          <button type="button" className="create-tile" onClick={() => navigate('/create/post/upload')}>
            <PostIcon className="create-tile__icon" />
            <span>Post</span>
          </button>
          <button type="button" className="create-tile" onClick={() => navigate('/create/story')}>
            <SparkIcon className="create-tile__icon" />
            <span>Story</span>
          </button>
          <button type="button" className="create-tile" onClick={() => navigate('/create/review')}>
            <StarIcon className="create-tile__icon" />
            <span>Review</span>
          </button>
        </div>
      </div>
    </section>
  )
}

function CreatePostUploadPage() {
  const navigate = useNavigate()
  const { createPostDraft, setCreatePostDraft } = useCurate()

  const onImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      if (!result) return
      setCreatePostDraft((current) => ({
        ...current,
        image: result,
      }))
    }
    reader.readAsDataURL(file)
  }

  return (
    <section className="screen-scroll create-post-screen">
      <header className="create-post-header">
        <button type="button" className="icon-button" aria-label="Close post creator" onClick={() => navigate('/create')}>
          <CloseIcon />
        </button>
        <h1 className="page-title">New Post</h1>
        <button type="button" className="create-post-header__action" onClick={() => navigate('/create/post/details')}>
          Next
        </button>
      </header>

      <div className="create-post-upload-preview">
        <img src={createPostDraft.image} alt="Post preview" />
      </div>

      <div className="create-post-edit-row">
        <button type="button" className="icon-button icon-button--soft" aria-label="Crop image">
          <CropIcon />
        </button>
        <button type="button" className="icon-button icon-button--soft" aria-label="Add filter">
          <FilterIcon />
        </button>
        <button type="button" className="icon-button icon-button--soft" aria-label="Adjust image">
          <AdjustIcon />
        </button>
      </div>

      <div className="create-post-gallery">
        {CREATE_POST_GALLERY_IMAGES.map((image) => (
          <button
            key={image}
            type="button"
            className={`create-post-thumb${createPostDraft.image === image ? ' is-active' : ''}`}
            onClick={() =>
              setCreatePostDraft((current) => ({
                ...current,
                image,
              }))
            }
            aria-pressed={createPostDraft.image === image}
          >
            <img src={image} alt="" />
          </button>
        ))}
        <label className="create-post-thumb create-post-thumb--camera" aria-label="Upload from camera">
          <CameraIcon />
          <input type="file" accept="image/*" capture="environment" onChange={onImageUpload} />
        </label>
      </div>
    </section>
  )
}

function CreatePostDetailsPage() {
  const navigate = useNavigate()
  const { createPostDraft, recipes, setCreatePostDraft } = useCurate()
  const selectedRecipe = createPostDraft.recipeId ? recipes.find((recipe) => recipe.id === createPostDraft.recipeId) ?? null : null

  return (
    <section className="screen-scroll create-post-screen">
      <header className="create-post-header">
        <button type="button" className="icon-button" aria-label="Go back" onClick={() => navigate('/create/post/upload')}>
          <ArrowLeftIcon />
        </button>
        <h1 className="page-title">New Post</h1>
        <button type="button" className="create-post-header__action" onClick={() => navigate('/create/post/preview')}>
          Done
        </button>
      </header>

      <div className="create-post-details-form">
        <div className="create-post-caption-row">
          <img src={createPostDraft.image} alt="Selected post" />
          <label className="create-post-caption-field">
            <span className="sr-only">Caption</span>
            <textarea
              rows={4}
              placeholder="Write a caption..."
              value={createPostDraft.caption}
              onChange={(event) =>
                setCreatePostDraft((current) => ({
                  ...current,
                  caption: event.target.value,
                }))
              }
            />
          </label>
        </div>

        <label className="create-post-select-row">
          <span>Recipe Used</span>
          <select
            value={createPostDraft.recipeId}
            onChange={(event) =>
              setCreatePostDraft((current) => ({
                ...current,
                recipeId: event.target.value,
              }))
            }
          >
            <option value="">None</option>
            {recipes.map((recipe) => (
              <option key={recipe.id} value={recipe.id}>
                {recipe.name}
              </option>
            ))}
          </select>
        </label>

        <label className="create-post-toggle-row">
          <span>Tag Location</span>
          <input
            type="checkbox"
            checked={createPostDraft.tagLocation}
            onChange={(event) =>
              setCreatePostDraft((current) => ({
                ...current,
                tagLocation: event.target.checked,
              }))
            }
          />
        </label>

        <label className="create-post-toggle-row">
          <span>Share to Story</span>
          <input
            type="checkbox"
            checked={createPostDraft.shareToStory}
            onChange={(event) =>
              setCreatePostDraft((current) => ({
                ...current,
                shareToStory: event.target.checked,
              }))
            }
          />
        </label>

        <section className="create-post-preview-snippet">
          <h2>Preview</h2>
          <article className="feed-card">
            <header className="feed-card__header">
              <div className="mini-avatar">AB</div>
              <span>alex_brews</span>
            </header>
            <img className="feed-card__image" src={createPostDraft.image} alt="Post draft preview" />
            <div className="feed-card__actions">
              <HeartIcon className="action-icon" />
              <CommentIcon className="action-icon" />
              <ShareIcon className="action-icon" />
            </div>
            <p className="feed-card__caption">
              <strong>alex_brews</strong> {createPostDraft.caption || 'Your caption will appear here.'}
            </p>
            {selectedRecipe ? <button className="post-recipe-tag">{selectedRecipe.name}</button> : null}
          </article>
        </section>
      </div>
    </section>
  )
}

function CreatePostPreviewPage() {
  const navigate = useNavigate()
  const { createPostDraft, publishCreatePostDraft, recipes } = useCurate()
  const [note, setNote] = useState('')
  const selectedRecipe = createPostDraft.recipeId ? recipes.find((recipe) => recipe.id === createPostDraft.recipeId) ?? null : null

  return (
    <section className="screen-scroll create-post-screen">
      <header className="create-post-header create-post-header--center">
        <button type="button" className="icon-button" aria-label="Go back" onClick={() => navigate('/create/post/details')}>
          <ArrowLeftIcon />
        </button>
        <h1 className="page-title">Preview</h1>
        <span className="create-post-header__spacer" />
      </header>

      <div className="create-post-preview-body">
        <article className="feed-card">
          <header className="feed-card__header">
            <div className="mini-avatar">AB</div>
            <span>alex_brews</span>
          </header>
          <img className="feed-card__image" src={createPostDraft.image} alt="Post preview" />
          <div className="feed-card__actions">
            <HeartIcon className="action-icon" />
            <CommentIcon className="action-icon" />
            <ShareIcon className="action-icon" />
          </div>
          <p className="feed-card__caption">
            <strong>alex_brews</strong> {createPostDraft.caption || 'Fresh pour before class.'}
          </p>
          {selectedRecipe ? <button className="post-recipe-tag">{selectedRecipe.name}</button> : null}
        </article>

        <div className="create-post-meta-chips">
          {createPostDraft.tagLocation ? <span>Location tagged</span> : null}
          {createPostDraft.shareToStory ? <span>Will share to story</span> : null}
        </div>

        {note ? <p className="status-note">{note}</p> : null}
      </div>

      <div className="detail-footer create-post-preview-footer">
        <button
          type="button"
          className="detail-footer__primary"
          onClick={() => {
            const postId = publishCreatePostDraft()
            if (!postId) {
              setNote('Add an image before posting.')
              return
            }
            navigate(`/posts/${postId}`)
          }}
        >
          Post
        </button>
      </div>

      <button type="button" className="inline-link inline-link--block create-post-edit-link" onClick={() => navigate('/create/post/details')}>
        Edit
      </button>
    </section>
  )
}

function CreateStoryPage() {
  const navigate = useNavigate()
  const { addStory } = useCurate()
  const [storyImage, setStoryImage] = useState<string>(CREATE_POST_GALLERY_IMAGES[0])
  const [caption, setCaption] = useState('')

  const onImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      if (!result) return
      setStoryImage(result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <section className="screen-scroll create-post-screen">
      <header className="create-post-header">
        <button type="button" className="icon-button" aria-label="Close story creator" onClick={() => navigate('/create')}>
          <CloseIcon />
        </button>
        <h1 className="page-title">New Story</h1>
        <button
          type="button"
          className="create-post-header__action"
          onClick={() => {
            addStory(storyImage, caption)
            navigate('/')
          }}
        >
          Share
        </button>
      </header>

      <div className="create-post-upload-preview create-story-preview">
        <img src={storyImage} alt="Story preview" />
      </div>

      <div className="create-post-gallery">
        {CREATE_POST_GALLERY_IMAGES.map((image) => (
          <button
            key={image}
            type="button"
            className={`create-post-thumb${storyImage === image ? ' is-active' : ''}`}
            onClick={() => setStoryImage(image)}
            aria-pressed={storyImage === image}
          >
            <img src={image} alt="" />
          </button>
        ))}
        <label className="create-post-thumb create-post-thumb--camera" aria-label="Upload story image">
          <CameraIcon />
          <input type="file" accept="image/*" capture="environment" onChange={onImageUpload} />
        </label>
      </div>

      <div className="create-post-details-form">
        <label className="create-post-caption-field">
          <span className="sr-only">Story caption</span>
          <textarea
            rows={3}
            placeholder="Add a short story caption..."
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
          />
        </label>
      </div>
    </section>
  )
}

function CreateReviewEntryPage() {
  const navigate = useNavigate()
  const { recipes, recipesLoading } = useCurate()
  const [query, setQuery] = useState('')

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return recipes
    return recipes.filter((recipe) => {
      return (
        recipe.name.toLowerCase().includes(q) ||
        recipe.description.toLowerCase().includes(q) ||
        recipe.type.toLowerCase().includes(q)
      )
    })
  }, [query, recipes])

  return (
    <section className="screen-scroll create-post-screen">
      <header className="create-post-header create-post-header--center">
        <button type="button" className="icon-button" aria-label="Close review creator" onClick={() => navigate('/create')}>
          <CloseIcon />
        </button>
        <h1 className="page-title">Choose Recipe</h1>
        <span className="create-post-header__spacer" />
      </header>

      <div className="search-row">
        <label className="search-field">
          <SearchIcon className="search-field__icon" />
          <input
            aria-label="Search recipes for review"
            placeholder="Search recipes..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {recipesLoading ? <p className="loading-state">Loading recipes…</p> : null}

      <div className="create-review-list">
        {filteredRecipes.map((recipe, index) => (
          <button
            key={recipe.id}
            type="button"
            className="recommendation-card create-review-card"
            onClick={() => navigate(`/recipes/${recipe.id}/reviews/new`)}
          >
            <img src={recipeImage(recipe, index)} alt={recipe.name} />
            <div>
              <strong>{recipe.name}</strong>
              <span>
                {difficultyLabel(recipe.difficulty)} · {formatMinutes(recipe.minutes)}
              </span>
            </div>
          </button>
        ))}
      </div>

      {!recipesLoading && filteredRecipes.length === 0 ? (
        <p className="empty-state">No recipes match that search.</p>
      ) : null}
    </section>
  )
}

function MyCafePage() {
  const navigate = useNavigate()
  const { equipment, ingredients, recipes } = useCurate()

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

  return (
    <section className="screen-scroll">
      <header className="page-header">
        <div className="title-with-icon">
          <h1 className="page-title">My Cafe</h1>
          <span className="icon-badge">
            <InfoIcon />
          </span>
        </div>
        <button type="button" className="icon-button" aria-label="Edit my cafe" onClick={() => navigate('/my-cafe/add/equipment')}>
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
          <button type="button" className="inventory-card inventory-card--add" onClick={() => navigate('/my-cafe/add/equipment')}>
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
          <button type="button" className="inventory-card inventory-card--add" onClick={() => navigate('/my-cafe/add/ingredient')}>
            <PlusIcon />
            <span>Add</span>
          </button>
        </div>
      </div>

      <section className="detail-section">
        <h2>What can I make now?</h2>
        {canMakeNow.length === 0 ? (
          <p className="empty-state">Add more equipment to unlock personalized recommendations.</p>
        ) : (
          <div className="recommendation-list">
            {canMakeNow.map((recipe, index) => (
              <Link key={recipe.id} to={`/recipes/${recipe.id}`} className="recommendation-card">
                <img src={recipeImage(recipe, index)} alt={recipe.name} />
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

    </section>
  )
}

function AddInventoryPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { mode } = useParams<{ mode: string }>()
  const { equipment, ingredients, recipes, setEquipment, setIngredients } = useCurate()

  const inventoryMode = isInventoryMode(mode) ? mode : null
  const currentInventory = inventoryMode === 'ingredient' ? ingredients : equipment

  const inventoryNames = useMemo(() => uniqueInventoryNames(currentInventory.map((item) => item.name)), [currentInventory])
  const routeState = useMemo(() => readAddInventoryRouteState(location.state), [location.state])
  const [selectedNames, setSelectedNames] = useState<string[]>(() => routeState.selectedNames ?? inventoryNames)
  const [searchQuery, setSearchQuery] = useState(() => routeState.searchQuery ?? '')
  const customItems = useMemo(() => routeState.customItems ?? [], [routeState.customItems])

  const recipeOptions = useMemo(() => {
    if (!inventoryMode) return []
    if (inventoryMode === 'equipment') return uniqueInventoryNames(recipes.flatMap((recipe) => recipe.requiredEquipment))
    return uniqueInventoryNames(recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredient.name)))
  }, [inventoryMode, recipes])

  const customOptions = useMemo(() => {
    if (!inventoryMode) return []
    return customItems.filter((item) => item.type === inventoryMode).map((item) => item.name)
  }, [customItems, inventoryMode])

  const selectableNames = useMemo(() => {
    if (!inventoryMode) return []
    return uniqueInventoryNames([
      ...inventoryNames,
      ...INVENTORY_BASE_OPTIONS[inventoryMode],
      ...recipeOptions,
      ...customOptions,
      ...selectedNames,
    ])
  }, [customOptions, inventoryMode, inventoryNames, recipeOptions, selectedNames])

  const selectedKeys = useMemo(
    () => new Set(selectedNames.map((name) => normalizeInventoryName(name))),
    [selectedNames],
  )
  const filteredNames = useMemo(() => {
    const normalizedQuery = normalizeInventoryName(searchQuery)
    if (!normalizedQuery) return selectableNames
    return selectableNames.filter((name) => normalizeInventoryName(name).includes(normalizedQuery))
  }, [searchQuery, selectableNames])

  if (!inventoryMode) return <Navigate to="/my-cafe" replace />

  const title = inventoryMode === 'equipment' ? 'Add Equipment' : 'Add Ingredient'

  const toggleSelection = (name: string) => {
    setSelectedNames((current) => {
      const key = normalizeInventoryName(name)
      const hasName = current.some((item) => normalizeInventoryName(item) === key)
      if (hasName) return current.filter((item) => normalizeInventoryName(item) !== key)
      return uniqueInventoryNames([...current, name])
    })
  }

  const done = () => {
    const dedupedNames = uniqueInventoryNames(selectedNames)
    const existingByName = new Map(currentInventory.map((item) => [normalizeInventoryName(item.name), item.id]))
    const nextItems = dedupedNames.map((name) => ({
      id: existingByName.get(normalizeInventoryName(name)) ?? crypto.randomUUID(),
      name,
    }))
    if (inventoryMode === 'equipment') setEquipment(nextItems)
    else setIngredients(nextItems)
    navigate('/my-cafe')
  }

  return (
    <section className="screen-scroll inventory-picker-screen">
      <header className="filter-header">
        <button type="button" className="icon-button" aria-label="Back to my cafe" onClick={() => navigate('/my-cafe')}>
          <ArrowLeftIcon />
        </button>
        <h1 className="page-title">{title}</h1>
        <button type="button" className="filter-reset" onClick={() => setSelectedNames(inventoryNames)}>
          Reset
        </button>
      </header>

      <div className="search-row">
        <label className="search-field" aria-label={`Search ${inventoryMode === 'equipment' ? 'equipment' : 'ingredients'}`}>
          <SearchIcon className="search-field__icon" />
          <input
            placeholder={inventoryMode === 'equipment' ? 'Search equipment' : 'Search ingredients'}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>
      </div>

      <div className="inventory-picker-count">{selectedNames.length} selected</div>

      <div className="inventory-picker-list">
        {filteredNames.length === 0 ? (
          <p className="empty-state empty-state--panel">No matching items.</p>
        ) : (
          filteredNames.map((name) => {
            const selected = selectedKeys.has(normalizeInventoryName(name))
            return (
              <button
                key={name}
                type="button"
                className="inventory-picker-item"
                aria-pressed={selected}
                onClick={() => toggleSelection(name)}
              >
                <span>{name}</span>
                <span className={`inventory-picker-item__badge${selected ? ' is-selected' : ''}`}>{selected ? 'Selected' : 'Add'}</span>
              </button>
            )
          })
        )}
      </div>

      <div className="inventory-picker-divider" />

      <div className="inventory-picker-custom-row">
        <button
          type="button"
          className="inventory-picker-custom-button"
          onClick={() =>
            navigate('/my-cafe/add/custom', {
              state: {
                customItems,
                originMode: inventoryMode,
                searchQuery,
                selectedNames,
              } satisfies AddCustomItemRouteState,
            })
          }
        >
          + Add Custom Item
        </button>
      </div>

      <footer className="detail-footer inventory-picker-footer">
        <button type="button" className="detail-footer__primary" onClick={done}>
          Done
        </button>
      </footer>
    </section>
  )
}

function AddCustomInventoryItemPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { equipment, ingredients } = useCurate()

  const routeState = useMemo(() => readAddCustomItemRouteState(location.state), [location.state])
  const originMode: InventoryMode = routeState.originMode ?? 'equipment'
  const baseSelectedNames = routeState.selectedNames ?? []
  const baseCustomItems = routeState.customItems ?? []

  const [name, setName] = useState('')
  const [type, setType] = useState<InventoryMode>(originMode)
  const [selectedTags, setSelectedTags] = useState<CustomItemTag[]>([])
  const [tagQuery, setTagQuery] = useState('')
  const [tagPickerOpen, setTagPickerOpen] = useState(false)

  const filteredTags = useMemo(() => {
    const query = normalizeInventoryName(tagQuery)
    if (!query) return CUSTOM_ITEM_TAG_OPTIONS
    return CUSTOM_ITEM_TAG_OPTIONS.filter((tag) => tag.toLowerCase().includes(query))
  }, [tagQuery])

  const close = () => {
    navigate(`/my-cafe/add/${originMode}`, {
      state: {
        customItems: baseCustomItems,
        searchQuery: routeState.searchQuery,
        selectedNames: baseSelectedNames,
      } satisfies AddInventoryRouteState,
    })
  }

  const toggleTag = (tag: CustomItemTag) => {
    setSelectedTags((current) => {
      if (current.includes(tag)) return current.filter((item) => item !== tag)
      return [...current, tag]
    })
  }

  const save = () => {
    const trimmedName = name.trim()
    if (!trimmedName) return
    const nextCustomItems = [
      ...baseCustomItems.filter(
        (item) =>
          !(item.type === type && normalizeInventoryName(item.name) === normalizeInventoryName(trimmedName)),
      ),
      {
        id: crypto.randomUUID(),
        name: trimmedName,
        tags: selectedTags,
        type,
      },
    ]
    const nextSelectedNames =
      type === originMode
        ? uniqueInventoryNames([...baseSelectedNames, trimmedName])
        : uniqueInventoryNames([
            ...(type === 'equipment' ? equipment.map((item) => item.name) : ingredients.map((item) => item.name)),
            trimmedName,
          ])

    navigate(`/my-cafe/add/${type}`, {
      replace: true,
      state: {
        customItems: nextCustomItems,
        searchQuery: type === originMode ? routeState.searchQuery : undefined,
        selectedNames: nextSelectedNames,
      } satisfies AddInventoryRouteState,
    })
  }

  return (
    <section className="screen-scroll custom-item-screen">
      <header className="filter-header">
        <button type="button" className="icon-button" aria-label="Back to add items" onClick={close}>
          <ArrowLeftIcon />
        </button>
        <h1 className="page-title">Add Custom Item</h1>
        <span aria-hidden="true" />
      </header>

      <div className="custom-item-form">
        <label className="custom-item-field">
          <span>Name</span>
          <input placeholder="e.g. Vanilla powder" value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <div className="custom-item-field">
          <span>Type</span>
          <div className="type-toggle">
            <button type="button" className={type === 'equipment' ? 'is-active' : ''} onClick={() => setType('equipment')}>
              Equipment
            </button>
            <button type="button" className={type === 'ingredient' ? 'is-active' : ''} onClick={() => setType('ingredient')}>
              Ingredient
            </button>
          </div>
        </div>

        <div className="custom-item-field">
          <span>Image</span>
          <div className="upload-placeholder" role="presentation">
            <PostIcon />
            <strong>Upload Item Image</strong>
            <small>Placeholder only in this prototype</small>
          </div>
        </div>

        <div className="custom-item-field">
          <span>Tags</span>
          <div className="custom-tags-row">
            {selectedTags.map((tag) => (
              <button key={tag} type="button" className="custom-tag-pill" onClick={() => toggleTag(tag)}>
                {tag}
              </button>
            ))}
            <button type="button" className="custom-tag-add" onClick={() => setTagPickerOpen(true)}>
              + Add Tag
            </button>
          </div>
        </div>
      </div>

      <footer className="detail-footer">
        <button type="button" className="detail-footer__primary" onClick={save} disabled={!name.trim()}>
          Save Item
        </button>
      </footer>

      {tagPickerOpen ? (
        <div className="sheet-layer" role="dialog" aria-modal="true" aria-labelledby="tag-picker-title">
          <button type="button" className="sheet-backdrop" aria-label="Close tag picker" onClick={() => setTagPickerOpen(false)} />
          <div className="bottom-sheet tag-picker-sheet">
            <div className="sheet-handle" />
            <h2 id="tag-picker-title">Select Tags</h2>
            <label className="search-field" aria-label="Search tags">
              <SearchIcon className="search-field__icon" />
              <input placeholder="Search tags" value={tagQuery} onChange={(event) => setTagQuery(event.target.value)} />
            </label>
            <div className="tag-picker-list">
              {filteredTags.map((tag) => {
                const selected = selectedTags.includes(tag)
                return (
                  <button key={tag} type="button" className="tag-picker-item" onClick={() => toggleTag(tag)}>
                    <span>{tag}</span>
                    <span className={`inventory-picker-item__badge${selected ? ' is-selected' : ''}`}>{selected ? 'Selected' : 'Add'}</span>
                  </button>
                )
              })}
            </div>
            <div className="sheet-actions">
              <button type="button" className="detail-footer__primary" onClick={() => setTagPickerOpen(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function ProfilePage() {
  const {
    profileBio,
    profileDisplayName,
    profileSettings,
    recipes,
    savedRecipeIds,
    setProfileBio,
    setProfileDisplayName,
    setProfileSettings,
    userId,
  } = useCurate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [note, setNote] = useState('')
  const [editProfileOpen, setEditProfileOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [displayNameDraft, setDisplayNameDraft] = useState(profileDisplayName)
  const [bioDraft, setBioDraft] = useState(profileBio)
  const [settingsDraft, setSettingsDraft] = useState<UserProfileSettings>(profileSettings)

  const rawTab = searchParams.get('tab')
  const activeTab: ProfileTab =
    rawTab === 'bookmark' || rawTab === 'star' || rawTab === 'grid' ? rawTab : 'grid'

  const bookmarkedRecipes = useMemo(() => recipes.filter((recipe) => savedRecipeIds.has(recipe.id)), [recipes, savedRecipeIds])

  const setTab = (tab: ProfileTab) => {
    if (tab === 'grid') setSearchParams({}, { replace: true })
    else setSearchParams({ tab }, { replace: true })
  }

  const saveProfileEdits = () => {
    const nextDisplayName = displayNameDraft.trim()
    if (!nextDisplayName) {
      setNote('Display name cannot be empty.')
      return
    }
    setProfileDisplayName(nextDisplayName)
    setProfileBio(bioDraft.trim().slice(0, 180))
    setEditProfileOpen(false)
    setNote('Profile updated.')
  }

  const saveSettings = () => {
    setProfileSettings(settingsDraft)
    setSettingsOpen(false)
    setNote('Settings saved.')
  }

  return (
    <section className="screen-scroll">
      <header className="page-header page-header--compact">
        <h1 className="profile-handle">{formatHandle(userId)}</h1>
        <button
          type="button"
          className="icon-button"
          aria-label="Profile settings"
          onClick={() => {
            setSettingsDraft(profileSettings)
            setSettingsOpen(true)
            setNote('')
          }}
        >
          <SettingsIcon />
        </button>
      </header>

      {note ? <p className="status-note">{note}</p> : null}

      <section className="profile-top">
        <div className="profile-top__row">
          <div className="profile-avatar">{initialsFromDisplayName(profileDisplayName)}</div>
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
        <button
          type="button"
          className="outline-button"
          onClick={() => {
            setDisplayNameDraft(profileDisplayName)
            setBioDraft(profileBio)
            setEditProfileOpen(true)
            setNote('')
          }}
        >
          Edit Profile
        </button>
        <p className="profile-name">{profileDisplayName}</p>
        <p className="profile-bio">{profileBio || 'Add a short bio to tell people what you brew.'}</p>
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
                <img src={recipeImage(recipe, index)} alt={recipe.name} />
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

      {editProfileOpen ? (
        <div className="sheet-layer" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title">
          <button
            type="button"
            className="sheet-backdrop"
            aria-label="Close edit profile"
            onClick={() => setEditProfileOpen(false)}
          />
          <div className="bottom-sheet profile-sheet">
            <div className="sheet-title-row">
              <h2 id="edit-profile-title">Edit Profile</h2>
              <button type="button" className="icon-button" aria-label="Close edit profile" onClick={() => setEditProfileOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <label className="sheet-field">
              <span>Display name</span>
              <input
                placeholder="Display name"
                value={displayNameDraft}
                maxLength={40}
                onChange={(event) => setDisplayNameDraft(event.target.value)}
              />
            </label>
            <label className="sheet-field">
              <span>Bio</span>
              <textarea
                className="profile-edit-textarea"
                rows={4}
                maxLength={180}
                placeholder="Tell people what you brew..."
                value={bioDraft}
                onChange={(event) => setBioDraft(event.target.value)}
              />
            </label>
            <p className="sheet-subtext">{bioDraft.length}/180 characters</p>
            <div className="sheet-actions">
              <button type="button" className="detail-footer__secondary" onClick={() => setEditProfileOpen(false)}>
                Cancel
              </button>
              <button type="button" className="detail-footer__primary" onClick={saveProfileEdits}>
                Save
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {settingsOpen ? (
        <div className="sheet-layer" role="dialog" aria-modal="true" aria-labelledby="profile-settings-title">
          <button
            type="button"
            className="sheet-backdrop"
            aria-label="Close profile settings"
            onClick={() => setSettingsOpen(false)}
          />
          <div className="bottom-sheet profile-sheet">
            <div className="sheet-title-row">
              <h2 id="profile-settings-title">Profile Settings</h2>
              <button type="button" className="icon-button" aria-label="Close profile settings" onClick={() => setSettingsOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <label className="create-post-toggle-row profile-settings-row">
              <span>Private account</span>
              <input
                type="checkbox"
                checked={settingsDraft.privateAccount}
                onChange={(event) =>
                  setSettingsDraft((current) => ({
                    ...current,
                    privateAccount: event.target.checked,
                  }))
                }
              />
            </label>
            <label className="create-post-toggle-row profile-settings-row">
              <span>Push notifications</span>
              <input
                type="checkbox"
                checked={settingsDraft.pushNotifications}
                onChange={(event) =>
                  setSettingsDraft((current) => ({
                    ...current,
                    pushNotifications: event.target.checked,
                  }))
                }
              />
            </label>
            <p className="sheet-subtext">
              {settingsDraft.privateAccount
                ? 'Only approved followers can view your posts.'
                : 'Your profile is visible to everyone on Curate.'}
            </p>
            <div className="sheet-actions">
              <button type="button" className="detail-footer__secondary" onClick={() => setSettingsOpen(false)}>
                Cancel
              </button>
              <button type="button" className="detail-footer__primary" onClick={saveSettings}>
                Save
              </button>
            </div>
          </div>
        </div>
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
  const [recipeSearchQuery, setRecipeSearchQuery] = useState('')
  const [recipeCategory, setRecipeCategory] = useState<CategoryFilter>('All')
  const [recipeAdvancedFilters, setRecipeAdvancedFilters] = useState<RecipeAdvancedFilters>(DEFAULT_RECIPE_ADVANCED_FILTERS)
  const [recipeSettings, setRecipeSettings] = useState<RecipeSettings>(DEFAULT_RECIPE_SETTINGS)
  const [recipeReviews, setRecipeReviews] = useState<Record<string, RecipeReview[]>>(DEFAULT_RECIPE_REVIEWS)
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>(FEED_POSTS)
  const [stories, setStories] = useState<StoryItem[]>(DEFAULT_STORIES)
  const [createPostDraft, setCreatePostDraft] = useState<CreatePostDraft>(DEFAULT_CREATE_POST_DRAFT)
  const [postComments, setPostComments] = useState<Record<string, PostComment[]>>(DEFAULT_POST_COMMENTS)
  const [equipment, setEquipment] = useState<EquipmentItem[]>([])
  const [ingredients, setIngredients] = useState<IngredientItem[]>([])
  const [profileDisplayName, setProfileDisplayName] = useState('Alex Brewster')
  const [profileBio, setProfileBio] = useState('Coffee enthusiast & home barista. Sharing my daily brews and recipes.')
  const [profileSettings, setProfileSettings] = useState<UserProfileSettings>({
    privateAccount: false,
    pushNotifications: true,
  })
  const [newEquipment, setNewEquipment] = useState('')
  const [newIngredient, setNewIngredient] = useState('')
  const didHydrateProfile = useRef(false)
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
      const profile = await loadUserProfile(uid)
      setUserId(uid)
      setEquipment(profile.equipment)
      setIngredients(profile.ingredients)
      setSavedRecipeIds(new Set(profile.savedRecipeIds))
      setProfileDisplayName(profile.displayName)
      setProfileBio(profile.bio)
      setProfileSettings(profile.settings)
      didHydrateProfile.current = true
    }

    void load()
  }, [])

  const toggleSavedRecipe = useCallback(
    (recipeId: string) => {
      setSavedRecipeIds((current) => {
        const next = new Set(current)
        if (next.has(recipeId)) next.delete(recipeId)
        else next.add(recipeId)
        void saveUserProfilePatch(userId, { savedRecipeIds: [...next] })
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

  const addRecipeReview = useCallback(
    (recipeId: string, rating: number, text: string, photos: string[] = []) => {
      setRecipeReviews((current) => {
        const next = [...(current[recipeId] ?? [])]
        next.unshift({
          author: formatHandle(userId),
          createdAt: Date.now(),
          id: crypto.randomUUID(),
          photos: [...photos],
          rating,
          text,
        })
        return {
          ...current,
          [recipeId]: next,
        }
      })
    },
    [userId],
  )

  const addPostComment = useCallback(
    (postId: string, text: string) => {
      const value = text.trim()
      if (!value) return
      setPostComments((current) => {
        const next = [...(current[postId] ?? [])]
        next.push({
          author: formatHandle(userId),
          createdAt: Date.now(),
          id: crypto.randomUUID(),
          liked: false,
          postId,
          text: value,
        })
        return {
          ...current,
          [postId]: next,
        }
      })
    },
    [userId],
  )

  const addStory = useCallback(
    (image: string, caption: string) => {
      const nextStory: StoryItem = {
        caption: caption.trim(),
        createdAt: Date.now(),
        id: `story-${crypto.randomUUID().slice(0, 8)}`,
        image,
        user: formatHandle(userId),
      }

      setStories((current) => {
        const remaining = current.filter(
          (item) => item.user.toLowerCase() !== nextStory.user.toLowerCase(),
        )
        return [nextStory, ...remaining]
      })
    },
    [userId],
  )

  const publishCreatePostDraft = useCallback(() => {
    const image = createPostDraft.image.trim()
    if (!image) return null
    const nextId = `feed-${crypto.randomUUID().slice(0, 8)}`
    const caption = createPostDraft.caption.trim()
    const selectedRecipe = recipes.find((recipe) => recipe.id === createPostDraft.recipeId) ?? null

    const nextPost: FeedPost = {
      caption: caption || 'Fresh pour before class.',
      createdAt: Date.now(),
      id: nextId,
      image,
      likes: 0,
      recipeId: selectedRecipe?.id,
      recipeTag: selectedRecipe?.name ?? 'House Favorite',
      user: formatHandle(userId),
    }

    setFeedPosts((current) => [nextPost, ...current])
    setPostComments((current) => ({
      ...current,
      [nextId]: [],
    }))
    if (createPostDraft.shareToStory) {
      setStories((current) => {
        const nextStory: StoryItem = {
          caption: caption || 'Shared from my latest post.',
          createdAt: Date.now(),
          id: `story-${crypto.randomUUID().slice(0, 8)}`,
          image,
          user: formatHandle(userId),
        }
        const remaining = current.filter(
          (item) => item.user.toLowerCase() !== nextStory.user.toLowerCase(),
        )
        return [nextStory, ...remaining]
      })
    }
    setCreatePostDraft(DEFAULT_CREATE_POST_DRAFT)
    return nextId
  }, [createPostDraft, recipes, userId])

  useEffect(() => {
    if (!didHydrateProfile.current) return
    const timeoutId = window.setTimeout(() => {
      void saveUserProfilePatch(userId, { equipment, ingredients })
    }, 300)
    return () => window.clearTimeout(timeoutId)
  }, [equipment, ingredients, userId])

  useEffect(() => {
    if (!didHydrateProfile.current) return
    const timeoutId = window.setTimeout(() => {
      void saveUserProfilePatch(userId, {
        bio: profileBio,
        displayName: profileDisplayName,
        settings: profileSettings,
      })
    }, 300)
    return () => window.clearTimeout(timeoutId)
  }, [profileBio, profileDisplayName, profileSettings, userId])

  const contextValue = useMemo<CurateContextValue>(
    () => ({
      addEquipment,
      addIngredient,
      addPostComment,
      addRecipeReview,
      addStory,
      createPostDraft,
      equipment,
      feedPosts,
      ingredients,
      newEquipment,
      newIngredient,
      postComments,
      profileBio,
      profileDisplayName,
      profileSettings,
      publishCreatePostDraft,
      recipeAdvancedFilters,
      recipeCategory,
      recipeReviews,
      recipeSearchQuery,
      recipeSettings,
      recipes,
      recipesLoading,
      savedRecipeIds,
      stories,
      setEquipment,
      setIngredients,
      setNewEquipment,
      setNewIngredient,
      setCreatePostDraft,
      setProfileBio,
      setProfileDisplayName,
      setProfileSettings,
      setRecipeAdvancedFilters,
      setRecipeCategory,
      setRecipeSearchQuery,
      setRecipeSettings,
      toggleSavedRecipe,
      userId,
    }),
    [
      addEquipment,
      addIngredient,
      addPostComment,
      addRecipeReview,
      addStory,
      createPostDraft,
      equipment,
      feedPosts,
      ingredients,
      newEquipment,
      newIngredient,
      postComments,
      profileBio,
      profileDisplayName,
      profileSettings,
      publishCreatePostDraft,
      setCreatePostDraft,
      recipeAdvancedFilters,
      recipeCategory,
      recipeReviews,
      recipeSearchQuery,
      recipeSettings,
      recipes,
      recipesLoading,
      savedRecipeIds,
      stories,
      setProfileBio,
      setProfileDisplayName,
      setProfileSettings,
      setRecipeAdvancedFilters,
      setRecipeCategory,
      setRecipeSearchQuery,
      setRecipeSettings,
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
          <Route path="create/story" element={<CreateStoryPage />} />
          <Route path="create/review" element={<CreateReviewEntryPage />} />
          <Route path="create/post/upload" element={<CreatePostUploadPage />} />
          <Route path="create/post/details" element={<CreatePostDetailsPage />} />
          <Route path="create/post/preview" element={<CreatePostPreviewPage />} />
          <Route path="my-cafe/add/:mode" element={<AddInventoryPage />} />
          <Route path="my-cafe/add/custom" element={<AddCustomInventoryItemPage />} />
          <Route path="posts/:postId" element={<PostDetailPage />} />
          <Route path="posts/:postId/comments" element={<PostCommentsPage />} />
          <Route path="recipes/filter" element={<FilterRecipesPage />} />
          <Route path="recipes/:recipeId" element={<RecipeDetailPage />} />
          <Route path="recipes/:recipeId/reviews/new" element={<AddReviewPage />} />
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

function CropIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M7.5 5.5v11a2 2 0 0 0 2 2h9" />
      <path d="M5.5 7.5h11a2 2 0 0 1 2 2v9" />
      <path d="M5.5 5.5h.01" />
    </svg>
  )
}

function AdjustIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M4.5 8h15" />
      <path d="M4.5 16h15" />
      <circle cx="9" cy="8" r="1.75" />
      <circle cx="15" cy="16" r="1.75" />
    </svg>
  )
}

function CameraIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <rect x="4.5" y="7" width="15" height="11.5" rx="2" />
      <path d="M8.5 7 10 5.5h4L15.5 7" />
      <circle cx="12" cy="12.75" r="3" />
    </svg>
  )
}

function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m6.5 9 5.5 6 5.5-6" />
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

function SwapIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M7 7.5h10" />
      <path d="m14 4.5 3 3-3 3" />
      <path d="M17 16.5H7" />
      <path d="m10 13.5-3 3 3 3" />
    </svg>
  )
}

function MinusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M5 12h14" />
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
