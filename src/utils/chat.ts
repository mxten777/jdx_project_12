import { 
  collection, 
  doc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  getDocs,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ChatMessage } from '../types';
import { createMessageNotification } from './notifications';

// 채팅방 타입 정의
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

// 채팅방 생성 (제안 승낙 시 자동 생성)
export const createChatRoom = async (proposalId: string, participant1Id: string, participant2Id: string): Promise<string> => {
  try {
    // 이미 존재하는 채팅방이 있는지 확인
    const existingChatQuery = query(
      collection(db, 'chats'),
      where('proposalId', '==', proposalId)
    );
    
    const existingChats = await getDocs(existingChatQuery);
    
    if (!existingChats.empty) {
      return existingChats.docs[0].id;
    }

    // 새 채팅방 생성
    const chatRoom = {
      proposalId,
      participants: [participant1Id, participant2Id],
      createdAt: serverTimestamp(),
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
      unreadCount: {
        [participant1Id]: 0,
        [participant2Id]: 0
      }
    };

    const docRef = await addDoc(collection(db, 'chats'), chatRoom);
    return docRef.id;
  } catch (error) {
    console.error('Error creating chat room:', error);
    throw new Error('채팅방 생성에 실패했습니다.');
  }
};

// 메시지 전송
export const sendMessage = async (
  chatId: string, 
  senderId: string, 
  senderName: string, 
  message: string,
  receiverId: string
): Promise<void> => {
  try {
    const newMessage: Omit<ChatMessage, 'id'> = {
      proposalId: chatId, // ChatMessage 타입에서는 proposalId를 chatId로 사용
      senderId,
      senderName,
      message: message.trim(),
      createdAt: new Date()
    };

    // 메시지 추가
    await addDoc(collection(db, 'messages'), newMessage);

    // 채팅방 정보 업데이트
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      lastMessage: message.trim(),
      lastMessageAt: serverTimestamp(),
      [`unreadCount.${receiverId}`]: (await getDocs(query(
        collection(db, 'messages'),
        where('proposalId', '==', chatId),
        where('senderId', '!=', receiverId)
      ))).size + 1
    });
    
    // 메시지 알림 전송
    try {
      await createMessageNotification(
        chatId,
        senderId,
        senderName,
        receiverId,
        message.trim()
      );
    } catch (notificationError) {
      console.warn('Failed to send message notification:', notificationError);
    }
  } catch (error) {
    console.error('Error sending message:', error);
    throw new Error('메시지 전송에 실패했습니다.');
  }
};

// 실시간 메시지 리스너
export const subscribeToChatMessages = (
  chatId: string, 
  callback: (messages: ChatMessage[]) => void
): (() => void) => {
  const messagesQuery = query(
    collection(db, 'messages'),
    where('proposalId', '==', chatId),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(messagesQuery, (snapshot) => {
    const messages: ChatMessage[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    } as ChatMessage));
    
    callback(messages);
  }, (error) => {
    console.error('Error listening to messages:', error);
  });
};

// 사용자의 채팅방 목록 조회
export const getUserChatRooms = async (userId: string): Promise<ChatRoom[]> => {
  try {
    const chatQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', userId),
      orderBy('lastMessageAt', 'desc')
    );
    
    const querySnapshot = await getDocs(chatQuery);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        proposalId: data.proposalId || '',
        participants: data.participants || [],
        lastMessage: data.lastMessage || '',
        unreadCount: data.unreadCount || {},
        createdAt: data.createdAt?.toDate() || new Date(),
        lastMessageAt: data.lastMessageAt?.toDate() || new Date(),
        participantNames: data.participantNames
      } as ChatRoom;
    });
  } catch (error) {
    console.error('Error fetching user chat rooms:', error);
    return [];
  }
};

// 채팅방 읽음 처리
export const markChatAsRead = async (chatId: string, userId: string): Promise<void> => {
  try {
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      [`unreadCount.${userId}`]: 0
    });
  } catch (error) {
    console.error('Error marking chat as read:', error);
  }
};

// 채팅방 정보 조회
export const getChatRoom = async (chatId: string): Promise<ChatRoom | null> => {
  try {
    const chatDoc = await getDocs(query(collection(db, 'chats'), where('__name__', '==', chatId)));
    
    if (!chatDoc.empty) {
      const data = chatDoc.docs[0].data();
      return {
        id: chatDoc.docs[0].id,
        proposalId: data.proposalId || '',
        participants: data.participants || [],
        lastMessage: data.lastMessage || '',
        unreadCount: data.unreadCount || {},
        createdAt: data.createdAt?.toDate() || new Date(),
        lastMessageAt: data.lastMessageAt?.toDate() || new Date(),
        participantNames: data.participantNames
      } as ChatRoom;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching chat room:', error);
    return null;
  }
};

// 메시지 시간 포맷팅 유틸리티
export const formatMessageTime = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  if (days < 7) return `${days}일 전`;
  
  return date.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 채팅 상대방 이름 가져오기
export const getChatPartnerName = (participants: string[], currentUserId: string, chatData: ChatRoom): string => {
  const partnerId = participants.find(id => id !== currentUserId);
  return (partnerId && chatData.participantNames?.[partnerId]) || '알 수 없는 사용자';
};