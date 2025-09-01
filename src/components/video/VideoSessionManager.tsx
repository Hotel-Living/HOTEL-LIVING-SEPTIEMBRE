import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SessionVideoPlayer } from './SessionVideoPlayer';
import { useTranslation } from '@/hooks/useTranslation';

interface VideoSessionManagerProps {
  onVideoStateChange?: (isVideoVisible: boolean) => void;
}

export const VideoSessionManager: React.FC<VideoSessionManagerProps> = ({ onVideoStateChange }) => {
  const [showVideo, setShowVideo] = useState(false);
  const { language } = useTranslation();
  const location = useLocation();

  // Check if current route should exclude video - EXPANDED RESTRICTIONS
  const shouldExcludeVideo = () => {
    const pathname = location.pathname;
    const excludedPaths = [
      '/association/',
      '/login', '/sign-in', '/signin', '/signing', '/signingPersonal',
      '/admin-login', '/entrada-admin', '/admin-restore',
      '/hotel-login', '/promoter-login', '/association-login',
      '/register', '/signup', '/hotel-register', '/hotel-signup',
      '/promoter-register', '/promoter-signup', '/association-register', '/association-signup',
      '/user-register', '/user-signup',
      '/auth', '/authentication',
      '/videos', // Dedicated videos page
      '/dashboard', '/dashboard-hotel', '/dashboard-admin', '/panel', '/agentes', '/admin', '/hotel', '/promoter', '/user', '/profile'
    ];
    
    return excludedPaths.some(path => pathname.startsWith(path)) || 
           pathname.includes('/dashboard') || 
           pathname.includes('/panel') ||
           pathname.includes('/admin');
  };

  useEffect(() => {
    // Check if video has already been shown this session or if on excluded route
    const videoShown = sessionStorage.getItem('session-video-shown');
    
    if (!videoShown && !shouldExcludeVideo()) {
      // Small delay to ensure page is fully loaded
      const timer = setTimeout(() => {
        setShowVideo(true);
        onVideoStateChange?.(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [onVideoStateChange, location.pathname]);

  const handleCloseVideo = () => {
    setShowVideo(false);
    onVideoStateChange?.(false);
  };

  // If language changes before video is shown, update the video selection
  useEffect(() => {
    if (showVideo) {
      // Video is already showing, it will use the current language
      // The SessionVideoPlayer component will handle the language detection
    }
  }, [language, showVideo]);

  if (!showVideo) {
    return null;
  }

  return <SessionVideoPlayer onClose={handleCloseVideo} />;
};