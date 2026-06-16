import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './config';
import { UserProfile, LoginCredentials, RegisterCredentials } from '../../types/auth.types';
import { FIRESTORE_COLLECTIONS, ERROR_MESSAGES } from '../../utils/constants';

class AuthService {
  async login(credentials: LoginCredentials): Promise<UserProfile> {
    try {
      const result = await signInWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password,
      );
      const profile = await this.fetchUserProfile(result.user.uid);
      if (!profile.isActive) {
        await this.logout();
        throw new Error('Conta desativada. Contate o administrador.');
      }
      return profile;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  async register(credentials: RegisterCredentials): Promise<UserProfile> {
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password,
      );

      await updateProfile(result.user, { displayName: credentials.name });

      const profile: UserProfile = {
        uid: result.user.uid,
        email: credentials.email,
        name: credentials.name,
        role: credentials.role,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      };

      await setDoc(
        doc(db, FIRESTORE_COLLECTIONS.USERS, result.user.uid),
        {
          ...profile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      );

      return profile;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  async logout(): Promise<void> {
    await signOut(auth);
  }

  async fetchUserProfile(uid: string): Promise<UserProfile> {
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, uid);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      throw new Error(ERROR_MESSAGES.NOT_FOUND);
    }

    const data = snap.data();
    return {
      ...data,
      uid,
      createdAt: data.createdAt?.toDate() ?? new Date(),
      updatedAt: data.updatedAt?.toDate() ?? new Date(),
    } as UserProfile;
  }

  onAuthStateChange(callback: (user: UserProfile | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      try {
        const profile = await this.fetchUserProfile(firebaseUser.uid);
        callback(profile);
      } catch {
        callback(null);
      }
    });
  }

  async updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, uid);
    await updateDoc(ref, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  private handleAuthError(error: any): Error {
    const codeMap: Record<string, string> = {
      'auth/invalid-credential': ERROR_MESSAGES.AUTH_INVALID,
      'auth/user-not-found': ERROR_MESSAGES.AUTH_INVALID,
      'auth/wrong-password': ERROR_MESSAGES.AUTH_INVALID,
      'auth/email-already-in-use': ERROR_MESSAGES.AUTH_EMAIL_IN_USE,
      'auth/weak-password': ERROR_MESSAGES.AUTH_WEAK_PASSWORD,
      'auth/network-request-failed': ERROR_MESSAGES.NETWORK,
    };
    const message = codeMap[error.code] ?? error.message ?? ERROR_MESSAGES.GENERIC;
    return new Error(message);
  }
}

export const authService = new AuthService();
