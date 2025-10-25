import { 
  collection, 
  doc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  updateDoc,
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ThankCard, User } from '../types';
import { createThankCardNotification } from './notifications';

// 감사 카드 생성
export const createThankCard = async (thankCardData: {
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  proposalId: string;
  message: string;
  rating: number;
}): Promise<string> => {
  try {
    // 이미 해당 제안에 대해 감사 카드를 보냈는지 확인
    const existingCardQuery = query(
      collection(db, 'thankCards'),
      where('proposalId', '==', thankCardData.proposalId),
      where('fromUserId', '==', thankCardData.fromUserId)
    );
    
    const existingCards = await getDocs(existingCardQuery);
    
    if (!existingCards.empty) {
      throw new Error('이미 이 거래에 대해 감사 카드를 보내셨습니다.');
    }

    const thankCard: Omit<ThankCard, 'id'> = {
      ...thankCardData,
      createdAt: new Date()
    };

    const docRef = await addDoc(collection(db, 'thankCards'), thankCard);
    
    // 받는 사람의 통계 업데이트
    await updateUserStats(thankCardData.toUserId, thankCardData.rating);
    
    // 감사 카드 받은 사람에게 알림 전송
    try {
      await createThankCardNotification(
        thankCardData.fromUserId,
        thankCardData.fromUserName,
        thankCardData.toUserId,
        thankCardData.rating
      );
    } catch (notificationError) {
      console.warn('Failed to send thank card notification:', notificationError);
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating thank card:', error);
    throw error instanceof Error ? error : new Error('감사 카드 생성에 실패했습니다.');
  }
};

// 사용자 통계 업데이트
const updateUserStats = async (userId: string, newRating: number): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data() as User;
      
      // 기존 통계 계산
      const currentTotalRating = (userData.totalRating || 0);
      const currentCardCount = (userData.thankCardCount || 0);
      
      // 새로운 통계 계산
      const newTotalRating = currentTotalRating + newRating;
      const newCardCount = currentCardCount + 1;
      const newAverageRating = newTotalRating / newCardCount;
      
      // 배지 계산
      const badges = calculateBadges(newCardCount, newAverageRating);
      
      await updateDoc(userRef, {
        totalRating: newTotalRating,
        thankCardCount: newCardCount,
        averageRating: Math.round(newAverageRating * 10) / 10, // 소수점 1자리
        badges: badges,
        updatedAt: new Date()
      });
    }
  } catch (error) {
    console.error('Error updating user stats:', error);
  }
};

// 배지 계산 로직
const calculateBadges = (cardCount: number, averageRating: number): string[] => {
  const badges: string[] = [];
  
  // 감사 카드 개수 배지
  if (cardCount >= 1) badges.push('첫 감사 카드');
  if (cardCount >= 5) badges.push('친절한 이웃');
  if (cardCount >= 10) badges.push('신뢰받는 멤버');
  if (cardCount >= 25) badges.push('커뮤니티 스타');
  if (cardCount >= 50) badges.push('전설의 거래왕');
  
  // 평점 배지
  if (averageRating >= 4.0 && cardCount >= 3) badges.push('만족도 높음');
  if (averageRating >= 4.5 && cardCount >= 5) badges.push('최고의 파트너');
  if (averageRating >= 4.8 && cardCount >= 10) badges.push('완벽한 거래자');
  
  // 특별 배지
  if (cardCount >= 20 && averageRating >= 4.5) badges.push('골드 멤버');
  if (cardCount >= 50 && averageRating >= 4.8) badges.push('플래티넘 멤버');
  
  return badges;
};

// 받은 감사 카드 조회
export const getReceivedThankCards = async (userId: string): Promise<ThankCard[]> => {
  try {
    const q = query(
      collection(db, 'thankCards'),
      where('toUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    } as ThankCard));
  } catch (error) {
    console.error('Error fetching received thank cards:', error);
    return [];
  }
};

// 보낸 감사 카드 조회
export const getSentThankCards = async (userId: string): Promise<ThankCard[]> => {
  try {
    const q = query(
      collection(db, 'thankCards'),
      where('fromUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    } as ThankCard));
  } catch (error) {
    console.error('Error fetching sent thank cards:', error);
    return [];
  }
};

// 특정 제안에 대한 감사 카드 존재 여부 확인
export const hasThankCardForProposal = async (proposalId: string, fromUserId: string): Promise<boolean> => {
  try {
    const q = query(
      collection(db, 'thankCards'),
      where('proposalId', '==', proposalId),
      where('fromUserId', '==', fromUserId)
    );
    
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking thank card existence:', error);
    return false;
  }
};

// 사용자 통계 조회
export const getUserStats = async (userId: string): Promise<{
  thankCardCount: number;
  averageRating: number;
  badges: string[];
} | null> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data() as User;
      return {
        thankCardCount: userData.thankCardCount || 0,
        averageRating: userData.averageRating || 0,
        badges: userData.badges || []
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }
};

// 별점을 이모지로 변환
export const getRatingEmoji = (rating: number): string => {
  if (rating >= 5) return '⭐⭐⭐⭐⭐';
  if (rating >= 4) return '⭐⭐⭐⭐';
  if (rating >= 3) return '⭐⭐⭐';
  if (rating >= 2) return '⭐⭐';
  if (rating >= 1) return '⭐';
  return '';
};

// 배지 이모지 매핑
export const getBadgeEmoji = (badge: string): string => {
  const badgeEmojiMap: Record<string, string> = {
    '첫 감사 카드': '🌟',
    '친절한 이웃': '😊',
    '신뢰받는 멤버': '🤝',
    '커뮤니티 스타': '⭐',
    '전설의 거래왕': '👑',
    '만족도 높음': '👍',
    '최고의 파트너': '💎',
    '완벽한 거래자': '🏆',
    '골드 멤버': '🥇',
    '플래티넘 멤버': '🏅'
  };
  
  return badgeEmojiMap[badge] || '🎖️';
};

// 배지 설명 매핑
export const getBadgeDescription = (badge: string): string => {
  const badgeDescriptionMap: Record<string, string> = {
    '첫 감사 카드': '첫 번째 감사 카드를 받았습니다!',
    '친절한 이웃': '5개의 감사 카드를 받았습니다',
    '신뢰받는 멤버': '10개의 감사 카드를 받았습니다',
    '커뮤니티 스타': '25개의 감사 카드를 받았습니다',
    '전설의 거래왕': '50개의 감사 카드를 받았습니다',
    '만족도 높음': '평균 4.0점 이상 (3회 이상)',
    '최고의 파트너': '평균 4.5점 이상 (5회 이상)',
    '완벽한 거래자': '평균 4.8점 이상 (10회 이상)',
    '골드 멤버': '20회 이상, 평균 4.5점 이상',
    '플래티넘 멤버': '50회 이상, 평균 4.8점 이상'
  };
  
  return badgeDescriptionMap[badge] || '특별한 성취를 달성했습니다!';
};