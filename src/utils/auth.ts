import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { mockAuth, isDevelopmentMode } from './mockAuth';
import type { User } from '../types';

// 회원가입
export const signUp = async (email: string, password: string, displayName: string) => {
  // 개발 모드에서는 목 인증 사용
  if (isDevelopmentMode) {
    const user = await mockAuth.signUp(email, password, displayName);
    const userData: User = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: undefined,
      groups: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return { user, userData };
  }
  
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // 프로필 업데이트
    await updateProfile(firebaseUser, { displayName });
    
    // Firestore에 사용자 정보 저장
    const userData: User = {
      uid: firebaseUser.uid,
      email: firebaseUser.email!,
      displayName,
      photoURL: firebaseUser.photoURL || undefined,
      groups: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(doc(db, 'users', firebaseUser.uid), userData);
    
    return { user: firebaseUser, userData };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    throw new Error(errorMessage);
  }
};

// 로그인
export const signIn = async (email: string, password: string) => {
  // 개발 모드에서는 목 인증 사용
  if (isDevelopmentMode) {
    return await mockAuth.signIn(email, password);
  }
  
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    const errorCode = (error as { code?: string }).code || 'unknown';
    throw new Error(getAuthErrorMessage(errorCode));
  }
};

// 로그아웃
export const logout = async () => {
  // 개발 모드에서는 목 인증 사용
  if (isDevelopmentMode) {
    return await mockAuth.signOut();
  }
  
  try {
    await signOut(auth);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Logout failed';
    throw new Error(errorMessage);
  }
};

// 사용자 정보 조회
export const getUserData = async (uid: string): Promise<User | null> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data() as User;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
};

// Firebase Auth 에러 메시지 한국어 변환
const getAuthErrorMessage = (errorCode: string): string => {
  const errorMessages: { [key: string]: string } = {
    'auth/user-not-found': '존재하지 않는 사용자입니다.',
    'auth/wrong-password': '비밀번호가 잘못되었습니다.',
    'auth/email-already-in-use': '이미 사용 중인 이메일입니다.',
    'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
    'auth/invalid-email': '유효하지 않은 이메일 주소입니다.',
    'auth/user-disabled': '비활성화된 사용자입니다.',
    'auth/too-many-requests': '너무 많은 시도가 있었습니다. 잠시 후 다시 시도해주세요.',
    'auth/network-request-failed': '네트워크 연결을 확인해주세요.',
  };
  
  return errorMessages[errorCode] || '인증 중 오류가 발생했습니다.';
};