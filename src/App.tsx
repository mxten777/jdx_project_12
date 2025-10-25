import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AppHeader from './components/AppHeader';
import AppFooter from './components/AppFooter';
import LoginForm from './components/LoginForm';
import SignUpForm from './components/SignUpForm';
import GroupList from './components/GroupList';
import PremiumButton from './components/PremiumButton';
import PremiumCard from './components/PremiumCard';
import { logout } from './utils/auth';

// 인증된 사용자를 위한 메인 대시보드 컴포넌트
const Dashboard = () => {
  const { userData } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'groups'>('dashboard');
  
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (currentView === 'groups') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
        <AppHeader 
          title="그룹 관리" 
          showBackButton 
          onBackClick={() => setCurrentView('dashboard')} 
        />
        
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <GroupList />
        </main>

        <AppFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
      <AppHeader />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="gradient-text">환영합니다, {userData?.displayName}님!</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            우리끼리 당근에서 소중한 물건들을 나누고 교환해보세요
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <PremiumButton size="lg" onClick={() => setCurrentView('groups')}>
              🏠 내 그룹 보기
            </PremiumButton>
            <PremiumButton variant="secondary" size="lg" onClick={() => setCurrentView('groups')}>
              ➕ 새 그룹 만들기
            </PremiumButton>
            <PremiumButton variant="outline" size="lg" onClick={handleLogout}>
              🚪 로그아웃
            </PremiumButton>
          </div>
        </div>

        {/* 빠른 액션 카드들 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <PremiumCard className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📦</span>
            </div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900">물건 등록하기</h3>
            <p className="text-gray-600 leading-relaxed mb-4">
              더 이상 사용하지 않는 물건을 등록해보세요
            </p>
            <PremiumButton onClick={() => setCurrentView('groups')}>등록하기</PremiumButton>
          </PremiumCard>

          <PremiumCard className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🔍</span>
            </div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900">물건 둘러보기</h3>
            <p className="text-gray-600 leading-relaxed mb-4">
              그룹 멤버들이 올린 물건들을 확인해보세요
            </p>
            <PremiumButton onClick={() => setCurrentView('groups')}>둘러보기</PremiumButton>
          </PremiumCard>

          <PremiumCard className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">💬</span>
            </div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900">채팅 확인</h3>
            <p className="text-gray-600 leading-relaxed mb-4">
              교환 제안과 메시지를 확인해보세요
            </p>
            <PremiumButton onClick={() => setCurrentView('groups')}>채팅 보기</PremiumButton>
          </PremiumCard>
        </div>
      </main>

      <AppFooter />
    </div>
  );
};

// 인증되지 않은 사용자를 위한 Auth 컴포넌트
const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);

  if (isLogin) {
    return <LoginForm onSignUpClick={() => setIsLogin(false)} />;
  } else {
    return <SignUpForm onLoginClick={() => setIsLogin(true)} />;
  }
};

// 메인 앱 컴포넌트 내부
const AppContent = () => {
  const { currentUser } = useAuth();
  
  return currentUser ? <Dashboard /> : <AuthScreen />;
};


// 다크모드 토글 훅
function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return [isDark, setIsDark] as const;
}

function App() {
  const [isDark, setIsDark] = useDarkMode();
  return (
    <AuthProvider>
      {/* 다크모드 토글 버튼을 오른쪽 하단에 고정 */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsDark((v) => !v)}
          className="rounded-full shadow-lg bg-gradient-to-br from-navy-800 to-gold-400 dark:from-gray-900 dark:to-navy-700 text-white w-12 h-12 flex items-center justify-center text-2xl focus:outline-none focus:ring-2 focus:ring-gold-400"
          aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
        >
          {isDark ? '🌙' : '☀️'}
        </button>
      </div>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
