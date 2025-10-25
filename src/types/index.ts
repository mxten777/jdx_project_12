// 사용자 타입
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  groups: string[];
  createdAt: Date;
  updatedAt: Date;
  // 감사 카드 시스템 관련
  totalRating?: number;
  thankCardCount?: number;
  averageRating?: number;
  badges?: string[];
}

// 그룹 타입
export interface Group {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  createdBy: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

// 물건 타입
export interface Item {
  id: string;
  title: string;
  description: string;
  condition: 'excellent' | 'good' | 'fair';
  category: string;
  images: string[];
  ownerId: string;
  ownerName: string;
  groupId: string;
  status: 'available' | 'pending' | 'exchanged';
  createdAt: Date;
  updatedAt: Date;
}

// 교환 제안 타입
export interface Proposal {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  requestedItemId: string;
  offeredItemId?: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

// 채팅 메시지 타입
export interface ChatMessage {
  id: string;
  proposalId: string;
  senderId: string;
  senderName: string;
  message: string;
  createdAt: Date;
}

// 감사 카드 타입
export interface ThankCard {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  proposalId: string;
  message: string;
  rating: number;
  createdAt: Date;
}

// 알림 타입
export interface Notification {
  id: string;
  toUserId: string;
  fromUserId?: string;
  fromUserName?: string;
  type: 'new_item' | 'proposal_received' | 'proposal_accepted' | 'proposal_rejected' | 'new_message' | 'thank_card_received';
  title: string;
  message: string;
  data?: {
    itemId?: string;
    proposalId?: string;
    chatId?: string;
    groupId?: string;
  };
  read: boolean;
  createdAt: Date;
}