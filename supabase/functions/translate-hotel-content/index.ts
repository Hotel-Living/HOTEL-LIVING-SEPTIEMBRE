import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TranslationRequest {
  hotelId: string;
  targetLanguage: 'en' | 'es' | 'pt' | 'ro';
  sourceLanguage?: 'en' | 'es' | 'pt' | 'ro';
  content: {
    name: string;
    description?: string;
    ideal_guests?: string;
    atmosphere?: string;
    perfect_location?: string;
  };
}

const languageNames: Record<string, string> = {
  'en': 'English',
  'es': 'Spanish',
  'pt': 'Portuguese', 
  'ro': 'Romanian'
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
    const { hotelId, targetLanguage, sourceLanguage = 'en', content }: TranslationRequest = await req.json();

    console.log(`Starting translation for hotel ${hotelId} to ${targetLanguage}`);

    // Check if translation already exists
    const { data: existingTranslation, error: checkError } = await supabase
      .from('hotel_translations')
      .select('id, translation_status')
      .eq('hotel_id', hotelId)
      .eq('language_code', targetLanguage)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing translation:', checkError);
    }

    if (existingTranslation && existingTranslation.translation_status === 'completed') {
      console.log(`Translation already exists for hotel ${hotelId} in ${targetLanguage}`);
      return new Response(JSON.stringify({
        success: true,
        message: 'Translation already exists',
        translation: existingTranslation
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Create or update translation record with pending status
    const { error: upsertError } = await supabase
      .from('hotel_translations')
      .upsert({
        hotel_id: hotelId,
        language_code: targetLanguage,
        translation_status: 'pending',
        auto_generated: true
      }, {
        onConflict: 'hotel_id,language_code'
      });

    if (upsertError) {
      throw new Error(`Failed to create translation record: ${upsertError.message}`);
    }

    // Prepare translation prompts
    const sourceLang = languageNames[sourceLanguage];
    const targetLang = languageNames[targetLanguage];
    
    const translateText = async (text: string, context: string): Promise<string> => {
      if (!text || text.trim() === '') return '';
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are a professional translator specializing in hotel and tourism content. Translate the following ${sourceLang} text to ${targetLang}. Maintain the original tone, style, and marketing appeal. For ${context}, ensure the translation sounds natural and appealing to ${targetLang} speakers. Return only the translated text without any additional formatting or explanation.`
            },
            {
              role: 'user',
              content: text
            }
          ],
          temperature: 0.3,
          max_tokens: 1000
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content?.trim() || '';
    };

    // Translate all content with rate limiting
    const translations: any = {};
    
    if (content.name) {
      translations.translated_name = await translateText(content.name, 'hotel name');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Rate limit
    }

    if (content.description) {
      translations.translated_description = await translateText(content.description, 'hotel description');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    if (content.ideal_guests) {
      translations.translated_ideal_guests = await translateText(content.ideal_guests, 'ideal guests description');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    if (content.atmosphere) {
      translations.translated_atmosphere = await translateText(content.atmosphere, 'hotel atmosphere description');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    if (content.perfect_location) {
      translations.translated_perfect_location = await translateText(content.perfect_location, 'location description');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Update translation record with completed translations
    const { data: updatedTranslation, error: updateError } = await supabase
      .from('hotel_translations')
      .update({
        ...translations,
        translation_status: 'completed',
        updated_at: new Date().toISOString()
      })
      .eq('hotel_id', hotelId)
      .eq('language_code', targetLanguage)
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to update translation: ${updateError.message}`);
    }

    console.log(`Translation completed for hotel ${hotelId} to ${targetLanguage}`);

    return new Response(JSON.stringify({
      success: true,
      translation: updatedTranslation,
      message: `Hotel content successfully translated to ${targetLanguage.toUpperCase()}`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Translation error:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Translation failed'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});