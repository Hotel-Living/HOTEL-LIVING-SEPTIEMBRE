import React, { useState, useEffect } from 'react';
import { SplashScreen } from './SplashScreen';

interface SplashScreenWrapperProps {
  children: React.ReactNode;
}

export function SplashScreenWrapper({ children }: SplashScreenWrapperProps) {
  const [showSplash, setShowSplash] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  useEffect(() => {
    // Check if this is the first load in this session
    const hasSeenSplash = sessionStorage.getItem('has-seen-splash');
    
    if (hasSeenSplash) {
      setShowSplash(false);
      setIsFirstLoad(false);
    } else {
      // Mark as seen for this session
      sessionStorage.setItem('has-seen-splash', 'true');
    }
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    setIsFirstLoad(false);
  };

  if (showSplash && isFirstLoad) {
    return (
      <>
        {/* Preload the page content in the background */}
        <div className="opacity-0 pointer-events-none absolute">
          {children}
        </div>
        <SplashScreen onComplete={handleSplashComplete} />
      </>
    );
  }

  return <>{children}</>;
}