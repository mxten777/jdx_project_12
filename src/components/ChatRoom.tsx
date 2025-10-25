import React, { useState, useEffect, useRef } from 'react';
import { subscribeToChatMessages, sendMessage, markChatAsRead, formatMessageTime } from '../utils/chat';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumCard from './PremiumCard';
import type { ChatMessage } from '../types';

interface ChatRoomProps {
  chatId: string;
  partnerId: string;
  partnerName: string;
  onClose: () => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ chatId, partnerId, partnerName, onClose }) => {
  const { currentUser, userData } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 메시지 목록을 맨 아래로 스크롤
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 채팅방 진입 시 읽음 처리
  useEffect(() => {
    if (currentUser) {
      markChatAsRead(chatId, currentUser.uid);
    }
  }, [chatId, currentUser]);

  // 실시간 메시지 구독
  useEffect(() => {
    const unsubscribe = subscribeToChatMessages(chatId, (newMessages) => {
      setMessages(newMessages);
      
      // 새 메시지가 있으면 읽음 처리
      if (currentUser && newMessages.length > 0) {
        markChatAsRead(chatId, currentUser.uid);
      }
    });

    return unsubscribe;
  }, [chatId, currentUser]);

  // 입력 필드에 포커스
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser || !userData || !newMessage.trim()) return;

    setLoading(true);
    const messageToSend = newMessage.trim();
    setNewMessage('');

    try {
      await sendMessage(
        chatId,
        currentUser.uid,
        userData.displayName || '알 수 없는 사용자',
        messageToSend,
        partnerId
      );
    } catch (error) {
      console.error('Error sending message:', error);
      alert('메시지 전송에 실패했습니다.');
      setNewMessage(messageToSend); // 실패 시 메시지 복원
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e as React.FormEvent);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <PremiumCard className="w-full max-w-2xl h-[600px] flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-premium rounded-full flex items-center justify-center">
              <span className="text-white font-bold">
                {partnerName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">{partnerName}</h3>
              <p className="text-sm text-gray-500">교환 채팅</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 메시지 목록 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <span className="text-4xl mb-4 block">💬</span>
              <p className="text-gray-500">첫 메시지를 보내보세요!</p>
            </div>
          ) : (
            messages.map((message) => {
              const isMyMessage = message.senderId === currentUser?.uid;
              
              return (
                <div
                  key={message.id}
                  className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs lg:max-w-md ${isMyMessage ? 'order-2' : 'order-1'}`}>
                    {!isMyMessage && (
                      <p className="text-xs text-gray-500 mb-1 px-3">{message.senderName}</p>
                    )}
                    <div
                      className={`px-4 py-2 rounded-2xl ${
                        isMyMessage
                          ? 'bg-gradient-premium text-white ml-auto'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                    </div>
                    <p className={`text-xs text-gray-400 mt-1 px-3 ${isMyMessage ? 'text-right' : 'text-left'}`}>
                      {formatMessageTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 메시지 입력 */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
          <div className="flex space-x-3">
            <input
              ref={inputRef}
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="메시지를 입력하세요..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
              disabled={loading}
            />
            <PremiumButton
              size="sm"
              loading={loading}
              disabled={loading || !newMessage.trim()}
            >
              {loading ? '전송 중...' : '전송'}
            </PremiumButton>
          </div>
        </form>
      </PremiumCard>
    </div>
  );
};

export default ChatRoom;