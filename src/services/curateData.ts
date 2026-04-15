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

export type Recipe = {
  id: string
  name: string
  type: 'Coffee' | 'Tea'
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  minutes: number
  requiredEquipment: string[]
  steps: string[]
}

export type EquipmentItem = { id: string; name: string }
export type IngredientItem = { id: string; name: string }

export type CafeState = {
  equipment: EquipmentItem[]
  ingredients: IngredientItem[]
}

export type SavedRecipesState = {
  recipeIds: string[]
}

export const defaultRecipes: Recipe[] = [
  {
    id: 'recipe-cold-brew',
    name: 'Classic Cold Brew',
    type: 'Coffee',
    description: 'Smooth and low-acid coffee brewed overnight.',
    difficulty: 'Beginner',
    minutes: 5,
    requiredEquipment: ['Mason jar', 'Filter'],
    steps: ['Add coarse grounds and water', 'Steep 12 hours', 'Strain and serve over ice'],
  },
  {
    id: 'recipe-matcha-latte',
    name: 'Oat Matcha Latte',
    type: 'Tea',
    description: 'Creamy, balanced matcha with gentle sweetness.',
    difficulty: 'Intermediate',
    minutes: 8,
    requiredEquipment: ['Bowl', 'Whisk'],
    steps: ['Sift matcha', 'Whisk with warm water', 'Steam milk and combine'],
  },
  {
    id: 'recipe-aeropress',
    name: 'Bright AeroPress',
    type: 'Coffee',
    description: 'Fast cup with clean flavor and high clarity.',
    difficulty: 'Intermediate',
    minutes: 7,
    requiredEquipment: ['AeroPress', 'Kettle'],
    steps: ['Rinse filter', 'Add medium-fine coffee', 'Press at 1:30 and dilute'],
  },
]

const LOCAL_STORAGE_KEY = 'curate_my_cafe'
const LOCAL_SAVED_RECIPES_KEY = 'curate_saved_recipes'

const RECIPE_TYPES = new Set<string>(['Coffee', 'Tea'])
const DIFFICULTIES = new Set<string>(['Beginner', 'Intermediate', 'Advanced'])

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string')
}

export function recipeFromFirestoreDoc(snapshot: QueryDocumentSnapshot): Recipe | null {
  const data = snapshot.data() as DocumentData
  const id = snapshot.id
  const name = typeof data.name === 'string' ? data.name : ''
  const type = data.type
  const description = typeof data.description === 'string' ? data.description : ''
  const difficulty = data.difficulty
  const minutes = typeof data.minutes === 'number' && Number.isFinite(data.minutes) ? data.minutes : NaN
  const requiredEquipment = data.requiredEquipment
  const steps = data.steps

  if (!name || !RECIPE_TYPES.has(type) || !DIFFICULTIES.has(difficulty) || !Number.isFinite(minutes)) {
    return null
  }
  if (!isStringArray(requiredEquipment) || !isStringArray(steps)) return null

  return {
    id,
    name,
    type: type as Recipe['type'],
    description,
    difficulty: difficulty as Recipe['difficulty'],
    minutes,
    requiredEquipment,
    steps,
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

function useLocalPersistenceForUser(userId: string): boolean {
  return !db || userId === 'guest-user'
}

export async function loadSavedRecipes(userId: string): Promise<string[]> {
  if (useLocalPersistenceForUser(userId)) return getSavedFromLocalStorage()

  try {
    const ref = doc(db!, 'users', userId, 'private', 'savedRecipes')
    const snapshot = await getDoc(ref)
    if (!snapshot.exists()) return []
    const data = snapshot.data() as SavedRecipesState
    const ids = data.recipeIds
    return Array.isArray(ids) && ids.every((x) => typeof x === 'string') ? ids : []
  } catch {
    return getSavedFromLocalStorage()
  }
}

export async function saveSavedRecipes(userId: string, recipeIds: string[]): Promise<void> {
  if (useLocalPersistenceForUser(userId)) {
    localStorage.setItem(LOCAL_SAVED_RECIPES_KEY, JSON.stringify(recipeIds))
    return
  }

  const ref = doc(db!, 'users', userId, 'private', 'savedRecipes')
  await setDoc(
    ref,
    {
      recipeIds,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

function getSavedFromLocalStorage(): string[] {
  const raw = localStorage.getItem(LOCAL_SAVED_RECIPES_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) && parsed.every((x) => typeof x === 'string') ? parsed : []
  } catch {
    return []
  }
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

export async function loadUserCafe(userId: string): Promise<CafeState> {
  if (!db) return getCafeFromLocalStorage()

  const ref = doc(db, 'users', userId, 'private', 'cafe')
  const snapshot = await getDoc(ref)
  if (!snapshot.exists()) return { equipment: [], ingredients: [] }
  const data = snapshot.data() as CafeState
  return {
    equipment: data.equipment ?? [],
    ingredients: data.ingredients ?? [],
  }
}

export async function saveUserCafe(userId: string, cafeState: CafeState): Promise<void> {
  if (!db) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cafeState))
    return
  }

  const ref = doc(db, 'users', userId, 'private', 'cafe')
  await setDoc(
    ref,
    {
      ...cafeState,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

function getCafeFromLocalStorage(): CafeState {
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
  if (!raw) return { equipment: [], ingredients: [] }
  try {
    const parsed = JSON.parse(raw) as CafeState
    return {
      equipment: parsed.equipment ?? [],
      ingredients: parsed.ingredients ?? [],
    }
  } catch {
    return { equipment: [], ingredients: [] }
  }
}
