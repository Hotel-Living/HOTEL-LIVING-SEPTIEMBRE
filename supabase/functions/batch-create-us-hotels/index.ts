import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('🚀 Starting batch-create-us-hotels function...')
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('📋 Starting creation of 15 US hotels...')

    // Fetch available themes and activities from database
    const { data: allThemes } = await supabase
      .from('themes')
      .select('id, name')
      .eq('level', 1)

    const { data: allActivities } = await supabase
      .from('activities')
      .select('id, name')

    console.log(`📊 Found ${allThemes?.length || 0} themes and ${allActivities?.length || 0} activities`)

    // Get demo owner ID or create one
    let demoOwnerId: string
    
    const { data: adminUsers } = await supabase
      .from('admin_users')
      .select('id')
      .limit(1)
    
    if (adminUsers && adminUsers.length > 0) {
      demoOwnerId = adminUsers[0].id
      console.log('✅ Using existing admin user as demo owner:', demoOwnerId)
    } else {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'hotel_owner')
        .limit(1)
      
      if (profiles && profiles.length > 0) {
        demoOwnerId = profiles[0].id
        console.log('✅ Using existing profile as demo owner:', demoOwnerId)
      } else {
        console.log('❌ No admin users or profiles found, cannot create hotels')
        return new Response(
          JSON.stringify({
            success: false,
            message: 'No demo owner found to assign hotels',
            stats: { total: 15, successful: 0, failed: 15 }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    const hotels = [
      {
        name: "Riverside Inn Boise",
        city: "Boise",
        state: "Idaho",
        country: "USA",
        address: "1625 S Capitol Blvd, Boise, ID 83706",
        latitude: 43.6150,
        longitude: -116.2023,
        rating: 3.8,
        description: "A comfortable inn located along the Boise River with easy access to downtown attractions."
      },
      {
        name: "Desert Springs Hotel",
        city: "Tucson",
        state: "Arizona", 
        country: "USA",
        address: "5900 E Speedway Blvd, Tucson, AZ 85712",
        latitude: 32.2226,
        longitude: -110.8739,
        rating: 4.1,
        description: "Modern hotel in the Sonoran Desert featuring southwestern architecture and desert views."
      },
      {
        name: "Capitol Hill Suites",
        city: "Little Rock",
        state: "Arkansas",
        country: "USA", 
        address: "1619 Rebsamen Park Rd, Little Rock, AR 72202",
        latitude: 34.7465,
        longitude: -92.2896,
        rating: 3.9,
        description: "Business-friendly hotel near the Arkansas River with modern amenities."
      },
      {
        name: "Coastal Breeze Inn", 
        city: "Wilmington",
        state: "North Carolina",
        country: "USA",
        address: "2828 Market St, Wilmington, NC 28403",
        latitude: 34.2104,
        longitude: -77.8868,
        rating: 4.0,
        description: "Charming coastal hotel minutes from historic downtown and beautiful beaches."
      },
      {
        name: "Mountain View Lodge",
        city: "Missoula",
        state: "Montana",
        country: "USA",
        address: "2775 Expo Pkwy, Missoula, MT 59808", 
        latitude: 46.8721,
        longitude: -113.9940,
        rating: 3.7,
        description: "Lodge-style hotel offering stunning mountain views and outdoor recreation access."
      },
      {
        name: "Prairie Wind Hotel",
        city: "Grand Forks",
        state: "North Dakota",
        country: "USA",
        address: "1210 N 47th St, Grand Forks, ND 58203",
        latitude: 47.9253,
        longitude: -97.0329,
        rating: 3.6,
        description: "Contemporary hotel in the heart of the Red River Valley with prairie views."
      },
      {
        name: "Bluegrass Inn",
        city: "Bowling Green", 
        state: "Kentucky",
        country: "USA",
        address: "1953 Mel Browning St, Bowling Green, KY 42104",
        latitude: 36.9685,
        longitude: -86.4808,
        rating: 3.8,
        description: "Family-owned hotel celebrating Kentucky's bluegrass heritage and Southern hospitality."
      },
      {
        name: "Riverfront Hotel",
        city: "Davenport",
        state: "Iowa", 
        country: "USA",
        address: "226 W 4th St, Davenport, IA 52801",
        latitude: 41.5236,
        longitude: -90.5776,
        rating: 4.2,
        description: "Historic riverfront hotel overlooking the mighty Mississippi River."
      },
      {
        name: "Garden District Hotel",
        city: "Shreveport",
        state: "Louisiana",
        country: "USA",
        address: "2015 E 70th St, Shreveport, LA 71105",
        latitude: 32.4668,
        longitude: -93.7593,
        rating: 3.9,
        description: "Boutique hotel in a charming neighborhood with Southern charm and hospitality."
      },
      {
        name: "Pine Forest Retreat",
        city: "Augusta",
        state: "Maine",
        country: "USA",
        address: "65 State St, Augusta, ME 04330",
        latitude: 44.3106,
        longitude: -69.7795,
        rating: 3.8,
        description: "Peaceful retreat surrounded by Maine's beautiful pine forests and lakes."
      },
      {
        name: "Casino District Hotel",
        city: "Atlantic City",
        state: "New Jersey",
        country: "USA",
        address: "2831 Boardwalk, Atlantic City, NJ 08401",
        latitude: 39.3643,
        longitude: -74.4229,
        rating: 4.0,
        description: "Modern hotel near the famous boardwalk and entertainment district."
      },
      {
        name: "High Desert Inn",
        city: "Albuquerque",
        state: "New Mexico",
        country: "USA",
        address: "6000 Pan American Fwy NE, Albuquerque, NM 87109",
        latitude: 35.0844,
        longitude: -106.6504,
        rating: 3.7,
        description: "Southwestern-style hotel showcasing New Mexico's unique high desert landscape."
      },
      {
        name: "Silicon Valley Suites",
        city: "Fremont",
        state: "California",
        country: "USA",
        address: "46100 Landing Pkwy, Fremont, CA 94538",
        latitude: 37.5485,
        longitude: -121.9886,
        rating: 4.1,
        description: "Tech-friendly hotel in the heart of Silicon Valley with modern business amenities."
      },
      {
        name: "Buckeye State Hotel",
        city: "Columbus",
        state: "Ohio",
        country: "USA",
        address: "750 Yard St, Columbus, OH 43212",
        latitude: 39.9612,
        longitude: -83.0007,
        rating: 3.9,
        description: "Contemporary hotel near Ohio State University with collegiate atmosphere."
      },
      {
        name: "Steel City Lodge",
        city: "Pittsburgh",
        state: "Pennsylvania", 
        country: "USA",
        address: "3454 Forbes Ave, Pittsburgh, PA 15213",
        latitude: 40.4406,
        longitude: -79.9959,
        rating: 4.0,
        description: "Industrial-chic hotel celebrating Pittsburgh's steel heritage and modern renaissance."
      }
    ]

    const results = []
    let successful = 0
    let failed = 0

    for (const hotel of hotels) {
      try {
        console.log(`🏨 Creating hotel: ${hotel.name} in ${hotel.city}, ${hotel.state}`)

        // Get authentic images
        const images = await fetchHotelImages(hotel.name, hotel.city)
        console.log(`📸 Fetched ${images.length} images for ${hotel.name}`)

        // Create hotel record
        const { data: hotelData, error: hotelError } = await supabase
          .from('hotels')
          .insert({
            name: hotel.name,
            city: hotel.city,
            state: hotel.state,
            country: hotel.country,
            address: hotel.address,
            latitude: hotel.latitude,
            longitude: hotel.longitude,
            rating: hotel.rating,
            description: hotel.description,
            status: 'approved',
            owner_id: demoOwnerId,
            price_per_month: calculateBasePrice(hotel.city), // Use city instead of state
            property_type: 'Hotel',
            category: ['Fremont', 'Atlantic City', 'Pittsburgh', 'Columbus'].includes(hotel.city) ? 4 : 3
          })
          .select()
          .single()

        if (hotelError) {
          console.error(`❌ Error creating hotel ${hotel.name}:`, hotelError)
          results.push({
            hotel: hotel.name,
            success: false,
            error: hotelError.message
          })
          failed++
          continue
        }

        const hotelId = hotelData.id
        console.log(`✅ Created hotel ${hotel.name} with ID: ${hotelId}`)

        // Assign themes and activities
        if (allThemes && allActivities) {
          await assignHotelThemesAndActivities(supabase, hotelId, allThemes, allActivities, successful)
        }

        // Create hotel images
        for (const imageUrl of images) {
          await supabase
            .from('hotel_images')
            .insert({
              hotel_id: hotelId,
              image_url: imageUrl,
              alt_text: `${hotel.name} view`,
              is_primary: images.indexOf(imageUrl) === 0
            })
        }

        // Create rates structure for the hotel
        const packages = generatePackages(hotel.city, hotel.state)
        const ratesStructure = generateRatesStructure(hotel.city)
        
        // Update hotel with rates structure
        await supabase
          .from('hotels')
          .update({ rates: ratesStructure })
          .eq('id', hotelId)

        // Calculate proportional 29-day price from packages
        const proportionalPrice = calculateProportionalMonthlyPrice(packages)
        
        // Update hotel with calculated monthly price
        await supabase
          .from('hotels')
          .update({ price_per_month: proportionalPrice })
          .eq('id', hotelId)

        // Trigger automatic translations for all languages
        console.log(`🌐 Triggering translations for hotel ${hotel.name}...`)
        try {
          const hotelContent = {
            name: hotel.description,
            description: hotel.description,
            ideal_guests: generateIdealGuests(hotel.city, hotel.state),
            atmosphere: generateAtmosphere(hotel.city, hotel.state),
            perfect_location: generatePerfectLocation(hotel.city, hotel.state)
          }

          // Trigger translations for each target language
          const targetLanguages = ['es', 'pt', 'ro']
          for (const language of targetLanguages) {
            try {
              await supabase.functions.invoke('translate-hotel-content', {
                body: {
                  hotelId: hotelId,
                  targetLanguage: language,
                  content: hotelContent
                }
              })
              console.log(`✅ Translation triggered for ${hotel.name} in ${language}`)
              // Add delay to prevent rate limiting
              await new Promise(resolve => setTimeout(resolve, 1000))
            } catch (translationError) {
              console.warn(`⚠️ Translation failed for ${hotel.name} in ${language}:`, translationError)
              // Continue with other translations even if one fails
            }
          }
        } catch (error) {
          console.warn(`⚠️ Translation process failed for ${hotel.name}:`, error)
          // Don't fail the hotel creation if translation fails
        }

        results.push({
          hotel: hotel.name,
          success: true,
          id: hotelId,
          city: hotel.city,
          state: hotel.state
        })
        successful++

      } catch (error) {
        console.error(`❌ Exception creating hotel ${hotel.name}:`, error)
        results.push({
          hotel: hotel.name,
          success: false,
          error: error.message
        })
        failed++
      }
    }

    console.log(`✅ Batch completed: ${successful} successful, ${failed} failed`)

    // Retroactively assign themes and activities to existing hotels
    if (allThemes && allActivities) {
      console.log('🔄 Checking existing hotels for missing themes/activities...')
      const { data: existingHotels } = await supabase
        .from('hotels')
        .select(`
          id, name,
          hotel_themes(theme_id),
          hotel_activities(activity_id)
        `)
        .eq('status', 'approved')

      if (existingHotels) {
        for (const hotel of existingHotels) {
          const hasThemes = hotel.hotel_themes && hotel.hotel_themes.length > 0
          const hasActivities = hotel.hotel_activities && hotel.hotel_activities.length > 0
          
          if (!hasThemes || !hasActivities) {
            console.log(`🔧 Fixing ${hotel.name} - themes: ${hasThemes}, activities: ${hasActivities}`)
            await assignHotelThemesAndActivities(supabase, hotel.id, allThemes, allActivities, 0)
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: successful > 0,
        message: successful > 0 ? `Successfully created ${successful} hotels` : 'Failed to create US hotels',
        results,
        stats: {
          total: hotels.length,
          successful,
          failed
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('❌ Edge function error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Edge function error: ' + error.message,
        stats: { total: 15, successful: 0, failed: 15 }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})

async function fetchHotelImages(hotelName: string, city: string): Promise<string[]> {
  try {
    const accessKey = Deno.env.get('UNSPLASH_ACCESS_KEY')
    if (!accessKey) {
      console.log('Unsplash API key not found, using placeholder images')
      // Return some generic hotel images for demo purposes
      const defaultImages = [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa'
      ]
      return defaultImages
    }

    const query = `${hotelName} ${city} hotel`
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=2&orientation=landscape`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`
        }
      }
    )

    if (!response.ok) {
      console.log('Unsplash API error:', response.status)
      // Return generic hotel images as fallback
      const defaultImages = [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa'
      ]
      return defaultImages
    }

    const data = await response.json()
    const images = data.results?.slice(0, 2).map((img: any) => img.urls.regular) || []
    
    if (images.length > 0) {
      return images
    } else {
      // Return generic hotel images as fallback
      const defaultImages = [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa'
      ]
      return defaultImages
    }
  } catch (error) {
    console.log('Error fetching images:', error)
    // Return generic hotel images as fallback
    const defaultImages = [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa'
    ]
    return defaultImages
  }
}

function generatePackages(city: string, state: string) {
  const packages = []
  
  // Fixed durations according to specification
  const durations = [8, 15, 22, 29]
  
  // Determine hotel category based on city (3 or 4 star)
  const is4Star = ['Fremont', 'Atlantic City', 'Pittsburgh', 'Columbus'].includes(city)
  const category = is4Star ? 4 : 3
  
  // Generate dynamic service level for variety (lodging-only to full-board)
  const serviceFactor = 0.5 + Math.random() * 0.4 // Random factor between 0.5-0.9
  const isFullBoard = serviceFactor > 0.7
  
  // Maximum reference pricing table per room (USD) - from user's reference tables
  const maxPricingTable = {
    3: {
      8: { double: 1300, single: 1000 },   // $1,300 per room max, $1,000 single max
      15: { double: 1600, single: 1200 },  // $1,600 per room max, $1,200 single max
      22: { double: 1800, single: 1400 },  // $1,800 per room max, $1,400 single max
      29: { double: 2000, single: 1500 }   // $2,000 per room max, $1,500 single max
    },
    4: {
      8: { double: 1500, single: 1200 },   // $1,500 per room max, $1,200 single max
      15: { double: 2000, single: 1500 },  // $2,000 per room max, $1,500 single max
      22: { double: 2500, single: 1900 },  // $2,500 per room max, $1,900 single max
      29: { double: 3000, single: 2200 }   // $3,000 per room max, $2,200 single max
    }
  }

  // Create packages for all 4 durations
  for (const duration of durations) {
    const maxRoomPrices = maxPricingTable[category][duration]
    
    // Calculate dynamic pricing within 50%-90% of maximum reference tariffs
    const doubleRoomPrice = Math.round(maxRoomPrices.double * serviceFactor)
    const singleRoomPrice = Math.round(maxRoomPrices.single * serviceFactor)
    
    // Double room package (price per person = room price / 2)
    packages.push({
      name: `${duration}-Day Double Room Package`,
      duration_days: duration,
      price_per_person: Math.round(doubleRoomPrice / 2), // Per person for double room
      max_guests: 2,
      available_rooms: Math.floor(Math.random() * 7) + 3, // 3-9 rooms
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      includes_meals: isFullBoard,
      includes_laundry: duration >= 29 || isFullBoard,
      room_type: 'double'
    })
    
    // Single room package
    packages.push({
      name: `${duration}-Day Single Room Package`,
      duration_days: duration,
      price_per_person: singleRoomPrice, // Per person for single room
      max_guests: 1,
      available_rooms: Math.floor(Math.random() * 5) + 2, // 2-6 rooms
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      includes_meals: isFullBoard,
      includes_laundry: duration >= 29 || isFullBoard,
      room_type: 'single'
    })
  }

  return packages
}

function generateRatesStructure(city: string) {
  // Determine hotel category based on city (3 or 4 star)
  const is4Star = ['Fremont', 'Atlantic City', 'Pittsburgh', 'Columbus'].includes(city)
  const category = is4Star ? 4 : 3
  
  // Generate dynamic service level for variety (50%-90% of maximum)
  const serviceFactor = 0.5 + Math.random() * 0.4 // Random factor between 0.5-0.9
  
  // Maximum reference pricing table per room (USD) - from user's reference tables
  const maxPricingTable = {
    3: {
      8: { double: 1300, single: 1000 },   // $1,300 per room max, $1,000 single max
      15: { double: 1600, single: 1200 },  // $1,600 per room max, $1,200 single max
      22: { double: 1800, single: 1400 },  // $1,800 per room max, $1,400 single max
      29: { double: 2000, single: 1500 }   // $2,000 per room max, $1,500 single max
    },
    4: {
      8: { double: 1500, single: 1200 },   // $1,500 per room max, $1,200 single max
      15: { double: 2000, single: 1500 },  // $2,000 per room max, $1,500 single max
      22: { double: 2500, single: 1900 },  // $2,500 per room max, $1,900 single max
      29: { double: 3000, single: 2200 }   // $3,000 per room max, $2,200 single max
    }
  }

  const durations = [8, 15, 22, 29]
  const rates: any = {}
  
  for (const duration of durations) {
    const maxRoomPrices = maxPricingTable[category][duration]
    
    // Calculate dynamic pricing within 50%-90% of maximum reference tariffs
    const doubleRoomPrice = Math.round(maxRoomPrices.double * serviceFactor)
    const singleRoomPrice = Math.round(maxRoomPrices.single * serviceFactor)
    
    // Store as per-person rates (double room price / 2, single room is full price)
    rates[`${duration}-double`] = Math.round(doubleRoomPrice / 2)  // Per person for double room
    rates[`${duration}-single`] = singleRoomPrice                  // Per person for single room
  }
  
  return rates
}

// This function is no longer used - pricing is now fixed per the predefined table

function calculateBasePrice(city: string): number {
  // Determine hotel category based on city (3 or 4 star)
  const is4Star = ['Fremont', 'Atlantic City', 'Pittsburgh', 'Columbus'].includes(city)
  const category = is4Star ? 4 : 3
  
  // Generate dynamic service level for variety (50%-90% of maximum)
  const serviceFactor = 0.5 + Math.random() * 0.4 // Random factor between 0.5-0.9
  
  // Maximum reference pricing for 29-day double room (per person)
  const max29DayPrices = {
    3: 1000, // $2,000 per room / 2 = $1,000 per person for 3-star
    4: 1500  // $3,000 per room / 2 = $1,500 per person for 4-star
  }
  
  // Calculate dynamic price within 50%-90% range
  return Math.round(max29DayPrices[category] * serviceFactor)
}

function calculateProportionalMonthlyPrice(packages: any[]): number {
  let lowestPerPersonPrice = Infinity
  
  for (const pkg of packages) {
    // For double rooms, price is already per person (room price / 2)
    // For single rooms, price is per person (full room price)
    // We want the lowest per-person price, which is typically 29-day double room
    
    if (pkg.room_type === 'double' && pkg.duration_days === 29) {
      // 29-day double room gives us the best per-person rate
      return pkg.price_per_person
    }
    
    // If no 29-day double room, calculate proportional price
    if (pkg.room_type === 'double') {
      const proportionalPrice = (pkg.price_per_person / pkg.duration_days) * 29
      if (proportionalPrice < lowestPerPersonPrice) {
        lowestPerPersonPrice = proportionalPrice
      }
    }
  }
  
  return lowestPerPersonPrice === Infinity ? 800 : Math.round(lowestPerPersonPrice)
}

function generateIdealGuests(city: string, state: string): string {
  const guestProfiles = {
    'Boise': 'Young professionals and outdoor enthusiasts seeking urban amenities with easy access to nature',
    'Tucson': 'Wellness travelers, cultural explorers, and winter residents attracted to desert landscapes',
    'Little Rock': 'Business travelers, government officials, and visitors exploring Arkansas heritage',
    'Wilmington': 'Beach lovers, history buffs, and families enjoying coastal Carolina charm',
    'Missoula': 'Adventure seekers, university visitors, and nature lovers exploring Big Sky country',
    'Grand Forks': 'Business travelers, university families, and visitors to the Red River Valley',
    'Bowling Green': 'Country music fans, university visitors, and travelers exploring Kentucky traditions',
    'Davenport': 'River enthusiasts, business travelers, and families exploring the Mississippi River region',
    'Shreveport': 'Cultural travelers, casino visitors, and guests enjoying Southern Louisiana hospitality',
    'Augusta': 'Government visitors, nature lovers, and guests seeking Maine\'s natural beauty',
    'Atlantic City': 'Entertainment seekers, business travelers, and visitors enjoying boardwalk attractions',
    'Albuquerque': 'Cultural explorers, art enthusiasts, and travelers experiencing Southwestern culture',
    'Fremont': 'Tech professionals, business travelers, and visitors to Silicon Valley',
    'Columbus': 'University visitors, business travelers, and guests exploring Ohio\'s capital city',
    'Pittsburgh': 'Business travelers, sports fans, and visitors exploring the Steel City renaissance'
  }
  return guestProfiles[city] || 'Travelers seeking comfortable accommodations and local experiences'
}

function generateAtmosphere(city: string, state: string): string {
  const atmospheres = {
    'Boise': 'Relaxed mountain-town atmosphere with modern amenities and outdoor accessibility',
    'Tucson': 'Tranquil desert ambiance with Southwest charm and wellness-focused environment',
    'Little Rock': 'Professional business atmosphere with Southern hospitality and Arkansas warmth',
    'Wilmington': 'Coastal casual atmosphere with historic charm and beachside relaxation',
    'Missoula': 'Mountain lodge atmosphere with rustic elegance and outdoor adventure spirit',
    'Grand Forks': 'Friendly Midwestern atmosphere with prairie views and community warmth',
    'Bowling Green': 'Classic Southern atmosphere with bluegrass charm and Kentucky hospitality',
    'Davenport': 'Historic riverfront atmosphere with Midwestern charm and scenic river views',
    'Shreveport': 'Vibrant Southern atmosphere with Louisiana culture and entertainment energy',
    'Augusta': 'Peaceful New England atmosphere with natural beauty and governmental sophistication',
    'Atlantic City': 'Exciting boardwalk atmosphere with entertainment energy and coastal excitement',
    'Albuquerque': 'High desert atmosphere with Southwest mystique and artistic inspiration',
    'Fremont': 'Tech-forward atmosphere with Silicon Valley innovation and modern business amenities',
    'Columbus': 'Collegiate atmosphere with urban energy and Ohio State University proximity',
    'Pittsburgh': 'Industrial heritage atmosphere with modern renaissance and steel city pride'
  }
  return atmospheres[city] || 'Comfortable and welcoming atmosphere with local character'
}

function generatePerfectLocation(city: string, state: string): string {
  const locations = {
    'Boise': 'Perfect for exploring Idaho capital attractions, Boise River activities, and accessing nearby mountain recreation',
    'Tucson': 'Ideal for visiting Sonoran Desert attractions, cultural sites, and enjoying year-round outdoor activities',
    'Little Rock': 'Excellent for government business, Arkansas River activities, and exploring state capital attractions',
    'Wilmington': 'Perfect for beach access, historic downtown exploration, and coastal North Carolina experiences',
    'Missoula': 'Ideal for university visits, outdoor recreation, and exploring Montana\'s natural wilderness',
    'Grand Forks': 'Great for university business, Red River Valley exploration, and experiencing North Dakota hospitality',
    'Bowling Green': 'Perfect for Kentucky tourism, bluegrass culture, and accessing Nashville attractions',
    'Davenport': 'Excellent for Mississippi River activities, business travel, and exploring Quad Cities area',
    'Shreveport': 'Ideal for entertainment venues, Louisiana culture, and business in northwest Louisiana',
    'Augusta': 'Perfect for government visits, Maine outdoor activities, and exploring New England charm',
    'Atlantic City': 'Ideal for boardwalk entertainment, gaming, and experiencing classic American resort culture',
    'Albuquerque': 'Perfect for Southwest cultural exploration, art districts, and New Mexico\'s unique high desert landscape',
    'Fremont': 'Excellent for Silicon Valley business, tech industry access, and Bay Area exploration',
    'Columbus': 'Ideal for Ohio State University visits, state government business, and central Ohio exploration',
    'Pittsburgh': 'Perfect for business travel, sports venues, and exploring Pennsylvania\'s cultural renaissance'
  }
  return locations[city] || 'Conveniently located for exploring local attractions and business activities'
}

async function assignHotelThemesAndActivities(
  supabase: any, 
  hotelId: string, 
  allThemes: any[], 
  allActivities: any[], 
  hotelIndex: number
) {
  try {
    // Select 3 distinct themes using rotation to ensure variety
    const shuffledThemes = [...allThemes].sort(() => 0.5 - Math.random())
    const selectedThemes = shuffledThemes.slice(hotelIndex % 3, (hotelIndex % 3) + 3)
    
    // Select 4 distinct activities using rotation to ensure variety  
    const shuffledActivities = [...allActivities].sort(() => 0.5 - Math.random())
    const selectedActivities = shuffledActivities.slice(hotelIndex % 4, (hotelIndex % 4) + 4)

    // Insert themes into hotel_themes junction table
    for (const theme of selectedThemes) {
      await supabase
        .from('hotel_themes')
        .insert({
          hotel_id: hotelId,
          theme_id: theme.id
        })
    }

    // Insert activities into hotel_activities junction table
    for (const activity of selectedActivities) {
      await supabase
        .from('hotel_activities')
        .insert({
          hotel_id: hotelId,
          activity_id: activity.id
        })
    }

    console.log(`✅ Assigned ${selectedThemes.length} themes and ${selectedActivities.length} activities to hotel ${hotelId}`)
  } catch (error) {
    console.error(`❌ Error assigning themes/activities to hotel ${hotelId}:`, error)
  }
}