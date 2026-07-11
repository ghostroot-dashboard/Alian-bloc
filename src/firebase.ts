import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';

// Fallback configs in case file is absent or failed to load
let firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBfRlaOfi8RNplKEACB6wdTTupvvsCodqQ",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "planning-with-ai-5c78b.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "planning-with-ai-5c78b",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "planning-with-ai-5c78b.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "165453026362",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:165453026362:web:bb3170459fd7a6822f9103"
};

try {
  // We can try to require or import the file dynamically,
  // but to guarantee compilation we'll handle it gracefully
  const config = {
    "projectId": import.meta.env.VITE_FIREBASE_PROJECT_ID || "planning-with-ai-5c78b",
    "appId": import.meta.env.VITE_FIREBASE_APP_ID || "1:165453026362:web:bb3170459fd7a6822f9103",
    "apiKey": import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBfRlaOfi8RNplKEACB6wdTTupvvsCodqQ",
    "authDomain": import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "planning-with-ai-5c78b.firebaseapp.com",
    "storageBucket": import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "planning-with-ai-5c78b.firebasestorage.app",
    "messagingSenderId": import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "165453026362"
  };
  firebaseConfig = { ...firebaseConfig, ...config };
} catch (e) {
  console.log('Firebase config parsing fallback enabled');
}

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

// Authentication helper
export const initAnonymousAuth = async (onUserLoaded: (user: User) => void) => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      onUserLoaded(user);
    } else {
      try {
        const result = await signInAnonymously(auth);
        onUserLoaded(result.user);
      } catch (error) {
        console.error("Firebase Anonymous Auth failed, operating locally:", error);
      }
    }
  });
};

// Firestore storage persistence helpers
export const saveUserDataToFirestore = async (uid: string, data: any) => {
  try {
    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, data, { merge: true });
    // Keep localstorage synchronized as offline backup
    localStorage.setItem(`shadow_hunters_user_${uid}`, JSON.stringify(data));
    return true;
  } catch (error) {
    console.warn("Firestore save failed, falling back to LocalStorage:", error);
    localStorage.setItem(`shadow_hunters_user_${uid}`, JSON.stringify(data));
    return false;
  }
};

export const loadUserDataFromFirestore = async (uid: string): Promise<any | null> => {
  try {
    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      localStorage.setItem(`shadow_hunters_user_${uid}`, JSON.stringify(data));
      return data;
    }
  } catch (error) {
    console.warn("Firestore read failed, falling back to LocalStorage:", error);
  }
  
  // Local storage fallback
  const cached = localStorage.getItem(`shadow_hunters_user_${uid}`);
  return cached ? JSON.parse(cached) : null;
};

// Global characters collection persistence for custom additions from Admin Panel
export const saveCharacterToFirestore = async (character: any) => {
  try {
    const charDocRef = doc(db, 'characters', character.id);
    await setDoc(charDocRef, character);
    return true;
  } catch (error) {
    console.warn("Could not save custom character to Firestore:", error);
    return false;
  }
};

export const deleteCharacterFromFirestore = async (characterId: string) => {
  try {
    const charDocRef = doc(db, 'characters', characterId);
    // Dynamic delete would normally import 'deleteDoc', let's use standard setDoc empty/deleted or just handle locally
    await setDoc(charDocRef, { isDeleted: true }, { merge: true });
    return true;
  } catch (e) {
    return false;
  }
};

export const loadAllCharactersFromFirestore = async (): Promise<any[]> => {
  try {
    const colRef = collection(db, 'characters');
    const snap = await getDocs(colRef);
    const chars: any[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (!data.isDeleted) {
        chars.push(data);
      }
    });
    return chars;
  } catch (error) {
    console.warn("Could not fetch custom characters from Firestore, relying on default schema:", error);
    return [];
  }
};

// Campaigns collection persistence for Admin Panel
export const saveCampaignToFirestore = async (scenario: any) => {
  try {
    const scenarioDocRef = doc(db, 'scenarios', scenario.id);
    await setDoc(scenarioDocRef, scenario);
    return true;
  } catch (error) {
    console.warn("Could not save custom scenario to Firestore:", error);
    return false;
  }
};

export const loadAllScenariosFromFirestore = async (): Promise<any[]> => {
  try {
    const colRef = collection(db, 'scenarios');
    const snap = await getDocs(colRef);
    const stages: any[] = [];
    snap.forEach((docSnap) => {
      stages.push(docSnap.data());
    });
    return stages;
  } catch (error) {
    return [];
  }
};

// Shop items persistence
export const saveShopItemToFirestore = async (item: any) => {
  try {
    const docRef = doc(db, 'shop_items', item.id);
    await setDoc(docRef, item);
    return true;
  } catch (e) {
    return false;
  }
};

export const loadAllShopItemsFromFirestore = async (): Promise<any[]> => {
  try {
    const colRef = collection(db, 'shop_items');
    const snap = await getDocs(colRef);
    const items: any[] = [];
    snap.forEach((d) => items.push(d.data()));
    return items;
  } catch (e) {
    return [];
  }
};
