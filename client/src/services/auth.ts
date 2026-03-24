import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  type User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { UserProfile, PhotoGenre } from '../types';

const googleProvider = new GoogleAuthProvider();

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<User> {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName });
  await createUserProfileDocument(user, { displayName });
  return user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
}

export async function loginWithGoogle(): Promise<User> {
  const { user } = await signInWithPopup(auth, googleProvider);
  await createUserProfileDocument(user);
  return user;
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'bio' | 'preferredGenres' | 'avatarUrl'>>,
): Promise<void> {
  const ref = doc(db, 'users', uid);
  await setDoc(ref, { ...updates, updatedAt: serverTimestamp() }, { merge: true });
  if (updates.displayName && auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: updates.displayName });
  }
}

async function createUserProfileDocument(
  user: User,
  extras?: { displayName?: string },
): Promise<void> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;

  const profile: Omit<UserProfile, 'favoriteLocationIds' | 'followedLocationIds'> & {
    favoriteLocationIds: string[];
    followedLocationIds: string[];
    joinedAt: ReturnType<typeof serverTimestamp>;
  } = {
    uid: user.uid,
    displayName: extras?.displayName ?? user.displayName ?? 'Photographer',
    email: user.email ?? '',
    avatarUrl: user.photoURL ?? undefined,
    preferredGenres: [] as PhotoGenre[],
    favoriteLocationIds: [],
    followedLocationIds: [],
    photoCount: 0,
    reviewCount: 0,
    joinedAt: serverTimestamp(),
  };

  await setDoc(ref, profile);
}
