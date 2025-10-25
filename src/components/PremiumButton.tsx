import React from 'react';

interface PremiumButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const PremiumButton: React.FC<PremiumButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  className = ''
}) => {
  const baseClasses = "font-medium rounded-2xl transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-2 shadow-premium hover:shadow-premium-lg active:scale-95";

  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  const variantClasses = {
    primary: "bg-gradient-premium text-white hover:brightness-110 dark:bg-gradient-to-br dark:from-navy-900 dark:to-gold-600 dark:text-gold-200",
    secondary: "bg-white text-navy-800 border border-gold-200 hover:bg-gold-50 hover:text-gold-700 dark:bg-navy-900 dark:text-gold-200 dark:border-navy-800 dark:hover:bg-navy-800 dark:hover:text-gold-300",
    outline: "border-2 border-gold-400 text-gold-700 bg-transparent hover:bg-gold-50 hover:border-gold-500 dark:border-gold-600 dark:text-gold-200 dark:bg-transparent dark:hover:bg-navy-900 dark:hover:border-gold-400"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4 mr-1 text-gold-400" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};

export default PremiumButton;