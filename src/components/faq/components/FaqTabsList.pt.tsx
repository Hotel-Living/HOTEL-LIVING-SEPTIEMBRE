
import React from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaqCategory } from "../types";
import { useIsMobile } from "@/hooks/use-mobile";

interface FaqTabsListPTProps {
  faqCategories: FaqCategory[];
}

export function FaqTabsListPT({ faqCategories }: FaqTabsListPTProps) {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
      <div className="flex justify-center mb-8">
        <div className="w-[85%]">
          <TabsList className="faq-block bg-[#7E26A6] rounded-md flex flex-col p-0 h-auto gap-0">
            {/* Row 1: GERAL + RESERVAS */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="general" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                GERAL
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="booking" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                RESERVAS
              </TabsTrigger>
            </div>
            
            {/* Row 2: DURANTE SUA ESTADIA + PAGAMENTO */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="stay" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                DURANTE SUA ESTADIA
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="payment" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                PAGAMENTO
              </TabsTrigger>
            </div>
            
            {/* Row 3: AFINIDADES + NÔMADES DIGITAIS */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="themes" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                AFINIDADES?
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="lifestyle" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                NÔMADES DIGITAIS?
              </TabsTrigger>
            </div>
            
            {/* Row 4: SENIOR + COMUNIDADE */}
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
                COMUNIDADE?
              </TabsTrigger>
            </div>
            
            {/* Row 5: DETALHES PRÁTICOS (centered) */}
            <div className="faq-row flex justify-center w-full">
              <TabsTrigger 
                value="practical" 
                className="faq-item text-center py-3 px-4 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                DETALHES PRÁTICOS?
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
            if (category.name === "Durante a sua estadia") {
              displayName = "DURANTE\nSUA ESTADIA";
            } else if (category.name === "Nômades Digitais?") {
              displayName = "NÔMADES\nDIGITAIS";
            } else if (category.name === "Detalhes Práticos?") {
              displayName = "DETALHES\nPRÁTICOS";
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
