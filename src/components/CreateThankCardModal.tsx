import React, { useState } from 'react';
import { createThankCard } from '../utils/thankCards';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumCard from './PremiumCard';

interface CreateThankCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposalId: string;
  toUserId: string;
  toUserName: string;
  onThankCardCreated?: () => void;
}

const CreateThankCardModal: React.FC<CreateThankCardModalProps> = ({
  isOpen,
  onClose,
  proposalId,
  toUserId,
  toUserName,
  onThankCardCreated
}) => {
  const { currentUser, userData } = useAuth();
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser || !userData) {
      alert('로그인이 필요합니다.');
      return;
    }
    
    if (!message.trim()) {
      alert('감사 메시지를 입력해주세요.');
      return;
    }

    setLoading(true);
    
    try {
      await createThankCard({
        fromUserId: currentUser.uid,
        fromUserName: userData.displayName || '알 수 없는 사용자',
        toUserId,
        toUserName,
        proposalId,
        message: message.trim(),
        rating
      });
      
      alert('감사 카드가 성공적으로 전송되었습니다! 🎉');
      onThankCardCreated?.();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error creating thank card:', error);
      alert(error instanceof Error ? error.message : '감사 카드 전송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setRating(5);
    setMessage('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-navy-900/80 via-navy-800/70 to-gold-100/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-gradient-to-br from-white via-gold-50 to-gold-100 border-2 border-gold-100 shadow-premium-lg rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-float-up">
        <div className="p-8">
          {/* 헤더 */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight">감사 카드 보내기</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gold-50 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-gold-400"
              aria-label="닫기"
            >
              <svg className="w-7 h-7 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 받는 사람 정보 */}
          <PremiumCard className="mb-8 bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100 shadow-premium">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-premium rounded-full flex items-center justify-center mx-auto mb-4 shadow-premium-lg animate-float-up">
                <span className="text-3xl text-white font-extrabold font-premium">
                  {toUserName.charAt(0).toUpperCase()}
                </span>
              </div>
              <h3 className="font-extrabold text-navy-900 text-xl font-premium mb-1">{toUserName}님에게</h3>
              <p className="text-base text-gold-700 font-medium">거래에 대한 감사 인사를 전해보세요!</p>
            </div>
          </PremiumCard>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 별점 선택 */}
            <div>
              <label className="block text-base font-medium text-navy-900 font-premium mb-3">
                ⭐ 별점 (만족도)
              </label>
              <div className="flex justify-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl transition-all duration-200 ${
                      star <= rating
                        ? 'text-yellow-400 scale-110 drop-shadow-lg'
                        : 'text-gray-300 hover:text-yellow-200'
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              <p className="text-center text-base text-gold-700 font-medium mt-2">
                선택한 별점: {rating}점
              </p>
            </div>

            {/* 감사 메시지 */}
            <div>
              <label className="block text-base font-medium text-navy-900 font-premium mb-2">
                💬 감사 메시지
              </label>
              <textarea
                rows={4}
                placeholder="거래에 대한 감사 인사나 칭찬을 적어주세요..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="w-full px-5 py-4 border-2 border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-400 focus:border-gold-400 transition-all duration-200 resize-none text-base font-premium"
              />
              <p className="text-xs text-gold-700 mt-1">
                {message.length}/200자
              </p>
            </div>

            {/* 미리 작성된 메시지 버튼들 */}
            <div>
              <p className="text-base text-gold-700 font-medium mb-2">빠른 선택:</p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  '친절하고 믿을만한 거래였습니다! 감사해요 😊',
                  '물건 상태도 좋고 응답도 빨라서 좋았어요! 👍',
                  '약속 시간도 잘 지키시고 매너가 좋으세요! 🤝',
                  '다음에도 기회가 되면 또 거래하고 싶어요! ✨'
                ].map((quickMessage, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setMessage(quickMessage)}
                    className="p-3 text-base text-left bg-gradient-to-r from-gold-50 via-white to-gold-100 hover:bg-gold-50 rounded-xl border-2 border-gold-100 transition-colors font-premium"
                  >
                    {quickMessage}
                  </button>
                ))}
              </div>
            </div>

            {/* 버튼들 */}
            <div className="flex space-x-3 pt-4">
              <PremiumButton
                variant="secondary"
                onClick={onClose}
                className="flex-1 text-lg py-3"
                disabled={loading}
              >
                취소
              </PremiumButton>
              <PremiumButton
                className="flex-1 text-lg py-3"
                loading={loading}
                disabled={loading || !message.trim()}
              >
                {loading ? '전송 중...' : '감사 카드 보내기'}
              </PremiumButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateThankCardModal;