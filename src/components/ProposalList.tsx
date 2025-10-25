import React, { useState, useEffect, useCallback } from 'react';
import { getReceivedProposals, getSentProposals, updateProposalStatus, getProposalStatusText, getProposalStatusColor } from '../utils/proposals';
import { getGroupItems } from '../utils/items';
import { createChatRoom } from '../utils/chat';
import CreateThankCardModal from './CreateThankCardModal';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumCard from './PremiumCard';
import type { Proposal, Item } from '../types';

interface ProposalListProps {
  groupId: string;
}

interface ProposalWithItems extends Proposal {
  requestedItem?: Item;
  offeredItem?: Item;
}

const ProposalList: React.FC<ProposalListProps> = ({ groupId }) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [receivedProposals, setReceivedProposals] = useState<ProposalWithItems[]>([]);
  const [sentProposals, setSentProposals] = useState<ProposalWithItems[]>([]);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [thankCardModalOpen, setThankCardModalOpen] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<ProposalWithItems | null>(null);

  const loadItems = useCallback(async () => {
    try {
      const groupItems = await getGroupItems(groupId);
      setItems(groupItems);
    } catch (error) {
      console.error('Error loading items:', error);
    }
  }, [groupId]);

  const loadProposals = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const [received, sent] = await Promise.all([
        getReceivedProposals(currentUser.uid),
        getSentProposals(currentUser.uid)
      ]);

      // 아이템 정보와 함께 제안 데이터 보강
      const enrichProposals = (proposals: Proposal[]): ProposalWithItems[] => {
        return proposals.map(proposal => {
          const requestedItem = items.find(item => item.id === proposal.requestedItemId);
          const offeredItem = proposal.offeredItemId ? items.find(item => item.id === proposal.offeredItemId) : undefined;
          
          return {
            ...proposal,
            requestedItem,
            offeredItem
          };
        });
      };

      setReceivedProposals(enrichProposals(received));
      setSentProposals(enrichProposals(sent));
    } catch (error) {
      console.error('Error loading proposals:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser, items]);

  useEffect(() => {
    if (currentUser) {
      loadProposals();
      loadItems();
    }
  }, [currentUser, groupId, loadProposals, loadItems]);

  const handleProposalResponse = async (proposalId: string, status: 'accepted' | 'rejected', rejectionReason?: string, proposal?: ProposalWithItems) => {
    try {
      await updateProposalStatus(proposalId, status, rejectionReason);
      
      // 제안 승낙 시 채팅방 자동 생성
      if (status === 'accepted' && proposal && currentUser) {
        try {
          await createChatRoom(proposalId, proposal.fromUserId, proposal.toUserId);
        } catch (chatError) {
          console.error('Error creating chat room:', chatError);
          // 채팅방 생성 실패해도 제안 승낙은 유지
        }
      }
      
      alert(status === 'accepted' ? '제안을 승낙했습니다! 채팅방이 생성되었습니다.' : '제안을 거절했습니다.');
      loadProposals(); // 목록 새로고침
    } catch (error) {
      console.error('Error updating proposal:', error);
      alert('제안 처리 중 오류가 발생했습니다.');
    }
  };

  const currentProposals = activeTab === 'received' ? receivedProposals : sentProposals;

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="text-center">
        <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight mb-2">교환 제안</h2>
        <p className="text-gold-700 font-medium">받은 제안과 보낸 제안을 관리하세요</p>
      </div>

      {/* 탭 네비게이션 */}
      <div className="flex bg-gradient-to-r from-gold-50 via-white to-gold-100 rounded-2xl p-1 shadow border border-gold-100 mb-2">
        <button
          onClick={() => setActiveTab('received')}
          className={`flex-1 py-3 px-4 rounded-xl text-base font-bold transition-all ${
            activeTab === 'received'
              ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
              : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
          }`}
        >
          📥 받은 제안 ({receivedProposals.length})
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`flex-1 py-3 px-4 rounded-xl text-base font-bold transition-all ${
            activeTab === 'sent'
              ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
              : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
          }`}
        >
          📤 보낸 제안 ({sentProposals.length})
        </button>
      </div>

      {/* 제안 목록 */}
      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gold-400 mx-auto"></div>
          <p className="text-gold-700 mt-2 font-medium">제안을 불러오는 중...</p>
        </div>
      ) : currentProposals.length === 0 ? (
        <PremiumCard className="bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
          <div className="text-center py-12">
            <span className="text-4xl mb-4 block">
              {activeTab === 'received' ? '📥' : '📤'}
            </span>
            <h3 className="text-2xl font-extrabold gradient-text font-premium tracking-tight mb-2">
              {activeTab === 'received' ? '받은 제안이 없습니다' : '보낸 제안이 없습니다'}
            </h3>
            <p className="text-gold-700 font-medium">
              {activeTab === 'received' 
                ? '다른 사용자들이 교환 제안을 보내면 여기에 표시됩니다.'
                : '관심 있는 물건에 교환 제안을 보내보세요!'}
            </p>
          </div>
        </PremiumCard>
      ) : (
        <div className="space-y-6">
          {currentProposals.map(proposal => (
            <PremiumCard key={proposal.id} className="bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
              <div className="space-y-4">
                {/* 제안 헤더 */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-navy-900">
                      {activeTab === 'received' 
                        ? `${proposal.fromUserName}님의 교환 제안`
                        : `${proposal.toUserName}님에게 보낸 제안`}
                    </h3>
                    <p className="text-sm text-gold-700 mt-1 font-medium">
                      {proposal.createdAt.toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold border shadow ${getProposalStatusColor(proposal.status)}`}>
                    {getProposalStatusText(proposal.status)}
                  </span>
                </div>

                {/* 물건 정보 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 요청된 물건 */}
                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                    <h4 className="font-bold text-blue-800 mb-2">
                      🎯 {activeTab === 'received' ? '내 물건' : '요청한 물건'}
                    </h4>
                    {proposal.requestedItem ? (
                      <div className="flex items-start space-x-3">
                        {proposal.requestedItem.images.length > 0 && (
                          <img 
                            src={proposal.requestedItem.images[0]} 
                            alt={proposal.requestedItem.title}
                            className="w-12 h-12 object-cover rounded-lg border border-blue-200"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-blue-900">{proposal.requestedItem.title}</p>
                          <p className="text-sm text-blue-700 truncate">{proposal.requestedItem.description}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-blue-600">물건 정보를 불러올 수 없습니다</p>
                    )}
                  </div>

                  {/* 제안된 물건 */}
                  {proposal.offeredItem && (
                    <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                      <h4 className="font-bold text-green-800 mb-2">
                        🤝 {activeTab === 'received' ? '교환 요청 물건' : '내가 제안한 물건'}
                      </h4>
                      <div className="flex items-start space-x-3">
                        {proposal.offeredItem.images.length > 0 && (
                          <img 
                            src={proposal.offeredItem.images[0]} 
                            alt={proposal.offeredItem.title}
                            className="w-12 h-12 object-cover rounded-lg border border-green-200"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-green-900">{proposal.offeredItem.title}</p>
                          <p className="text-sm text-green-700 truncate">{proposal.offeredItem.description}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 메시지 */}
                <div className="bg-gold-50 rounded-xl p-4 border border-gold-100">
                  <h4 className="font-bold text-gold-800 mb-2">💬 메시지</h4>
                  <p className="text-gold-900 font-medium">{proposal.message}</p>
                </div>

                {/* 액션 버튼들 */}
                {activeTab === 'received' && proposal.status === 'pending' && (
                  <div className="flex space-x-3 pt-2">
                    <PremiumButton
                      onClick={() => handleProposalResponse(proposal.id, 'accepted', undefined, proposal)}
                      className="flex-1"
                    >
                      ✅ 승낙하기
                    </PremiumButton>
                    <PremiumButton
                      variant="secondary"
                      onClick={() => {
                        const reason = prompt('거절 사유를 입력해주세요 (선택사항):');
                        handleProposalResponse(proposal.id, 'rejected', reason || undefined, proposal);
                      }}
                      className="flex-1"
                    >
                      ❌ 거절하기
                    </PremiumButton>
                  </div>
                )}
                
                {/* 승낙된 제안에 채팅 및 감사 카드 버튼 */}
                {proposal.status === 'accepted' && (
                  <div className="pt-2 space-y-2">
                    <PremiumButton
                      onClick={() => {
                        // TODO: 채팅방으로 이동
                        alert('채팅 기능이 곧 추가될 예정입니다!');
                      }}
                      className="w-full"
                      variant="secondary"
                    >
                      💬 채팅하기
                    </PremiumButton>
                    
                    <PremiumButton
                      onClick={() => {
                        setSelectedProposal(proposal);
                        setThankCardModalOpen(true);
                      }}
                      className="w-full"
                    >
                      💌 감사 카드 보내기
                    </PremiumButton>
                  </div>
                )}
              </div>
            </PremiumCard>
          ))}
        </div>
      )}

      {/* 감사 카드 모달 */}
      {selectedProposal && (
        <CreateThankCardModal
          isOpen={thankCardModalOpen}
          onClose={() => {
            setThankCardModalOpen(false);
            setSelectedProposal(null);
          }}
          proposalId={selectedProposal.id}
          toUserId={activeTab === 'received' ? selectedProposal.fromUserId : selectedProposal.toUserId}
          toUserName={activeTab === 'received' ? selectedProposal.fromUserName : selectedProposal.toUserName}
          onThankCardCreated={() => {
            loadProposals();
          }}
        />
      )}
    </div>
  );
};

export default ProposalList;