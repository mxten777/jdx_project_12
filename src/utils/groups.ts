import { doc, setDoc, getDoc, updateDoc, arrayUnion, arrayRemove, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Group } from '../types';

// 초대 코드 생성 함수
export const generateInviteCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// 그룹 생성
export const createGroup = async (name: string, description: string, createdBy: string): Promise<Group> => {
  try {
    const groupId = doc(collection(db, 'groups')).id;
    const inviteCode = generateInviteCode();
    
    const groupData: Group = {
      id: groupId,
      name,
      description,
      inviteCode,
      createdBy,
      members: [createdBy],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(doc(db, 'groups', groupId), groupData);
    
    // 사용자의 그룹 목록에도 추가
    await updateDoc(doc(db, 'users', createdBy), {
      groups: arrayUnion(groupId),
      updatedAt: new Date()
    });
    
    return groupData;
  } catch (error) {
    console.error('Error creating group:', error);
    throw new Error('그룹 생성 중 오류가 발생했습니다.');
  }
};

// 초대 코드로 그룹 찾기
export const findGroupByInviteCode = async (inviteCode: string): Promise<Group | null> => {
  try {
    const q = query(collection(db, 'groups'), where('inviteCode', '==', inviteCode));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const groupDoc = querySnapshot.docs[0];
    return { id: groupDoc.id, ...groupDoc.data() } as Group;
  } catch (error) {
    console.error('Error finding group:', error);
    throw new Error('그룹 검색 중 오류가 발생했습니다.');
  }
};

// 그룹 가입
export const joinGroup = async (groupId: string, userId: string): Promise<void> => {
  try {
    // 그룹의 멤버 목록에 사용자 추가
    await updateDoc(doc(db, 'groups', groupId), {
      members: arrayUnion(userId),
      updatedAt: new Date()
    });
    
    // 사용자의 그룹 목록에도 추가
    await updateDoc(doc(db, 'users', userId), {
      groups: arrayUnion(groupId),
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error joining group:', error);
    throw new Error('그룹 가입 중 오류가 발생했습니다.');
  }
};

// 그룹 탈퇴
export const leaveGroup = async (groupId: string, userId: string): Promise<void> => {
  try {
    // 그룹의 멤버 목록에서 사용자 제거
    await updateDoc(doc(db, 'groups', groupId), {
      members: arrayRemove(userId),
      updatedAt: new Date()
    });
    
    // 사용자의 그룹 목록에서도 제거
    await updateDoc(doc(db, 'users', userId), {
      groups: arrayRemove(groupId),
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error leaving group:', error);
    throw new Error('그룹 탈퇴 중 오류가 발생했습니다.');
  }
};

// 그룹 정보 조회
export const getGroup = async (groupId: string): Promise<Group | null> => {
  try {
    const groupDoc = await getDoc(doc(db, 'groups', groupId));
    
    if (groupDoc.exists()) {
      return { id: groupDoc.id, ...groupDoc.data() } as Group;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching group:', error);
    throw new Error('그룹 정보 조회 중 오류가 발생했습니다.');
  }
};

// 사용자의 모든 그룹 조회
export const getUserGroups = async (userId: string): Promise<Group[]> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    
    if (!userDoc.exists()) {
      return [];
    }
    
    const userData = userDoc.data();
    const groupIds = userData.groups || [];
    
    if (groupIds.length === 0) {
      return [];
    }
    
    const groups: Group[] = [];
    
    for (const groupId of groupIds) {
      const group = await getGroup(groupId);
      if (group) {
        groups.push(group);
      }
    }
    
    return groups;
  } catch (error) {
    console.error('Error fetching user groups:', error);
    throw new Error('사용자 그룹 조회 중 오류가 발생했습니다.');
  }
};