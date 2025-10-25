import React from 'react';

interface PremiumCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

const PremiumCard: React.FC<PremiumCardProps> = ({
  children,
  className = '',
  hover = true,
  padding = 'md',
  onClick
}) => {
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  return (
    <div
      onClick={onClick}
  className={`card-premium bg-white dark:bg-navy-900 dark:border-navy-800 dark:text-gold-200 border-2 border-gold-100 ${paddingClasses[padding]} ${hover ? 'hover:scale-[1.025] hover:shadow-premium-lg transition-transform' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      aria-pressed={onClick ? 'false' : undefined}
    >
      {children}
    </div>
  );
};

export default PremiumCard;