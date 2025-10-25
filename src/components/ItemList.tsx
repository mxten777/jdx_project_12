import React, { useState, useEffect, useCallback } from 'react';
import { getGroupItems, getConditionLabel, getConditionColor } from '../utils/items';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumCard from './PremiumCard';
import CreateItemModal from './CreateItemModal';
import CreateProposalModal from './CreateProposalModal';
import type { Item } from '../types';

interface ItemListProps {
  groupId: string;
  groupName: string;
}

const ItemList: React.FC<ItemListProps> = ({ groupId, groupName }) => {
  const { currentUser } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [proposalTargetItem, setProposalTargetItem] = useState<Item | null>(null);

  const loadGroupItems = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const groupItems = await getGroupItems(groupId);
      setItems(groupItems);
    } catch (error) {
      setError(error instanceof Error ? error.message : '물건 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    loadGroupItems();
  }, [loadGroupItems]);

  const handleItemCreated = () => {
    loadGroupItems();
  };

  const getItemStatusLabel = (status: string) => {
    const labels = {
      available: '교환 가능',
      pending: '교환 중',
      exchanged: '교환 완료'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getItemStatusColor = (status: string) => {
    const colors = {
      available: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      exchanged: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight drop-shadow mb-1">{groupName} 물건들</h2>
          <p className="text-gold-700 font-medium">그룹 멤버들이 공유한 물건들을 확인해보세요</p>
        </div>
        <PremiumButton onClick={() => setCreateModalOpen(true)}>
          📦 물건 등록
        </PremiumButton>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-red-700 text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* 물건 목록 */}
      {items.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gradient-to-br from-gold-400 via-navy-800 to-navy-900 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-premium-lg">
            <svg className="w-10 h-10 text-gold-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-2xl font-extrabold gradient-text font-premium tracking-tight mb-2">아직 등록된 물건이 없습니다</h3>
          <p className="text-gold-700 font-medium mb-6">첫 번째 물건을 등록해서 나눔을 시작해보세요</p>
          <PremiumButton onClick={() => setCreateModalOpen(true)}>
            첫 번째 물건 등록하기
          </PremiumButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item) => (
            <PremiumCard key={item.id} className="relative overflow-hidden bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
              {/* 이미지 */}
              <div className="aspect-square bg-gray-100 rounded-xl mb-4 overflow-hidden">
                {item.images.length > 0 ? (
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-gold-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* 상태 뱃지 */}
              <div className="absolute top-4 right-4 flex space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-bold shadow ${getItemStatusColor(item.status)}`}>
                  {getItemStatusLabel(item.status)}
                </span>
              </div>

              {/* 내용 */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-xl font-bold text-navy-900 mb-1 line-clamp-1">{item.title}</h3>
                  <p className="text-gold-700 text-sm line-clamp-2">{item.description || '설명이 없습니다.'}</p>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold shadow ${getConditionColor(item.condition)}`}>
                      {getConditionLabel(item.condition)}
                    </span>
                    <span className="text-gold-700 font-medium">{item.category}</span>
                  </div>
                  {item.images.length > 1 && (
                    <div className="flex items-center text-gold-300">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {item.images.length}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-gold-700 font-medium">
                  <span>{item.ownerName}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex space-x-2 pt-2">
                  <PremiumButton
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedItem(item)}
                  >
                    자세히 보기
                  </PremiumButton>
                  {currentUser?.uid === item.ownerId ? (
                    <PremiumButton
                      size="sm"
                      variant="secondary"
                      onClick={() => {/* TODO: 편집 모달 */}}
                    >
                      편집
                    </PremiumButton>
                  ) : (
                    item.status === 'available' && (
                      <PremiumButton
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setProposalTargetItem(item);
                          setProposalModalOpen(true);
                        }}
                      >
                        교환 제안
                      </PremiumButton>
                    )
                  )}
                </div>
              </div>
            </PremiumCard>
          ))}
        </div>
      )}

      {/* 물건 등록 모달 */}
      <CreateItemModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onItemCreated={handleItemCreated}
        groupId={groupId}
      />

      {/* 물건 상세 모달 (TODO: 구현 예정) */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedItem.title}</h2>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* 이미지 갤러리 */}
              {selectedItem.images.length > 0 && (
                <div className="mb-6">
                  <img
                    src={selectedItem.images[0]}
                    alt={selectedItem.title}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  {selectedItem.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {selectedItem.images.slice(1, 5).map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`${selectedItem.title} ${index + 2}`}
                          className="w-full h-16 object-cover rounded"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getConditionColor(selectedItem.condition)}`}>
                    {getConditionLabel(selectedItem.condition)}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getItemStatusColor(selectedItem.status)}`}>
                    {getItemStatusLabel(selectedItem.status)}
                  </span>
                  <span className="text-gray-500 text-sm">{selectedItem.category}</span>
                </div>

                {selectedItem.description && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">설명</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{selectedItem.description}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>등록자: {selectedItem.ownerName}</span>
                    <span>등록일: {new Date(selectedItem.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {currentUser?.uid !== selectedItem.ownerId && selectedItem.status === 'available' && (
                  <PremiumButton className="w-full">
                    💬 교환 제안하기
                  </PremiumButton>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 교환 제안 모달 */}
      {proposalTargetItem && (
        <CreateProposalModal
          isOpen={proposalModalOpen}
          onClose={() => {
            setProposalModalOpen(false);
            setProposalTargetItem(null);
          }}
          targetItem={proposalTargetItem}
          groupId={groupId}
        />
      )}
    </div>
  );
};

export default ItemList;