import React, { useState, useEffect, useCallback } from 'react';
import { getReceivedThankCards, getSentThankCards, getUserStats, getRatingEmoji, getBadgeEmoji, getBadgeDescription } from '../utils/thankCards';
import { useAuth } from '../contexts/AuthContext';
import PremiumCard from './PremiumCard';
import type { ThankCard } from '../types';

const ThankCardList: React.FC = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'received' | 'sent' | 'profile'>('received');
  const [receivedCards, setReceivedCards] = useState<ThankCard[]>([]);
  const [sentCards, setSentCards] = useState<ThankCard[]>([]);
  const [userStats, setUserStats] = useState<{
    thankCardCount: number;
    averageRating: number;
    badges: string[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const loadThankCards = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const [received, sent] = await Promise.all([
        getReceivedThankCards(currentUser.uid),
        getSentThankCards(currentUser.uid)
      ]);
      
      setReceivedCards(received);
      setSentCards(sent);
    } catch (error) {
      console.error('Error loading thank cards:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const loadUserStats = useCallback(async () => {
    if (!currentUser) return;
    
    try {
      const stats = await getUserStats(currentUser.uid);
      setUserStats(stats);
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadThankCards();
      loadUserStats();
    }
  }, [currentUser, loadThankCards, loadUserStats]);

  const renderThankCard = (card: ThankCard, isReceived: boolean) => (
    <PremiumCard key={card.id}>
      <div className="space-y-4">
        {/* 카드 헤더 */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-premium rounded-full flex items-center justify-center">
              <span className="text-white font-bold">
                {(isReceived ? card.fromUserName : card.toUserName).charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">
                {isReceived ? card.fromUserName : card.toUserName}
              </h3>
              <p className="text-sm text-gray-500">
                {card.createdAt.toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
          
          {/* 별점 */}
          <div className="text-right">
            <div className="text-xl">{getRatingEmoji(card.rating)}</div>
            <p className="text-sm text-gray-600">{card.rating}점</p>
          </div>
        </div>

        {/* 메시지 */}
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-700">{card.message}</p>
        </div>
      </div>
    </PremiumCard>
  );

  const renderProfile = () => (
    <div className="space-y-6">
      {/* 프로필 카드 */}
      <PremiumCard>
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-gradient-premium rounded-full flex items-center justify-center mx-auto">
            <span className="text-3xl text-white font-bold">
              {currentUser?.displayName?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {currentUser?.displayName || '사용자'}
            </h2>
            <p className="text-gray-600">{currentUser?.email}</p>
          </div>

          {userStats && (
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">
                  {userStats.thankCardCount}
                </div>
                <div className="text-sm text-gray-600">받은 감사 카드</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {userStats.averageRating.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">평균 별점</div>
                <div className="text-lg mt-1">
                  {getRatingEmoji(Math.round(userStats.averageRating))}
                </div>
              </div>
            </div>
          )}
        </div>
      </PremiumCard>

      {/* 배지 섹션 */}
      {userStats && userStats.badges.length > 0 && (
        <PremiumCard>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">🏆 획득한 배지</h3>
          <div className="grid grid-cols-1 gap-3">
            {userStats.badges.map((badge, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200"
              >
                <div className="text-2xl">{getBadgeEmoji(badge)}</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800">{badge}</h4>
                  <p className="text-sm text-gray-600">{getBadgeDescription(badge)}</p>
                </div>
              </div>
            ))}
          </div>
        </PremiumCard>
      )}

      {/* 배지가 없는 경우 */}
      {userStats && userStats.badges.length === 0 && (
        <PremiumCard>
          <div className="text-center py-8">
            <span className="text-4xl mb-4 block">🏆</span>
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              아직 획득한 배지가 없습니다
            </h3>
            <p className="text-gray-500">
              더 많은 거래를 하고 감사 카드를 받아보세요!
            </p>
          </div>
        </PremiumCard>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="text-center">
        <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight mb-2">감사 카드</h2>
        <p className="text-gold-700 font-medium">거래 후 서로에게 전하는 감사 인사</p>
      </div>

      {/* 탭 네비게이션 */}
      <div className="flex bg-gradient-to-r from-gold-50 via-white to-gold-100 rounded-2xl p-1 shadow border border-gold-100 mb-2">
        <button
          onClick={() => setActiveTab('received')}
          className={`flex-1 py-3 px-4 rounded-xl text-base font-bold transition-all ${
            activeTab === 'received'
              ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
              : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
          }`}
        >
          💌 받은 카드 ({receivedCards.length})
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`flex-1 py-3 px-4 rounded-xl text-base font-bold transition-all ${
            activeTab === 'sent'
              ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
              : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
          }`}
        >
          📤 보낸 카드 ({sentCards.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-3 px-4 rounded-xl text-base font-bold transition-all ${
            activeTab === 'profile'
              ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
              : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
          }`}
        >
          👤 내 프로필
        </button>
      </div>

      {/* 컨텐츠 */}
      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gold-400 mx-auto"></div>
          <p className="text-gold-700 mt-2 font-medium">불러오는 중...</p>
        </div>
      ) : activeTab === 'profile' ? (
        renderProfile()
      ) : (
        <div className="space-y-6">
          {activeTab === 'received' ? (
            receivedCards.length === 0 ? (
              <PremiumCard className="bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
                <div className="text-center py-12">
                  <span className="text-4xl mb-4 block">💌</span>
                  <h3 className="text-2xl font-extrabold gradient-text font-premium tracking-tight mb-2">
                    받은 감사 카드가 없습니다
                  </h3>
                  <p className="text-gold-700 font-medium">
                    거래를 완료하면 상대방이 감사 카드를 보낼 수 있어요!
                  </p>
                </div>
              </PremiumCard>
            ) : (
              receivedCards.map(card => renderThankCard(card, true))
            )
          ) : (
            sentCards.length === 0 ? (
              <PremiumCard className="bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
                <div className="text-center py-12">
                  <span className="text-4xl mb-4 block">📤</span>
                  <h3 className="text-2xl font-extrabold gradient-text font-premium tracking-tight mb-2">
                    보낸 감사 카드가 없습니다
                  </h3>
                  <p className="text-gold-700 font-medium">
                    거래가 완료되면 상대방에게 감사 카드를 보내보세요!
                  </p>
                </div>
              </PremiumCard>
            ) : (
              sentCards.map(card => renderThankCard(card, false))
            )
          )}
        </div>
      )}
    </div>
  );
};

export default ThankCardList;