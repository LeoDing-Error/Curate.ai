import { signInAnonymously } from 'firebase/auth'
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import { auth, db } from '../lib/firebase'

export type RecipeIngredient = {
  amount: string
  name: string
}

export type Recipe = {
  id: string
  name: string
  type: 'Coffee' | 'Tea'
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  minutes: number
  ingredients: RecipeIngredient[]
  requiredEquipment: string[]
  steps: string[]
  rating: string
  tip: string
  imageKey: string
}

export type EquipmentItem = { id: string; name: string }
export type IngredientItem = { id: string; name: string }

export type UserProfileSettings = {
  privateAccount: boolean
  pushNotifications: boolean
}

export type UserProfile = {
  equipment: EquipmentItem[]
  ingredients: IngredientItem[]
  savedRecipeIds: string[]
  displayName: string
  bio: string
  settings: UserProfileSettings
}

export const defaultRecipes: Recipe[] = [
  {
    id: 'recipe-iced-oat-latte',
    name: 'Iced Oat Latte',
    type: 'Coffee',
    description: 'Creamy iced espresso with oat milk and a smooth finish.',
    difficulty: 'Beginner',
    minutes: 10,
    ingredients: [
      { amount: '2 shots', name: 'Espresso' },
      { amount: '1 cup', name: 'Oat milk' },
      { amount: '1 cup', name: 'Ice' },
      { amount: '1 tbsp', name: 'Vanilla syrup' },
    ],
    requiredEquipment: ['Espresso Machine', 'Tall Glass', 'Milk Frother'],
    steps: [
      'Pull two shots of espresso and let cool slightly.',
      'Fill a tall glass with ice cubes.',
      'Pour oat milk over the ice until the glass is three-quarters full.',
      'Add vanilla syrup, top with espresso, and stir gently.',
    ],
    rating: '4.5',
    tip: 'Shake the oat milk well before pouring so the texture stays silky.',
    imageKey: 'browse-0',
  },
  {
    id: 'recipe-caffe-americano',
    name: 'Caffè Americano',
    type: 'Coffee',
    description: 'A balanced long espresso with a clean, warming body.',
    difficulty: 'Beginner',
    minutes: 10,
    ingredients: [
      { amount: '2 shots', name: 'Espresso' },
      { amount: '6 oz', name: 'Hot water' },
    ],
    requiredEquipment: ['Espresso Machine', 'Mug'],
    steps: [
      'Heat water just off the boil.',
      'Pull two fresh espresso shots.',
      'Pour the hot water into your mug.',
      'Top with espresso and serve immediately.',
    ],
    rating: '4.2',
    tip: 'Pour the water after the espresso so the crema stays visible.',
    imageKey: 'browse-1',
  },
  {
    id: 'recipe-chai-concentrate',
    name: 'Chai Concentrate',
    type: 'Tea',
    description: 'Spiced tea concentrate ready for quick lattes throughout the week.',
    difficulty: 'Beginner',
    minutes: 15,
    ingredients: [
      { amount: '2 cups', name: 'Black tea' },
      { amount: '1 tbsp', name: 'Chai spices' },
      { amount: '2 tbsp', name: 'Honey' },
    ],
    requiredEquipment: ['Saucepan', 'Strainer', 'Bottle'],
    steps: [
      'Add water, black tea, and chai spices to a saucepan.',
      'Bring to a gentle simmer for 8 minutes.',
      'Stir in honey and simmer for 2 more minutes.',
      'Strain, cool, and bottle the concentrate.',
    ],
    rating: '4.8',
    tip: 'Steep the spices first, then add tea to keep the concentrate smooth.',
    imageKey: 'browse-2',
  },
  {
    id: 'recipe-espresso-tonic',
    name: 'Espresso Tonic',
    type: 'Coffee',
    description: 'A bright, sparkling espresso drink with crisp tonic and citrus lift.',
    difficulty: 'Intermediate',
    minutes: 5,
    ingredients: [
      { amount: '2 shots', name: 'Espresso' },
      { amount: '4 oz', name: 'Tonic water' },
      { amount: '1 cup', name: 'Ice' },
    ],
    requiredEquipment: ['Espresso Machine', 'Tall Glass'],
    steps: [
      'Fill a tall glass with ice cubes.',
      'Add chilled tonic water.',
      'Pull a fresh double espresso.',
      'Pour the espresso gently over the tonic.',
    ],
    rating: '4.3',
    tip: 'Pour the espresso gently over the tonic to preserve the layered look.',
    imageKey: 'browse-3',
  },
  {
    id: 'recipe-cold-brew',
    name: 'Cold Brew',
    type: 'Coffee',
    description: 'Smooth and low-acid coffee brewed cold for a mellow finish.',
    difficulty: 'Intermediate',
    minutes: 720,
    ingredients: [
      { amount: '1 cup', name: 'Coarse coffee' },
      { amount: '4 cups', name: 'Cold water' },
    ],
    requiredEquipment: ['Cold Brew Pitcher', 'Coffee Grinder', 'Filter'],
    steps: [
      'Grind coffee coarse and add it to the brewer.',
      'Pour in cold water and stir until saturated.',
      'Steep in the fridge for 12 hours.',
      'Strain and serve over fresh ice.',
    ],
    rating: '4.7',
    tip: 'A paper filter after steeping gives you the cleanest cold brew finish.',
    imageKey: 'browse-4',
  },
  {
    id: 'recipe-vietnamese-coffee',
    name: 'Vietnamese Coffee',
    type: 'Coffee',
    description: 'Rich and sweet coffee layered over condensed milk.',
    difficulty: 'Beginner',
    minutes: 8,
    ingredients: [
      { amount: '2 tbsp', name: 'Ground coffee' },
      { amount: '2 tbsp', name: 'Condensed milk' },
      { amount: '4 oz', name: 'Hot water' },
    ],
    requiredEquipment: ['Phin Filter', 'Glass'],
    steps: [
      'Add condensed milk to the bottom of your glass.',
      'Load the phin with coffee and bloom with a little hot water.',
      'Fill the brewer and let the coffee drip through.',
      'Stir and serve hot or over ice.',
    ],
    rating: '4.6',
    tip: 'Let the condensed milk settle, then stir only right before serving.',
    imageKey: 'browse-5',
  },
]

const LOCAL_USER_PROFILE_KEY = 'curate_user_profile'

const RECIPE_TYPES = new Set<string>(['Coffee', 'Tea'])
const DIFFICULTIES = new Set<string>(['Beginner', 'Intermediate', 'Advanced'])

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string')
}

function isNamedItemArray(v: unknown): v is EquipmentItem[] | IngredientItem[] {
  return (
    Array.isArray(v) &&
    v.every((item) => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string')
  )
}

function isRecipeIngredients(v: unknown): v is RecipeIngredient[] {
  return (
    Array.isArray(v) &&
    v.every((item) => item && typeof item === 'object' && typeof item.amount === 'string' && typeof item.name === 'string')
  )
}

function isUserProfileSettings(v: unknown): v is UserProfileSettings {
  if (!v || typeof v !== 'object') return false
  const value = v as Record<string, unknown>
  return typeof value.privateAccount === 'boolean' && typeof value.pushNotifications === 'boolean'
}

function defaultUserProfile(): UserProfile {
  return {
    equipment: [],
    ingredients: [],
    savedRecipeIds: [],
    displayName: 'Alex Brewster',
    bio: 'Coffee enthusiast & home barista. Sharing my daily brews and recipes.',
    settings: {
      privateAccount: false,
      pushNotifications: true,
    },
  }
}

export function recipeFromFirestoreDoc(snapshot: QueryDocumentSnapshot): Recipe | null {
  const data = snapshot.data() as DocumentData
  const id = snapshot.id
  const name = typeof data.name === 'string' ? data.name : ''
  const type = data.type
  const description = typeof data.description === 'string' ? data.description : ''
  const difficulty = data.difficulty
  const minutes = typeof data.minutes === 'number' && Number.isFinite(data.minutes) ? data.minutes : NaN
  const ingredients = data.ingredients
  const requiredEquipment = data.requiredEquipment
  const steps = data.steps
  const rating = typeof data.rating === 'string' ? data.rating : ''
  const tip = typeof data.tip === 'string' ? data.tip : ''
  const imageKey = typeof data.imageKey === 'string' ? data.imageKey : ''

  if (!name || !RECIPE_TYPES.has(type) || !DIFFICULTIES.has(difficulty) || !Number.isFinite(minutes)) {
    return null
  }
  if (!isRecipeIngredients(ingredients) || !isStringArray(requiredEquipment) || !isStringArray(steps)) return null
  if (!rating || !tip || !imageKey) return null

  return {
    id,
    name,
    type: type as Recipe['type'],
    description,
    difficulty: difficulty as Recipe['difficulty'],
    minutes,
    ingredients,
    requiredEquipment,
    steps,
    rating,
    tip,
    imageKey,
  }
}

function recipesQuery() {
  if (!db) return null
  return query(collection(db, 'recipes'), orderBy('name'))
}

export async function fetchRecipes(): Promise<Recipe[]> {
  if (!db) return [...defaultRecipes]
  const q = recipesQuery()
  if (!q) return [...defaultRecipes]
  try {
    const snap = await getDocs(q)
    const list = snap.docs.map((d) => recipeFromFirestoreDoc(d)).filter((r): r is Recipe => r !== null)
    return list.length > 0 ? list : [...defaultRecipes]
  } catch {
    return [...defaultRecipes]
  }
}

export function subscribeRecipes(
  onRecipes: (recipes: Recipe[]) => void,
  onError?: () => void,
): Unsubscribe | null {
  if (!db) {
    onRecipes([...defaultRecipes])
    return null
  }
  const q = recipesQuery()
  if (!q) {
    onRecipes([...defaultRecipes])
    return null
  }
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => recipeFromFirestoreDoc(d)).filter((r): r is Recipe => r !== null)
      onRecipes(list.length > 0 ? list : [...defaultRecipes])
    },
    () => {
      onRecipes([...defaultRecipes])
      onError?.()
    },
  )
}

function shouldUseLocalPersistenceForUser(userId: string): boolean {
  return !db || userId === 'guest-user'
}

export async function loadUserProfile(userId: string): Promise<UserProfile> {
  if (shouldUseLocalPersistenceForUser(userId)) return getProfileFromLocalStorage()

  try {
    const fallback = defaultUserProfile()
    const ref = doc(db!, 'users', userId)
    const snapshot = await getDoc(ref)
    if (!snapshot.exists()) return fallback
    const data = snapshot.data() as DocumentData
    const settings = isUserProfileSettings(data.settings)
      ? data.settings
      : {
          privateAccount:
            typeof data.privateAccount === 'boolean' ? data.privateAccount : fallback.settings.privateAccount,
          pushNotifications:
            typeof data.pushNotifications === 'boolean'
              ? data.pushNotifications
              : fallback.settings.pushNotifications,
        }
    return {
      equipment: isNamedItemArray(data.equipment) ? data.equipment : [],
      ingredients: isNamedItemArray(data.ingredients) ? data.ingredients : [],
      savedRecipeIds: isStringArray(data.savedRecipeIds) ? data.savedRecipeIds : [],
      displayName:
        typeof data.displayName === 'string' && data.displayName.trim()
          ? data.displayName.trim()
          : fallback.displayName,
      bio: typeof data.bio === 'string' ? data.bio : fallback.bio,
      settings: { ...settings },
    }
  } catch {
    return getProfileFromLocalStorage()
  }
}

export async function saveUserProfilePatch(
  userId: string,
  profilePatch: Partial<Pick<UserProfile, 'equipment' | 'ingredients' | 'savedRecipeIds' | 'displayName' | 'bio' | 'settings'>>,
): Promise<void> {
  if (shouldUseLocalPersistenceForUser(userId)) {
    const current = getProfileFromLocalStorage()
    localStorage.setItem(
      LOCAL_USER_PROFILE_KEY,
      JSON.stringify({
        ...current,
        ...profilePatch,
      }),
    )
    return
  }

  const ref = doc(db!, 'users', userId)
  await setDoc(
    ref,
    {
      ...profilePatch,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export async function signInGuest(): Promise<string> {
  if (!auth) return 'guest-user'
  try {
    const credential = await signInAnonymously(auth)
    return credential.user.uid
  } catch {
    return 'guest-user'
  }
}

function getProfileFromLocalStorage(): UserProfile {
  const raw = localStorage.getItem(LOCAL_USER_PROFILE_KEY)
  if (!raw) return defaultUserProfile()
  try {
    const fallback = defaultUserProfile()
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return fallback
    const data = parsed as DocumentData
    const settings = isUserProfileSettings(data.settings)
      ? data.settings
      : {
          privateAccount:
            typeof data.privateAccount === 'boolean' ? data.privateAccount : fallback.settings.privateAccount,
          pushNotifications:
            typeof data.pushNotifications === 'boolean'
              ? data.pushNotifications
              : fallback.settings.pushNotifications,
        }
    return {
      equipment: isNamedItemArray(data.equipment) ? data.equipment : [],
      ingredients: isNamedItemArray(data.ingredients) ? data.ingredients : [],
      savedRecipeIds: isStringArray(data.savedRecipeIds) ? data.savedRecipeIds : [],
      displayName: typeof data.displayName === 'string' && data.displayName.trim() ? data.displayName.trim() : fallback.displayName,
      bio: typeof data.bio === 'string' ? data.bio : fallback.bio,
      settings: { ...settings },
    }
  } catch {
    return defaultUserProfile()
  }
}
