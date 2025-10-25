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
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Notification } from '../types';

// 알림 생성
export const createNotification = async (notificationData: Omit<Notification, 'id' | 'createdAt'>): Promise<string> => {
  try {
    const notification: Omit<Notification, 'id'> = {
      ...notificationData,
      createdAt: new Date()
    };

    const docRef = await addDoc(collection(db, 'notifications'), notification);
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw new Error('알림 생성에 실패했습니다.');
  }
};

// 새 아이템 등록 알림 생성
export const notifyNewItem = async (
  itemId: string,
  itemTitle: string,
  fromUserId: string,
  fromUserName: string,
  groupId: string,
  groupMembers: string[]
): Promise<void> => {
  try {
    // 그룹 멤버들에게 알림 (본인 제외)
    const notificationPromises = groupMembers
      .filter(memberId => memberId !== fromUserId)
      .map(memberId => 
        createNotification({
          toUserId: memberId,
          fromUserId,
          fromUserName,
          type: 'new_item',
          title: '새로운 물건이 등록되었습니다',
          message: `${fromUserName}님이 "${itemTitle}"을(를) 등록했습니다`,
          data: { itemId, groupId },
          read: false
        })
      );
    
    await Promise.all(notificationPromises);
  } catch (error) {
    console.error('Error creating new item notifications:', error);
  }
};

// 교환 제안 알림
export const createProposalNotification = async (
  proposalId: string,
  fromUserId: string,
  fromUserName: string,
  toUserId: string,
  itemTitle: string
): Promise<void> => {
  try {
    await createNotification({
      toUserId,
      fromUserId,
      fromUserName,
      type: 'proposal_received',
      title: '새로운 교환 제안이 도착했습니다',
      message: `${fromUserName}님이 "${itemTitle}"에 교환 제안을 보냈습니다`,
      data: { proposalId },
      read: false
    });
  } catch (error) {
    console.error('Error creating proposal notification:', error);
  }
};

// 제안 승낙/거절 알림
export const createProposalResponseNotification = async (
  proposalId: string,
  fromUserId: string,
  fromUserName: string,
  toUserId: string,
  accepted: boolean,
  itemTitle: string
): Promise<void> => {
  try {
    await createNotification({
      toUserId,
      fromUserId,
      fromUserName,
      type: accepted ? 'proposal_accepted' : 'proposal_rejected',
      title: accepted ? '교환 제안이 승낙되었습니다!' : '교환 제안이 거절되었습니다',
      message: `${fromUserName}님이 "${itemTitle}" 교환 제안을 ${accepted ? '승낙' : '거절'}했습니다`,
      data: { proposalId },
      read: false
    });
  } catch (error) {
    console.error('Error creating proposal response notification:', error);
  }
};

// 새 메시지 알림
export const createMessageNotification = async (
  chatId: string,
  fromUserId: string,
  fromUserName: string,
  toUserId: string,
  messagePreview: string
): Promise<void> => {
  try {
    await createNotification({
      toUserId,
      fromUserId,
      fromUserName,
      type: 'new_message',
      title: '새로운 메시지가 도착했습니다',
      message: `${fromUserName}: ${messagePreview.length > 30 ? messagePreview.substring(0, 30) + '...' : messagePreview}`,
      data: { chatId },
      read: false
    });
  } catch (error) {
    console.error('Error creating message notification:', error);
  }
};

// 감사 카드 알림
export const createThankCardNotification = async (
  fromUserId: string,
  fromUserName: string,
  toUserId: string,
  rating: number
): Promise<void> => {
  try {
    await createNotification({
      toUserId,
      fromUserId,
      fromUserName,
      type: 'thank_card_received',
      title: '감사 카드가 도착했습니다!',
      message: `${fromUserName}님이 ${rating}점과 함께 감사 카드를 보냈습니다`,
      data: {},
      read: false
    });
  } catch (error) {
    console.error('Error creating thank card notification:', error);
  }
};

// 사용자의 알림 목록 조회
export const getUserNotifications = async (userId: string): Promise<Notification[]> => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('toUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    } as Notification));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
};

// 읽지 않은 알림 개수 조회
export const getUnreadNotificationCount = async (userId: string): Promise<number> => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('toUserId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.size;
  } catch (error) {
    console.error('Error counting unread notifications:', error);
    return 0;
  }
};

// 실시간 알림 리스너
export const subscribeToNotifications = (
  userId: string,
  callback: (notifications: Notification[]) => void
): (() => void) => {
  const q = query(
    collection(db, 'notifications'),
    where('toUserId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const notifications: Notification[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    } as Notification));
    
    callback(notifications);
  }, (error) => {
    console.error('Error listening to notifications:', error);
  });
};

// 알림 읽음 처리
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, { read: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
};

// 모든 알림 읽음 처리
export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('toUserId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);
    
    querySnapshot.docs.forEach(doc => {
      batch.update(doc.ref, { read: true });
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
  }
};

// 알림 타입별 아이콘
export const getNotificationIcon = (type: Notification['type']): string => {
  const iconMap: Record<Notification['type'], string> = {
    new_item: '📦',
    proposal_received: '🤝',
    proposal_accepted: '✅',
    proposal_rejected: '❌',
    new_message: '💬',
    thank_card_received: '💌'
  };
  
  return iconMap[type] || '🔔';
};

// 알림 시간 포맷팅
export const formatNotificationTime = (date: Date): string => {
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
    day: 'numeric'
  });
};