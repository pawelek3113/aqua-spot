import {
  createUserWithEmailAndPassword,
  deleteUser,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, runTransaction } from "firebase/firestore";

import { auth, db } from "@/services/firebase";
import {
  getUsernameValidationError,
  normalizeUsername,
} from "@/utils/username";

const USERNAMES_COLLECTION = "usernames";
const authStateListeners = new Set<(user: AuthUser | null) => void>();

function createAuthError(code: string): Error & { code: string } {
  const error = new Error(code) as Error & { code: string };
  error.code = code;
  return error;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  username: string | null;
}

function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    username: user.displayName,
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
  username: string,
): Promise<AuthUser> {
  if (getUsernameValidationError(username)) {
    throw createAuthError("auth/invalid-username");
  }

  const normalizedUsername = normalizeUsername(username);
  const { user } = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  try {
    await updateProfile(user, { displayName: normalizedUsername });

    const usernameRef = doc(db, USERNAMES_COLLECTION, normalizedUsername);
    await runTransaction(db, async (transaction) => {
      const usernameSnapshot = await transaction.get(usernameRef);
      if (usernameSnapshot.exists()) {
        throw createAuthError("auth/username-already-in-use");
      }

      transaction.set(usernameRef, { uid: user.uid });
    });
  } catch (error) {
    try {
      await deleteUser(user);
    } catch {
      await firebaseSignOut(auth).catch(() => undefined);
    }

    throw error;
  }

  const authUser = {
    uid: user.uid,
    email: user.email,
    username: normalizedUsername,
  };

  authStateListeners.forEach((listener) => listener(authUser));
  return authUser;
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
  authStateListeners.add(callback);
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    callback(user ? toAuthUser(user) : null);
  });

  return () => {
    authStateListeners.delete(callback);
    unsubscribe();
  };
}
