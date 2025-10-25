import React, { useState } from 'react';
import { findGroupByInviteCode, joinGroup } from '../utils/groups';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumInput from './PremiumInput';
import type { Group } from '../types';

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGroupJoined: () => void;
}

const JoinGroupModal: React.FC<JoinGroupModalProps> = ({ 
  isOpen, 
  onClose, 
  onGroupJoined 
}) => {
  const { currentUser } = useAuth();
  const [inviteCode, setInviteCode] = useState('');
  const [foundGroup, setFoundGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  const handleSearchGroup = async () => {
    if (!inviteCode.trim()) {
      setError('초대 코드를 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    setFoundGroup(null);

    try {
      const group = await findGroupByInviteCode(inviteCode.trim().toUpperCase());
      
      if (!group) {
        setError('유효하지 않은 초대 코드입니다.');
        return;
      }

      // 이미 가입된 그룹인지 확인
      if (currentUser && group.members.includes(currentUser.uid)) {
        setError('이미 가입된 그룹입니다.');
        return;
      }

      setFoundGroup(group);
    } catch (error) {
      setError(error instanceof Error ? error.message : '그룹 검색 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!currentUser || !foundGroup) return;

    setJoining(true);
    setError('');

    try {
      await joinGroup(foundGroup.id, currentUser.uid);
      handleClose();
      onGroupJoined();
    } catch (error) {
      setError(error instanceof Error ? error.message : '그룹 가입 중 오류가 발생했습니다.');
    } finally {
      setJoining(false);
    }
  };

  const handleClose = () => {
    setInviteCode('');
    setFoundGroup(null);
    setError('');
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setInviteCode(value);
    setFoundGroup(null);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-navy-900/80 via-navy-800/70 to-gold-100/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-gradient-to-br from-white via-gold-50 to-gold-100 border-2 border-gold-100 shadow-premium-lg rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-float-up">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight">그룹 가입하기</h2>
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

          <div className="space-y-8">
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

            <div className="space-y-5">
              <PremiumInput
                label="초대 코드"
                placeholder="예: ABC123"
                value={inviteCode}
                onChange={handleInputChange}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                }
                className="text-lg font-premium"
              />

              <PremiumButton
                onClick={handleSearchGroup}
                loading={loading}
                disabled={loading || !inviteCode.trim()}
                className="w-full text-lg py-4"
              >
                {loading ? '검색 중...' : '그룹 찾기'}
              </PremiumButton>
            </div>

            {foundGroup && (
              <div className="bg-gradient-to-br from-green-50 via-white to-green-100 border-2 border-green-200 rounded-2xl p-5 shadow-premium animate-fade-in">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <svg className="w-6 h-6 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-green-700 font-bold font-premium text-lg">그룹을 찾았습니다!</span>
                  </div>
                  
                  <div className="bg-white rounded-xl p-5 border shadow-sm">
                    <h3 className="font-semibold text-navy-900 text-xl mb-2 font-premium">{foundGroup.name}</h3>
                    {foundGroup.description && (
                      <p className="text-gray-600 text-base mb-3">{foundGroup.description}</p>
                    )}
                    <div className="flex items-center text-base text-gray-500">
                      <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.196-2.196M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.196-2.196M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      멤버 {foundGroup.members.length}명
                    </div>
                  </div>

                  <PremiumButton
                    onClick={handleJoinGroup}
                    loading={joining}
                    disabled={joining}
                    className="w-full text-lg py-4"
                  >
                    {joining ? '가입 중...' : '그룹 가입하기'}
                  </PremiumButton>
                </div>
              </div>
            )}

            <div className="bg-gradient-to-r from-blue-50 via-white to-blue-100 border-2 border-blue-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="text-blue-700 text-base font-premium">
                  <p className="font-semibold mb-1">초대 코드는 어디서 받나요?</p>
                  <p className="text-xs">그룹 관리자나 멤버에게 6자리 초대 코드를 받아 입력하세요.</p>
                </div>
              </div>
            </div>

            {!foundGroup && (
              <div className="flex space-x-3 pt-4">
                <PremiumButton
                  variant="secondary"
                  className="w-full text-lg py-3"
                  onClick={handleClose}
                >
                  취소
                </PremiumButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinGroupModal;