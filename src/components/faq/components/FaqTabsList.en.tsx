
import React from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaqCategory } from "../types";
import { useIsMobile } from "@/hooks/use-mobile";

interface FaqTabsListENProps {
  faqCategories: FaqCategory[];
}

export function FaqTabsListEN({ faqCategories }: FaqTabsListENProps) {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
      <div className="flex justify-center mb-8">
        <div className="w-[85%]">
          <TabsList className="faq-block bg-[#7E26A6] rounded-md flex flex-col p-0 h-auto gap-0">
            {/* Row 1: GENERAL + BOOKING */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="general" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                GENERAL
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="booking" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                BOOKING
              </TabsTrigger>
            </div>
            
            {/* Row 2: DURING YOUR STAY + PAYMENT */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="stay" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                DURING YOUR STAY
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="payment" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                PAYMENT
              </TabsTrigger>
            </div>
            
            {/* Row 3: AFFINITIES + DIGITAL NOMADS */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="themes" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                AFFINITIES?
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="lifestyle" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                DIGITAL NOMADS?
              </TabsTrigger>
            </div>
            
            {/* Row 4: SENIOR + COMMUNITY */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="senior" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                SENIOR?
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="community" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                COMMUNITY?
              </TabsTrigger>
            </div>
            
            {/* Row 5: PRACTICAL DETAILS (centered) */}
            <div className="faq-row flex justify-center w-full">
              <TabsTrigger 
                value="practical" 
                className="faq-item text-center py-3 px-4 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                PRACTICAL DETAILS?
              </TabsTrigger>
            </div>
          </TabsList>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center mb-8">
      <div className="w-full max-w-4xl">
        <TabsList className="flex flex-wrap justify-center gap-3 mb-5 p-2 bg-gradient-to-r from-purple-500/20 via-violet-500/20 to-purple-500/20 backdrop-blur-sm rounded-2xl border border-white/10 shadow-lg">
          {faqCategories.map((category, index) => {
            // Add line breaks for long category names
            let displayName = category.name;
            if (category.name === "During your stay") {
              displayName = "DURING\nYOUR STAY";
            } else if (category.name === "Digital Nomads?") {
              displayName = "DIGITAL\nNOMADS?";
            } else if (category.name === "Practical Details?") {
              displayName = "PRACTICAL\nDETAILS?";
            }
            
            // For desktop: Force line break after 5th item (index 4)
            const shouldBreak = index === 5;
            
            return (
              <React.Fragment key={category.id}>
                {shouldBreak && <div className="w-full h-0"></div>}
                <TabsTrigger 
                  value={category.id} 
                  className="min-w-[120px] h-[40px] px-4 py-3 text-[10px] uppercase text-center bg-purple-800 data-[state=active]:bg-purple-900 data-[state=active]:text-white text-white hover:bg-purple-700 hover:text-white transition-all duration-200 rounded-xl font-bold tracking-wide backdrop-blur-sm min-w-0 border border-purple-600"
                  style={{ whiteSpace: 'normal', wordWrap: 'break-word', textAlign: 'center' }}
                >
                  {displayName}
                </TabsTrigger>
              </React.Fragment>
            );
          })}
        </TabsList>
      </div>
    </div>
  );
}
