
import React from "react";
import { useTranslationWithFallback } from "@/hooks/useTranslationWithFallback";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { HotelCardStars } from "./HotelCard/components/HotelCardStars";
import { HotelCardPrice } from "./HotelCard/components/HotelCardPrice";
import { Heart } from "lucide-react";
import { OptimizedImage } from "@/components/ui/optimized-image";

interface Theme {
  id: string;
  name: string;
}

interface Activity {
  activities?: {
    name: string;
  };
}

interface HotelCardProps {
  id: string;
  name: string;
  city?: string;
  country?: string;
  stars?: number;
  pricePerMonth?: number;
  themes?: Theme[];
  image?: string;
  availableMonths?: string[];
  rates?: Record<string, number>;
  hotel_themes?: Array<{
    themes?: {
      name: string;
    };
  }>;
  hotel_activities?: Activity[];
  meal_plans?: string[];
  location?: string;
  thumbnail?: string;
  onClick?: () => void;
}

export const HotelCard = React.memo<HotelCardProps>(({
  id,
  name,
  city,
  country,
  stars = 0,
  pricePerMonth,
  themes = [],
  image,
  rates,
  hotel_themes = [],
  hotel_activities = [],
  onClick
}) => {
  const navigate = useNavigate();
  const { t } = useTranslationWithFallback();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/hotel/${id}`);
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Handle favorite functionality here
  };

  // Get affinities from hotel themes
  const affinities = hotel_themes
    ?.map(ht => ht.themes?.name)
    .filter(Boolean)
    .slice(0, 3) || [];

  // Get activities from hotel activities
  const activities = hotel_activities
    ?.map(ha => ha.activities?.name)
    .filter(Boolean)
    .slice(0, 3) || [];

  console.log("🏨 Hotel Card Debug:", {
    hotelId: id,
    hotelName: name,
    affinities,
    activities,
    hotel_themes,
    hotel_activities
  });

  console.log("🏨 Hotel Card Rendering:", name, "with city:", city, "country:", country);

  return (
    <div 
      style={{
        boxShadow: '0 0 100px rgba(0,200,255,1), 0 0 200px rgba(0,200,255,0.8), 0 0 300px rgba(0,200,255,0.6)',
        border: '3px solid rgba(0,200,255,0.8)',
        borderRadius: '12px',
        padding: '4px',
        width: '100%',
        maxWidth: '100%',
        flex: '1 1 auto',
        display: 'block'
      }}
    >
      <Card 
        className="bg-gradient-to-b from-purple-800 to-purple-900 text-white cursor-pointer transition-all duration-300 overflow-hidden h-full flex flex-col"
        onClick={handleClick}
        style={{
          boxShadow: '0 0 80px rgba(0,200,255,1), 0 0 160px rgba(0,200,255,0.8), 0 0 240px rgba(0,200,255,0.6)',
          border: '2px solid rgba(0,200,255,0.5)',
          width: '100%',
          maxWidth: '100%',
          flex: '1 1 auto',
          display: 'block'
        }}
      >
      {/* Hotel Image */}
      <div className="relative h-48 overflow-hidden">
        <OptimizedImage
          src={image || "https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400&q=50"}
          alt={name}
          className="w-full h-full object-cover"
          fallbackSrc="https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400&q=50"
          lazy={true}
          style={{ width: '100%', maxWidth: '100%' }}
        />
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 p-2 bg-[#68178D]/20 hover:bg-[#68178D]/40 rounded-full transition-colors"
          aria-label={`Add ${name} to favorites`}
        >
          <Heart className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Card Content */}
      <CardContent className="p-3 sm:p-4 flex-1 flex flex-col">
        {/* Hotel Name - Fixed height container for uniform alignment */}
        <div className="h-12 sm:h-14 flex items-center justify-center mb-2">
          <h3 className="text-lg sm:text-xl font-bold text-center line-clamp-2 flex items-center">
            {name}
          </h3>
        </div>

        {/* Location - Centered */}
        <p className="text-white/80 text-sm sm:text-base mb-3 text-center">
          {city && country ? t('system:location.cityCountry', { city, country }) : city || country || t('system:location.notSpecified')}
        </p>

        {/* Stars - Centered and at fixed position */}
        <div className="flex justify-center mb-4">
          <HotelCardStars stars={stars} />
        </div>

        {/* Affinities Section - Block 1 */}
        <div className="mb-4 text-center min-h-[60px] flex flex-col justify-center">
          {affinities.length > 0 ? (
            <>
              <p className="text-sm text-white mb-2 font-semibold">
                IDEAL FOR THOSE WHO ENJOY:
              </p>
              <div className="flex flex-wrap justify-center gap-1">
                {affinities.map((affinity, index) => (
                  <span
                    key={`affinity-${index}`}
                    className="bg-purple-600/60 text-xs px-2 py-1 rounded-full text-white border border-purple-400/30"
                  >
                    {affinity}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="h-full"></div>
          )}
        </div>

        {/* Activities Section - Block 2 */}
        <div className="mb-4 text-center min-h-[60px] flex flex-col justify-center">
          {activities.length > 0 ? (
            <>
              <p className="text-sm text-white mb-2 font-semibold">
                EXPERIENCES YOU WILL ENJOY:
              </p>
              <div className="flex flex-wrap justify-center gap-1">
                {activities.map((activity, index) => (
                  <span
                    key={`activity-${index}`}
                    className="text-xs px-2 py-1 rounded-full text-white border border-green-400/30"
                    style={{ backgroundColor: '#68178D' }}
                  >
                    {activity}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="h-full"></div>
          )}
        </div>

        {/* Price - Centered */}
        <div className="mt-auto text-center">
          <HotelCardPrice 
            rates={rates} 
            pricePerMonth={pricePerMonth} 
            currency="EUR"
          />
        </div>
      </CardContent>
    </Card>
    </div>
  );
});
