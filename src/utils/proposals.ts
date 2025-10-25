import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Proposal } from '../types';
import { createProposalNotification, createProposalResponseNotification } from './notifications';
import { getItem } from './items';

// 교환 제안 생성
export const createProposal = async (proposalData: {
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  requestedItemId: string;
  offeredItemId?: string;
  message: string;
}): Promise<string> => {
  try {
    const proposal: Omit<Proposal, 'id'> = {
      ...proposalData,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await addDoc(collection(db, 'proposals'), proposal);
    
    // 제안 받은 사용자에게 알림 전송
    try {
      const item = await getItem(proposalData.requestedItemId);
      const itemTitle = item?.title || '물건';
      
      await createProposalNotification(
        docRef.id,
        proposalData.fromUserId,
        proposalData.fromUserName,
        proposalData.toUserId,
        itemTitle
      );
    } catch (notificationError) {
      console.warn('Failed to send proposal notification:', notificationError);
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating proposal:', error);
    throw new Error('교환 제안 생성에 실패했습니다.');
  }
};

// 교환 제안 상태 업데이트
export const updateProposalStatus = async (
  proposalId: string, 
  status: Proposal['status'],
  rejectionReason?: string
): Promise<void> => {
  try {
    // 기존 제안 정보 조회
    const proposalDoc = await getDoc(doc(db, 'proposals', proposalId));
    if (!proposalDoc.exists()) {
      throw new Error('제안을 찾을 수 없습니다.');
    }
    
    const proposalData = proposalDoc.data() as Proposal;
    
    const proposalRef = doc(db, 'proposals', proposalId);
    const updateData: Partial<Proposal> & { rejectionReason?: string } = {
      status,
      updatedAt: new Date()
    };

    if (rejectionReason && status === 'rejected') {
      updateData.rejectionReason = rejectionReason;
    }

    await updateDoc(proposalRef, updateData);
    
    // 승낙/거절 알림 전송 (제안자에게)
    if (status === 'accepted' || status === 'rejected') {
      try {
        const item = await getItem(proposalData.requestedItemId);
        const itemTitle = item?.title || '물건';
        
        await createProposalResponseNotification(
          proposalId,
          proposalData.toUserId, // 제안을 받은 사람 (응답자)
          proposalData.toUserName,
          proposalData.fromUserId, // 제안을 보낸 사람 (알림 받을 사람)
          status === 'accepted',
          itemTitle
        );
      } catch (notificationError) {
        console.warn('Failed to send proposal response notification:', notificationError);
      }
    }
  } catch (error) {
    console.error('Error updating proposal status:', error);
    throw new Error('제안 상태 업데이트에 실패했습니다.');
  }
};

// 사용자가 받은 제안들 조회
export const getReceivedProposals = async (userId: string): Promise<Proposal[]> => {
  try {
    const q = query(
      collection(db, 'proposals'),
      where('toUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Proposal));
  } catch (error) {
    console.error('Error fetching received proposals:', error);
    return [];
  }
};

// 사용자가 보낸 제안들 조회
export const getSentProposals = async (userId: string): Promise<Proposal[]> => {
  try {
    const q = query(
      collection(db, 'proposals'),
      where('fromUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Proposal));
  } catch (error) {
    console.error('Error fetching sent proposals:', error);
    return [];
  }
};

// 특정 그룹의 모든 제안들 조회 (관리자용)
export const getGroupProposals = async (groupId: string): Promise<Proposal[]> => {
  try {
    const q = query(
      collection(db, 'proposals'),
      where('groupId', '==', groupId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Proposal));
  } catch (error) {
    console.error('Error fetching group proposals:', error);
    return [];
  }
};

// 특정 제안 상세 조회
export const getProposal = async (proposalId: string): Promise<Proposal | null> => {
  try {
    const docRef = doc(db, 'proposals', proposalId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as Proposal;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching proposal:', error);
    return null;
  }
};

// 제안 상태별 헬퍼 함수들
export const getProposalStatusText = (status: Proposal['status']): string => {
  const statusMap = {
    pending: '대기중',
    accepted: '승낙됨',
    rejected: '거절됨',
    completed: '완료됨',
    cancelled: '취소됨'
  };
  
  return statusMap[status] || '알 수 없음';
};

export const getProposalStatusColor = (status: Proposal['status']): string => {
  const colorMap = {
    pending: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    accepted: 'text-green-600 bg-green-50 border-green-200',  
    rejected: 'text-red-600 bg-red-50 border-red-200',
    completed: 'text-blue-600 bg-blue-50 border-blue-200',
    cancelled: 'text-gray-600 bg-gray-50 border-gray-200'
  };
  
  return colorMap[status] || 'text-gray-600 bg-gray-50 border-gray-200';
};

// 제안 가능 여부 체크
export const canMakeProposal = (
  fromUserId: string, 
  toUserId: string, 
  fromItemStatus: string,
  toItemStatus: string
): { canPropose: boolean; reason?: string } => {
  if (fromUserId === toUserId) {
    return { canPropose: false, reason: '자신의 물건에는 제안할 수 없습니다.' };
  }
  
  if (fromItemStatus !== 'available') {
    return { canPropose: false, reason: '제안할 물건이 거래 가능한 상태가 아닙니다.' };
  }
  
  if (toItemStatus !== 'available') {
    return { canPropose: false, reason: '해당 물건은 현재 거래 가능한 상태가 아닙니다.' };
  }
  
  return { canPropose: true };
};