import React from 'react';
import NotificationBell from './notifications/NotificationBell';

interface AppHeaderProps {
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
}


const AppHeader: React.FC<AppHeaderProps> = ({
  title = "우리끼리 당근",
  showBackButton = false,
  onBackClick
}) => {
  return (
    <header className="bg-gradient-premium dark:bg-gradient-to-br dark:from-gray-900 dark:via-navy-900 dark:to-navy-800 shadow-premium-lg border-b border-gray-100 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <button
                onClick={onBackClick}
                className="p-2 rounded-full bg-white/60 hover:bg-gold-100 shadow transition-colors border border-gold-200"
                aria-label="뒤로가기"
              >
                <svg className="w-6 h-6 text-navy-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <div className="flex items-center space-x-3 select-none">
              <div className="w-12 h-12 bg-gradient-to-br from-navy-800 via-navy-700 to-gold-400 dark:from-navy-900 dark:via-navy-800 dark:to-gold-600 rounded-2xl flex items-center justify-center shadow-premium-lg">
                <span className="text-white text-2xl font-extrabold drop-shadow">🥕</span>
              </div>
              <h1 className="text-3xl font-extrabold gradient-text font-premium tracking-tight drop-shadow dark:text-gold-200">
                {title}
              </h1>
            </div>
          </div>

          <nav className="flex items-center space-x-2 md:space-x-4">
            <NotificationBell />
            <button className="hidden md:inline-flex items-center px-4 py-2 rounded-full bg-white/70 hover:bg-gold-100 border border-gold-200 shadow text-navy-800 font-semibold transition-all dark:bg-navy-900/80 dark:hover:bg-navy-800 dark:text-gold-200 dark:border-navy-800">
              서비스 소개
            </button>
            <button className="hidden md:inline-flex items-center px-4 py-2 rounded-full bg-white/70 hover:bg-gold-100 border border-gold-200 shadow text-navy-800 font-semibold transition-all dark:bg-navy-900/80 dark:hover:bg-navy-800 dark:text-gold-200 dark:border-navy-800">
              커뮤니티 가이드
            </button>
            <button className="p-1.5 rounded-full bg-gradient-to-r from-gold-400 to-navy-800 shadow hover:scale-105 transition-transform border-2 border-white dark:from-navy-900 dark:to-gold-600 dark:border-navy-800">
              <div className="w-9 h-9 flex items-center justify-center">
                <span className="text-white text-lg font-bold">U</span>
              </div>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;