import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { getUserData } from '../utils/auth';
import { mockAuth, isDevelopmentMode } from '../utils/mockAuth';
import type { User } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userData: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  userData: null,
  loading: true,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 개발 모드에서는 목 인증 사용
    if (isDevelopmentMode) {
      const checkMockAuth = () => {
        const mockUser = mockAuth.getCurrentUser();
        setCurrentUser(mockUser as FirebaseUser);
        
        if (mockUser) {
          // 목 사용자 데이터 생성
          const mockUserData: User = {
            uid: mockUser.uid,
            email: mockUser.email,
            displayName: mockUser.displayName,
            photoURL: undefined,
            groups: [],
            createdAt: new Date(),
            updatedAt: new Date()
          };
          setUserData(mockUserData);
        } else {
          setUserData(null);
        }
        
        setLoading(false);
      };
      
      checkMockAuth();
      
      // 목 인증 상태 변경 감지를 위한 간단한 폴링
      const interval = setInterval(checkMockAuth, 1000);
      return () => clearInterval(interval);
    }
    
    // 프로덕션 모드에서는 Firebase Auth 사용
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // 사용자가 로그인되어 있으면 Firestore에서 사용자 데이터 가져오기
        const data = await getUserData(user.uid);
        setUserData(data);
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    userData,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};