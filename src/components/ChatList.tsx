import React, { useState, useEffect, useCallback } from 'react';
import { getUserChatRooms, getChatPartnerName } from '../utils/chat';
import { useAuth } from '../contexts/AuthContext';
import PremiumCard from './PremiumCard';
import ChatRoom from './ChatRoom';

// 채팅방 타입 (chat.ts와 동일)
interface ChatRoom {
  id: string;
  proposalId: string;
  participants: string[];
  createdAt: Date;
  lastMessage: string;
  lastMessageAt: Date;
  unreadCount: Record<string, number>;
  participantNames?: Record<string, string>;
}

const ChatList: React.FC = () => {
  const { currentUser } = useAuth();
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<{ id: string; name: string } | null>(null);

  const loadChatRooms = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const rooms = await getUserChatRooms(currentUser.uid);
      setChatRooms(rooms);
    } catch (error) {
      console.error('Error loading chat rooms:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadChatRooms();
    }
  }, [currentUser, loadChatRooms]);

  const openChat = (chatRoom: ChatRoom) => {
    const partnerId = chatRoom.participants.find((id: string) => id !== currentUser?.uid);
    const partnerName = getChatPartnerName(chatRoom.participants, currentUser?.uid || '', chatRoom);
    
    setSelectedChatId(chatRoom.id);
    setSelectedPartner({ id: partnerId || '', name: partnerName });
  };

  const closeChat = () => {
    setSelectedChatId(null);
    setSelectedPartner(null);
    loadChatRooms(); // 채팅 목록 새로고침
  };

  if (selectedChatId && selectedPartner) {
    return (
      <ChatRoom
        chatId={selectedChatId}
        partnerId={selectedPartner.id}
        partnerName={selectedPartner.name}
        onClose={closeChat}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="text-center">
        <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight mb-2">채팅 목록</h2>
        <p className="text-gold-700 font-medium">진행 중인 교환 채팅을 확인하세요</p>
      </div>

      {/* 채팅방 목록 */}
      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gold-400 mx-auto"></div>
          <p className="text-gold-700 mt-2 font-medium">채팅 목록을 불러오는 중...</p>
        </div>
      ) : chatRooms.length === 0 ? (
        <PremiumCard className="bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
          <div className="text-center py-12">
            <span className="text-4xl mb-4 block">💬</span>
            <h3 className="text-2xl font-extrabold gradient-text font-premium tracking-tight mb-2">
              진행 중인 채팅이 없습니다
            </h3>
            <p className="text-gold-700 font-medium">
              교환 제안이 승낙되면 채팅방이 생성됩니다.
            </p>
          </div>
        </PremiumCard>
      ) : (
        <div className="space-y-4">
          {chatRooms.map((chatRoom) => {
            const partnerName = getChatPartnerName(chatRoom.participants, currentUser?.uid || '', chatRoom);
            const unreadCount = currentUser ? (chatRoom.unreadCount[currentUser.uid] || 0) : 0;
            return (
              <PremiumCard
                key={chatRoom.id}
                className="cursor-pointer hover:scale-[1.025] hover:shadow-premium-lg transition-transform duration-200 bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100"
                onClick={() => openChat(chatRoom)}
              >
                <div className="flex items-center space-x-4">
                  {/* 프로필 아이콘 */}
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-premium rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {partnerName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    {unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 채팅 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-navy-900 truncate">
                        {partnerName}
                      </h3>
                      <span className="text-xs text-gold-700 font-medium">
                        {chatRoom.lastMessageAt.toLocaleDateString('ko-KR', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-gold-700 truncate mt-1 font-medium">
                      {chatRoom.lastMessage || '새로운 채팅이 시작되었습니다.'}
                    </p>
                  </div>

                  {/* 화살표 아이콘 */}
                  <div className="flex-shrink-0">
                    <svg className="w-5 h-5 text-gold-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </PremiumCard>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ChatList;