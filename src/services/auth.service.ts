import {
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  updateProfile,
  type User,
} from "firebase/auth";

import { auth } from "@/services/firebase";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
  };
}

export async function signIn(
  email: string,
  password: string,
): Promise<AuthUser> {
  const { user } = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  return toAuthUser(user);
}

export async function signUp(
  email: string,
  password: string,
  displayName?: string,
): Promise<AuthUser> {
  const { user } = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  const trimmedName = displayName?.trim();
  if (trimmedName) {
    await updateProfile(user, { displayName: trimmedName });
  }

  return {
    uid: user.uid,
    email: user.email,
    displayName: trimmedName || user.displayName,
  };
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export function getCurrentUser(): AuthUser | null {
  return auth.currentUser ? toAuthUser(auth.currentUser) : null;
}

export function subscribeToAuthState(
  callback: (user: AuthUser | null) => void,
): () => void {
  return onAuthStateChanged(auth, (user) => {
    callback(user ? toAuthUser(user) : null);
  });
}
