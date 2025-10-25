import React, { useState, useEffect } from 'react';
import { getUserGroups } from '../utils/groups';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumCard from './PremiumCard';
import CreateGroupModal from './CreateGroupModal';
import JoinGroupModal from './JoinGroupModal';
import ItemList from './ItemList';
import ProposalList from './ProposalList';
import ChatList from './ChatList';
import ThankCardList from './ThankCardList';
import type { Group } from '../types';

const GroupList: React.FC = () => {
  const { currentUser } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [currentView, setCurrentView] = useState<'groups' | 'items' | 'proposals' | 'chats' | 'thanks'>('groups');
  useEffect(() => {
    if (currentUser) {
      loadUserGroups();
    }
    // loadUserGroups를 의존성에 추가하면 무한 루프가 발생할 수 있으므로 제외
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const loadUserGroups = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError('');

    try {
      const userGroups = await getUserGroups(currentUser.uid);
      setGroups(userGroups);
    } catch (error) {
      setError(error instanceof Error ? error.message : '그룹 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleGroupCreated = () => {
    loadUserGroups();
  };

  const handleGroupJoined = () => {
    loadUserGroups();
  };

  const copyInviteCode = async (inviteCode: string) => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      // TODO: 토스트 알림 추가
      alert('초대 코드가 복사되었습니다!');
    } catch (error) {
      console.error('Failed to copy invite code:', error);
      alert('복사에 실패했습니다. 수동으로 복사해주세요: ' + inviteCode);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // 특정 그룹이 선택된 경우 ItemList 또는 ProposalList 표시
  if (selectedGroup) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                setSelectedGroup(null);
                setCurrentView('groups');
              }}
              className="p-2 rounded-full bg-white/60 hover:bg-gold-100 shadow border border-gold-200 transition-colors"
              aria-label="뒤로가기"
            >
              <svg className="w-6 h-6 text-navy-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight drop-shadow">{selectedGroup.name}</h2>
          </div>

          {/* 탭 네비게이션 */}
          <div className="flex bg-gradient-to-r from-gold-50 via-white to-gold-100 rounded-2xl p-1 shadow border border-gold-100">
            <button
              onClick={() => setCurrentView('items')}
              className={`px-5 py-2 rounded-xl text-base font-bold transition-all ${
                currentView === 'items'
                  ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
                  : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
              }`}
            >
              📦 물건
            </button>
            <button
              onClick={() => setCurrentView('proposals')}
              className={`px-5 py-2 rounded-xl text-base font-bold transition-all ${
                currentView === 'proposals'
                  ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
                  : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
              }`}
            >
              🤝 제안
            </button>
            <button
              onClick={() => setCurrentView('chats')}
              className={`px-5 py-2 rounded-xl text-base font-bold transition-all ${
                currentView === 'chats'
                  ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
                  : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
              }`}
            >
              💬 채팅
            </button>
            <button
              onClick={() => setCurrentView('thanks')}
              className={`px-5 py-2 rounded-xl text-base font-bold transition-all ${
                currentView === 'thanks'
                  ? 'bg-gradient-premium text-white shadow-premium-lg scale-105'
                  : 'text-gold-700 hover:text-navy-800 hover:bg-gold-50'
              }`}
            >
              💌 감사
            </button>
          </div>
        </div>

        <div className="mt-4">
          {currentView === 'items' ? (
            <ItemList groupId={selectedGroup.id} groupName={selectedGroup.name} />
          ) : currentView === 'proposals' ? (
            <ProposalList groupId={selectedGroup.id} />
          ) : currentView === 'chats' ? (
            <ChatList />
          ) : (
            <ThankCardList />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight drop-shadow mb-1">내 그룹</h2>
          <p className="text-gold-700 font-medium">가입한 그룹들을 확인하고 관리해보세요</p>
        </div>
        <div className="flex space-x-3">
          <PremiumButton
            variant="secondary"
            onClick={() => setJoinModalOpen(true)}
          >
            🔑 그룹 가입
          </PremiumButton>
          <PremiumButton
            onClick={() => setCreateModalOpen(true)}
          >
            ➕ 새 그룹
          </PremiumButton>
        </div>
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

      {/* 그룹 목록 */}
      {groups.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gradient-to-br from-gold-400 via-navy-800 to-navy-900 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-premium-lg">
            <svg className="w-10 h-10 text-gold-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.196-2.196M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.196-2.196M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-extrabold gradient-text font-premium tracking-tight mb-2">아직 가입한 그룹이 없습니다</h3>
          <p className="text-gold-700 font-medium mb-6">새로운 그룹을 만들거나 초대 코드로 기존 그룹에 가입해보세요</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <PremiumButton onClick={() => setCreateModalOpen(true)}>
              첫 번째 그룹 만들기
            </PremiumButton>
            <PremiumButton variant="secondary" onClick={() => setJoinModalOpen(true)}>
              그룹 가입하기
            </PremiumButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {groups.map((group) => (
            <PremiumCard key={group.id} className="relative bg-gradient-to-br from-gold-50 via-white to-gold-100 border-2 border-gold-100">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-navy-900 mb-2">{group.name}</h3>
                  {group.description && (
                    <p className="text-gold-700 text-sm mb-3 line-clamp-2">{group.description}</p>
                  )}
                </div>
                {currentUser?.uid === group.createdBy && (
                  <span className="bg-gold-100 text-gold-700 text-xs font-bold px-2 py-1 rounded-full shadow">관리자</span>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-gold-700 font-medium">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.196-2.196M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.196-2.196M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    멤버 {group.members.length}명
                  </div>
                  <button
                    onClick={() => copyInviteCode(group.inviteCode)}
                    className="flex items-center text-gold-700 hover:text-gold-900 font-bold transition-colors"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    {group.inviteCode}
                  </button>
                </div>

                <div className="flex space-x-2">
                  <PremiumButton
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedGroup(group);
                      setCurrentView('items');
                    }}
                  >
                    물건 보기
                  </PremiumButton>
                  {currentUser?.uid === group.createdBy && (
                    <PremiumButton
                      size="sm"
                      variant="secondary"
                      onClick={() => {/* TODO: 그룹 설정 모달 */}}
                    >
                      설정
                    </PremiumButton>
                  )}
                </div>
              </div>
            </PremiumCard>
          ))}
        </div>
      )}

      {/* 모달들 */}
      <CreateGroupModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onGroupCreated={handleGroupCreated}
      />

      <JoinGroupModal
        isOpen={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        onGroupJoined={handleGroupJoined}
      />
    </div>
  );
};

export default GroupList;