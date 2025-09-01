import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting batch translation process for all hotels');

    // Get all approved hotels that don't have complete translations
    const { data: hotels, error: hotelsError } = await supabase
      .from('hotels')
      .select(`
        id, name, description, ideal_guests, atmosphere, perfect_location,
        hotel_translations!left (
          language_code,
          translation_status
        )
      `)
      .eq('status', 'approved');

    if (hotelsError) {
      throw new Error(`Failed to fetch hotels: ${hotelsError.message}`);
    }

    if (!hotels || hotels.length === 0) {
      return new Response(JSON.stringify({
        success: true,
        message: 'No approved hotels found',
        processed: 0
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log(`Found ${hotels.length} approved hotels`);

    const targetLanguages = ['es', 'pt', 'ro'];
    let totalProcessed = 0;
    let totalErrors = 0;
    const results: any[] = [];

    // Process each hotel
    for (const hotel of hotels) {
      console.log(`Processing hotel: ${hotel.name} (${hotel.id})`);
      
      // Check which translations are missing or incomplete
      const existingTranslations = hotel.hotel_translations || [];
      const completedLanguages = existingTranslations
        .filter((t: any) => t.translation_status === 'completed')
        .map((t: any) => t.language_code);

      const missingLanguages = targetLanguages.filter(lang => !completedLanguages.includes(lang));

      if (missingLanguages.length === 0) {
        console.log(`Hotel ${hotel.name} already has all translations completed`);
        continue;
      }

      console.log(`Hotel ${hotel.name} needs translations for: ${missingLanguages.join(', ')}`);

      // Translate to each missing language
      for (const targetLanguage of missingLanguages) {
        try {
          console.log(`Translating hotel ${hotel.name} to ${targetLanguage}`);

          const translationRequest = {
            hotelId: hotel.id,
            targetLanguage,
            sourceLanguage: 'en',
            content: {
              name: hotel.name || '',
              description: hotel.description || '',
              ideal_guests: hotel.ideal_guests || '',
              atmosphere: hotel.atmosphere || '',
              perfect_location: hotel.perfect_location || ''
            }
          };

          // Call the translate-hotel-content function
          const { data: translationResult, error: translationError } = await supabase.functions.invoke(
            'translate-hotel-content',
            { body: translationRequest }
          );

          if (translationError) {
            console.error(`Translation error for ${hotel.name} to ${targetLanguage}:`, translationError);
            totalErrors++;
            results.push({
              hotel: hotel.name,
              language: targetLanguage,
              status: 'error',
              error: translationError.message
            });
          } else if (translationResult && translationResult.success) {
            console.log(`Successfully translated ${hotel.name} to ${targetLanguage}`);
            totalProcessed++;
            results.push({
              hotel: hotel.name,
              language: targetLanguage,
              status: 'success'
            });
          } else {
            console.error(`Translation failed for ${hotel.name} to ${targetLanguage}:`, translationResult);
            totalErrors++;
            results.push({
              hotel: hotel.name,
              language: targetLanguage,
              status: 'error',
              error: translationResult?.error || 'Unknown error'
            });
          }

          // Rate limiting between translations
          await new Promise(resolve => setTimeout(resolve, 2000));

        } catch (error) {
          console.error(`Error translating ${hotel.name} to ${targetLanguage}:`, error);
          totalErrors++;
          results.push({
            hotel: hotel.name,
            language: targetLanguage,
            status: 'error',
            error: error.message
          });
        }
      }

      // Rate limiting between hotels
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`Batch translation completed. Processed: ${totalProcessed}, Errors: ${totalErrors}`);

    return new Response(JSON.stringify({
      success: true,
      message: `Batch translation completed`,
      totalProcessed,
      totalErrors,
      results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Batch translation error:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Batch translation failed'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});