import React, { useState } from 'react';
import { createGroup } from '../utils/groups';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumInput from './PremiumInput';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGroupCreated: () => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ 
  isOpen, 
  onClose, 
  onGroupCreated 
}) => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      setError('로그인이 필요합니다.');
      return;
    }

    if (!formData.name.trim()) {
      setError('그룹 이름을 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createGroup(formData.name.trim(), formData.description.trim(), currentUser.uid);
      setFormData({ name: '', description: '' });
      onGroupCreated();
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : '그룹 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', description: '' });
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-navy-900/80 via-navy-800/70 to-gold-100/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-gradient-to-br from-white via-gold-50 to-gold-100 border-2 border-gold-100 shadow-premium-lg rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-float-up">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight">새 그룹 만들기</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gold-50 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-gold-400"
              aria-label="닫기"
            >
              <svg className="w-7 h-7 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-gradient-to-r from-red-50 via-white to-red-100 border-2 border-red-200 rounded-2xl p-5 shadow-sm animate-shake">
                <div className="flex items-center space-x-3">
                  <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="text-red-700 text-base font-semibold font-premium">{error}</span>
                </div>
              </div>
            )}

            <PremiumInput
              label="그룹 이름"
              name="name"
              placeholder="예: 대학 동창회, 등산 동호회"
              value={formData.name}
              onChange={handleChange}
              required
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.196-2.196M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.196-2.196M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
              className="text-lg font-premium"
            />

            <div className="space-y-3">
              <label className="block text-base font-medium text-navy-900 font-premium">
                그룹 설명 <span className="text-gray-400">(선택사항)</span>
              </label>
              <textarea
                name="description"
                placeholder="그룹에 대한 간단한 설명을 작성해주세요"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="input-premium resize-none text-base"
              />
            </div>

            <div className="bg-gradient-to-r from-blue-50 via-white to-blue-100 border-2 border-blue-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="text-blue-700 text-base font-premium">
                  <p className="font-semibold mb-1">그룹 생성 후에는:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• 자동으로 초대 코드가 생성됩니다</li>
                    <li>• 친구들에게 초대 코드를 공유하세요</li>
                    <li>• 언제든지 그룹 설정을 변경할 수 있습니다</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <PremiumButton
                variant="secondary"
                className="flex-1 text-lg py-3"
                onClick={handleClose}
                disabled={loading}
              >
                취소
              </PremiumButton>
              <PremiumButton
                className="flex-1 text-lg py-3"
                loading={loading}
                disabled={loading}
              >
                {loading ? '생성 중...' : '그룹 만들기'}
              </PremiumButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;