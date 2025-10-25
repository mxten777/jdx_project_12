import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import type { Item } from '../types';
import { notifyNewItem } from './notifications';
import { getGroup } from './groups';

// 물건 상태 한국어 변환
export const getConditionLabel = (condition: 'excellent' | 'good' | 'fair'): string => {
  const labels = {
    excellent: '최상',
    good: '상',
    fair: '중'
  };
  return labels[condition];
};

// 물건 상태 색상 클래스
export const getConditionColor = (condition: 'excellent' | 'good' | 'fair'): string => {
  const colors = {
    excellent: 'bg-green-100 text-green-800',
    good: 'bg-blue-100 text-blue-800', 
    fair: 'bg-yellow-100 text-yellow-800'
  };
  return colors[condition];
};

// 이미지 업로드
export const uploadItemImage = async (file: File, itemId: string, index: number): Promise<string> => {
  try {
    const storageRef = ref(storage, `items/${itemId}/${index}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('이미지 업로드 중 오류가 발생했습니다.');
  }
};

// 이미지 삭제
export const deleteItemImage = async (imageUrl: string): Promise<void> => {
  try {
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    // 이미지 삭제 실패는 치명적이지 않으므로 에러를 던지지 않음
  }
};

// 물건 등록
export const createItem = async (
  title: string,
  description: string,
  condition: 'excellent' | 'good' | 'fair',
  category: string,
  images: File[],
  ownerId: string,
  ownerName: string,
  groupId: string
): Promise<Item> => {
  try {
    const itemId = doc(collection(db, 'items')).id;
    
    // 이미지 업로드
    const imageUrls: string[] = [];
    for (let i = 0; i < images.length; i++) {
      const imageUrl = await uploadItemImage(images[i], itemId, i);
      imageUrls.push(imageUrl);
    }
    
    const itemData: Item = {
      id: itemId,
      title,
      description,
      condition,
      category,
      images: imageUrls,
      ownerId,
      ownerName,
      groupId,
      status: 'available',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(doc(db, 'items', itemId), itemData);
    
    // 그룹 멤버들에게 알림 전송
    try {
      const group = await getGroup(groupId);
      if (group) {
        await notifyNewItem(
          itemId,
          title,
          ownerId,
          ownerName,
          groupId,
          group.members
        );
      }
    } catch (notificationError) {
      console.warn('Failed to send notifications:', notificationError);
      // 알림 실패가 아이템 생성을 방해하지 않도록 함
    }
    
    return itemData;
  } catch (error) {
    console.error('Error creating item:', error);
    throw new Error('물건 등록 중 오류가 발생했습니다.');
  }
};

// 물건 수정
export const updateItem = async (
  itemId: string,
  updateData: Partial<Omit<Item, 'id' | 'ownerId' | 'ownerName' | 'createdAt'>>
): Promise<void> => {
  try {
    await updateDoc(doc(db, 'items', itemId), {
      ...updateData,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error updating item:', error);
    throw new Error('물건 수정 중 오류가 발생했습니다.');
  }
};

// 물건 삭제
export const deleteItem = async (itemId: string): Promise<void> => {
  try {
    // 먼저 물건 정보 조회하여 이미지 URLs 가져오기
    const item = await getItem(itemId);
    
    // 이미지 삭제
    if (item?.images) {
      for (const imageUrl of item.images) {
        await deleteItemImage(imageUrl);
      }
    }
    
    // 문서 삭제
    await deleteDoc(doc(db, 'items', itemId));
  } catch (error) {
    console.error('Error deleting item:', error);
    throw new Error('물건 삭제 중 오류가 발생했습니다.');
  }
};

// 물건 정보 조회
export const getItem = async (itemId: string): Promise<Item | null> => {
  try {
    const itemDoc = await getDoc(doc(db, 'items', itemId));
    
    if (itemDoc.exists()) {
      return { id: itemDoc.id, ...itemDoc.data() } as Item;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching item:', error);
    throw new Error('물건 정보 조회 중 오류가 발생했습니다.');
  }
};

// 그룹 내 모든 물건 조회
export const getGroupItems = async (groupId: string): Promise<Item[]> => {
  try {
    const q = query(
      collection(db, 'items'),
      where('groupId', '==', groupId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const items: Item[] = [];
    
    querySnapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as Item);
    });
    
    return items;
  } catch (error) {
    console.error('Error fetching group items:', error);
    throw new Error('그룹 물건 목록 조회 중 오류가 발생했습니다.');
  }
};

// 사용자가 등록한 물건 조회
export const getUserItems = async (userId: string): Promise<Item[]> => {
  try {
    const q = query(
      collection(db, 'items'),
      where('ownerId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const items: Item[] = [];
    
    querySnapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as Item);
    });
    
    return items;
  } catch (error) {
    console.error('Error fetching user items:', error);
    throw new Error('사용자 물건 목록 조회 중 오류가 발생했습니다.');
  }
};

// 물건 상태 변경
export const updateItemStatus = async (itemId: string, status: 'available' | 'pending' | 'exchanged'): Promise<void> => {
  try {
    await updateDoc(doc(db, 'items', itemId), {
      status,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error updating item status:', error);
    throw new Error('물건 상태 변경 중 오류가 발생했습니다.');
  }
};