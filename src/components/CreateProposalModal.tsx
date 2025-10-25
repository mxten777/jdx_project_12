import React, { useState, useEffect, useCallback } from 'react';
import { createProposal } from '../utils/proposals';
import { getGroupItems } from '../utils/items';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';

import PremiumCard from './PremiumCard';
import type { Item } from '../types';

interface CreateProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetItem: Item;
  groupId: string;
}

const CreateProposalModal: React.FC<CreateProposalModalProps> = ({ 
  isOpen, 
  onClose, 
  targetItem,
  groupId 
}) => {
  const { currentUser, userData } = useAuth();
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);

  const loadMyItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const items = await getGroupItems(groupId);
      // 현재 사용자의 물건들만 필터링 (교환 가능한 상태)
      const myAvailableItems = items.filter(
        item => item.ownerId === currentUser?.uid && item.status === 'available'
      );
      setMyItems(myAvailableItems);
    } catch (error) {
      console.error('Error loading my items:', error);
    } finally {
      setLoadingItems(false);
    }
  }, [groupId, currentUser]);

  // 내 물건들 불러오기
  useEffect(() => {
    if (isOpen && currentUser) {
      loadMyItems();
    }
  }, [isOpen, currentUser, groupId, loadMyItems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser || !userData) {
      alert('로그인이 필요합니다.');
      return;
    }
    
    if (!selectedItemId) {
      alert('교환할 물건을 선택해주세요.');
      return;
    }
    
    if (!message.trim()) {
      alert('교환 제안 메시지를 입력해주세요.');
      return;
    }

    setLoading(true);
    
    try {
      await createProposal({
        fromUserId: currentUser.uid,
        fromUserName: userData.displayName || '알 수 없는 사용자',
        toUserId: targetItem.ownerId,
        toUserName: targetItem.ownerName,
        requestedItemId: targetItem.id,
        offeredItemId: selectedItemId,
        message: message.trim()
      });
      
      alert('교환 제안이 성공적으로 전송되었습니다!');
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error creating proposal:', error);
      alert('교환 제안 전송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedItemId('');
    setMessage('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-navy-900/80 via-navy-800/70 to-gold-100/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-gradient-to-br from-white via-gold-50 to-gold-100 border-2 border-gold-100 shadow-premium-lg rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-float-up">
        <div className="p-8">
          {/* 헤더 */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight">교환 제안하기</h2>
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

          {/* 요청하는 물건 정보 */}
          <PremiumCard className="mb-8 bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100 shadow-premium">
            <h3 className="text-xl font-extrabold font-premium gradient-text mb-3">🎯 요청하는 물건</h3>
            <div className="flex items-start space-x-5">
              {targetItem.images && targetItem.images.length > 0 && (
                <img 
                  src={targetItem.images[0]} 
                  alt={targetItem.title}
                  className="w-24 h-24 object-cover rounded-xl border-2 border-gold-100 shadow"
                />
              )}
              <div className="flex-1">
                <h4 className="font-semibold text-navy-900 text-lg font-premium">{targetItem.title}</h4>
                <p className="text-gray-600 text-base mt-1">{targetItem.description}</p>
                <p className="text-base text-gray-500 mt-2">
                  소유자: <span className="font-bold font-premium text-navy-800">{targetItem.ownerName}</span>
                </p>
              </div>
            </div>
          </PremiumCard>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 내 물건 선택 */}
            <div>
              <label className="block text-base font-medium text-navy-900 font-premium mb-3">
                🤝 교환할 내 물건 선택
              </label>
              {loadingItems ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gold-400 mx-auto"></div>
                  <p className="text-gold-700 mt-2 font-medium">물건을 불러오는 중...</p>
                </div>
              ) : myItems.length === 0 ? (
                <PremiumCard className="bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
                  <div className="text-center py-10">
                    <span className="text-4xl mb-4 block">📦</span>
                    <p className="text-gold-700 font-medium">교환 가능한 물건이 없습니다.</p>
                    <p className="text-base text-gray-400 mt-1">먼저 물건을 등록해주세요.</p>
                  </div>
                </PremiumCard>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {myItems.map(item => (
                    <label
                      key={item.id}
                      className={`cursor-pointer block p-5 border-2 rounded-2xl transition-all duration-200 font-premium ${
                        selectedItemId === item.id
                          ? 'border-gold-400 bg-gradient-to-br from-gold-50 via-white to-gold-100 shadow-premium-lg scale-105'
                          : 'border-gray-200 hover:border-gold-200 bg-white hover:shadow-premium'
                      }`}
                    >
                      <input
                        type="radio"
                        name="selectedItem"
                        value={item.id}
                        checked={selectedItemId === item.id}
                        onChange={(e) => setSelectedItemId(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex items-start space-x-4">
                        {item.images && item.images.length > 0 && (
                          <img 
                            src={item.images[0]} 
                            alt={item.title}
                            className="w-16 h-16 object-cover rounded-xl border border-gold-100"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-navy-900 truncate text-lg">{item.title}</h4>
                          <p className="text-base text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                          <div className="flex items-center mt-2 space-x-2">
                            <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              {item.condition === 'excellent' ? '최상품' : 
                               item.condition === 'good' ? '좋음' : '보통'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 메시지 입력 */}
            <div>
              <label className="block text-base font-medium text-navy-900 font-premium mb-2">
                💬 교환 제안 메시지
              </label>
              <textarea
                rows={4}
                placeholder="교환하고 싶은 이유나 추가 설명을 입력해주세요..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="w-full px-5 py-4 border-2 border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-400 focus:border-gold-400 transition-all duration-200 resize-none text-base font-premium"
              />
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
                disabled={loading || !selectedItemId || !message.trim() || loadingItems}
              >
                {loading ? '제안 전송 중...' : '교환 제안하기'}
              </PremiumButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProposalModal;