import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function Logo({ className = '', size = 'md', showText = true }: LogoProps) {
  const sizes = {
    sm: { icon: 32, text: 'text-lg' },
    md: { icon: 40, text: 'text-xl' },
    lg: { icon: 56, text: 'text-3xl' },
  };

  const currentSize = sizes[size];

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <svg 
        width={currentSize.icon} 
        height={currentSize.icon} 
        viewBox="160 100 190 200" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <g id="icon">
          {/* Main Document Body */}
          <path 
            d="M185 110H285L340 165V275C340 286.046 331.046 295 320 295H190C178.954 295 170 286.046 170 275V125C170 116.716 176.716 110 185 110Z" 
            stroke="#2563EB" 
            strokeWidth="12" 
            strokeLinejoin="round"
          />
          
          {/* Folded Corner */}
          <path d="M288 112V148C288 156.284 294.716 163 303 163H338" stroke="#2563EB" strokeWidth="1" fill="none"/>
          <path d="M288 112L338 163H303C294.716 163 288 156.284 288 148V112Z" fill="#8EBAFF"/>

          {/* Content Lines */}
          <rect x="204" y="152" width="53" height="9" rx="4.5" fill="#2563EB"/>
          <rect x="204" y="176" width="91" height="9" rx="4.5" fill="#2563EB"/>
          
          {/* Checkbox and side line */}
          <rect x="204" y="201" width="24" height="21" rx="5" stroke="#2563EB" strokeWidth="4.5"/>
          <rect x="240" y="207" width="56" height="9" rx="4.5" fill="#2563EB"/>

          {/* Submit Button */}
          <rect x="204" y="235" width="76" height="28" rx="14" fill="#0066FF"/>
          <path d="M232 249L238 255L252 241" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
      </svg>
      
      {showText && (
        <div className="flex flex-col -space-y-1">
          <span className={`${currentSize.text} font-black tracking-tighter text-[#090E2D] leading-none`}>
            form<span className="text-[#0066FF]">snap</span>
          </span>
          <span className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#090E2D]/40 leading-none">
            Analytics Cloud
          </span>
        </div>
      )}
    </div>
  );
}
