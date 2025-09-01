import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { EnhancedAvatarAssistant } from "./EnhancedAvatarAssistant";
import { useTranslation } from "@/hooks/useTranslation";

const martinGif = "https://pgdzrvdwgoomjnnegkcn.supabase.co/storage/v1/object/public/avatar-gifs/8_Y_yo_soy_Martin_tengo_un_hotel.gif.gif";

export function HotelPageAvatar() {
  const [showAvatar, setShowAvatar] = useState(false);
  const { language } = useTranslation();
  const location = useLocation();

  // Check if Martin avatar was dismissed in this session
  const avatarDismissedKey = 'dismissed_avatar_martin';
  const isAvatarDismissed = sessionStorage.getItem(avatarDismissedKey) === 'true';

  useEffect(() => {
    // Only show Martin if not dismissed in this session
    if (!isAvatarDismissed) {
      // Delay avatar appearance on /hotels page: 60 seconds (60000ms)
      const delay = location.pathname === '/hotels' ? 60000 : 0;
      
      const timer = setTimeout(() => {
        setShowAvatar(true);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [isAvatarDismissed, location.pathname]);

  const getMessage = () => {
    // Custom 3-line messages for hotels page based on language
    switch (language) {
      case 'en':
        return "I'm a hotel\nexpert\ncan I help you?";
      case 'pt':
        return "Sou um especialista\nhoteleiro\nposso te ajudar?";
      case 'ro':
        return "Sunt expert\nhotelier\nte pot ajuta?";
      default: // Spanish
        return "Soy experto\nhotelero\n¿te puedo ayudar?";
    }
  };

  if (!showAvatar || isAvatarDismissed) return null;

  return (
    <EnhancedAvatarAssistant
      avatarId="martin"
      gif={martinGif}
      position="bottom-right"
      showMessage={true}
      message={getMessage()}
    />
  );
}