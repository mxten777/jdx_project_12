// 개발용 목 인증 서비스
export const mockAuth = {
  // 테스트용 계정 정보
  testAccounts: [
    { email: 'test@carrot.kr', password: '123456', name: '김테스트' },
    { email: 'admin@carrot.kr', password: 'admin123', name: '관리자' },
    { email: 'user1@carrot.kr', password: 'user123', name: '사용자1' },
    { email: 'user2@carrot.kr', password: 'user123', name: '사용자2' }
  ],
  
  currentUser: null as { uid: string; email: string; displayName: string; emailVerified: boolean } | null,
  
  // 목 로그인
  signIn: async (email: string, password: string) => {
    const account = mockAuth.testAccounts.find(acc => 
      acc.email === email && acc.password === password
    );
    
    if (!account) {
      throw new Error('이메일 또는 비밀번호가 잘못되었습니다.');
    }
    
    mockAuth.currentUser = {
      uid: 'mock-uid-' + Date.now(),
      email: account.email,
      displayName: account.name,
      emailVerified: true
    };
    
    return mockAuth.currentUser;
  },
  
  // 목 회원가입
  signUp: async (email: string, password: string, name: string) => {
    // 이메일 중복 체크
    if (mockAuth.testAccounts.some(acc => acc.email === email)) {
      throw new Error('이미 사용 중인 이메일입니다.');
    }
    
    // 새 계정 추가
    mockAuth.testAccounts.push({ email, password, name });
    
    mockAuth.currentUser = {
      uid: 'mock-uid-' + Date.now(),
      email,
      displayName: name,
      emailVerified: true
    };
    
    return mockAuth.currentUser;
  },
  
  // 목 로그아웃
  signOut: async () => {
    mockAuth.currentUser = null;
    return true;
  },
  
  // 현재 사용자 확인
  getCurrentUser: () => {
    return mockAuth.currentUser;
  }
};

// 개발 모드에서만 사용
export const isDevelopmentMode = location.hostname === 'localhost';