import React, { useState } from 'react';
import { signIn } from '../utils/auth';
import PremiumButton from './PremiumButton';
import PremiumInput from './PremiumInput';
import PremiumCard from './PremiumCard';

interface LoginFormProps {
  onSignUpClick: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSignUpClick }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signIn(email, password);
      // 로그인 성공 시 AuthContext에서 자동으로 상태 업데이트
    } catch (error) {
      setError(error instanceof Error ? error.message : '로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-navy-900 via-navy-800 to-gold-100">
      <div className="max-w-md w-full space-y-10">
        <div className="text-center select-none">
          <div className="w-20 h-20 bg-gradient-to-br from-gold-400 via-navy-800 to-navy-900 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-premium-lg">
            <span className="text-white text-4xl font-extrabold drop-shadow">🥕</span>
          </div>
          <h2 className="text-4xl font-extrabold gradient-text font-premium tracking-tight mb-2 drop-shadow">로그인</h2>
          <p className="mt-2 text-gold-100 font-medium text-lg drop-shadow-sm">
            우리끼리 당근에 오신 것을 환영합니다
          </p>
        </div>

        {/* 테스트 계정 안내 */}
        <PremiumCard className="mb-6 bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-200">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-3">
              <span className="text-lg">🧪</span>
              <h3 className="text-lg font-semibold text-gold-700">테스트 계정</h3>
            </div>
            <p className="text-sm text-gold-700 mb-4">개발용 테스트 계정입니다. 클릭하면 자동 입력됩니다.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <button
                type="button"
                onClick={() => { setEmail('test@carrot.kr'); setPassword('123456'); }}
                className="p-3 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 transition-colors text-left shadow"
              >
                <div className="font-medium text-blue-800">👤 기본 테스트</div>
                <div className="text-blue-600">test@carrot.kr</div>
                <div className="text-xs text-blue-500">비밀번호: 123456</div>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('admin@carrot.kr'); setPassword('admin123'); }}
                className="p-3 bg-purple-50 hover:bg-purple-100 rounded-xl border border-purple-200 transition-colors text-left shadow"
              >
                <div className="font-medium text-purple-800">👑 관리자</div>
                <div className="text-purple-600">admin@carrot.kr</div>
                <div className="text-xs text-purple-500">비밀번호: admin123</div>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('user1@carrot.kr'); setPassword('user123'); }}
                className="p-3 bg-green-50 hover:bg-green-100 rounded-xl border border-green-200 transition-colors text-left shadow"
              >
                <div className="font-medium text-green-800">👥 사용자1</div>
                <div className="text-green-600">user1@carrot.kr</div>
                <div className="text-xs text-green-500">비밀번호: user123</div>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('user2@carrot.kr'); setPassword('user123'); }}
                className="p-3 bg-orange-50 hover:bg-orange-100 rounded-xl border border-orange-200 transition-colors text-left shadow"
              >
                <div className="font-medium text-orange-800">👥 사용자2</div>
                <div className="text-orange-600">user2@carrot.kr</div>
                <div className="text-xs text-orange-500">비밀번호: user123</div>
              </button>
            </div>
          </div>
        </PremiumCard>

        <PremiumCard className="bg-white/90 border-2 border-gold-100 shadow-premium-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              </div>
            )}

            <PremiumInput
              label="이메일"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              }
            />

            <PremiumInput
              label="비밀번호"
              type="password"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
            />

            <PremiumButton
              className="w-full"
              loading={loading}
              disabled={loading}
            >
              {loading ? '로그인 중...' : '로그인'}
            </PremiumButton>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gold-700 font-medium">
              아직 계정이 없으신가요?{' '}
              <button
                onClick={onSignUpClick}
                className="text-gold-600 hover:text-gold-800 font-bold underline underline-offset-2 transition-colors"
              >
                회원가입
              </button>
            </p>
          </div>
        </PremiumCard>
      </div>
    </div>
  );
};

export default LoginForm;