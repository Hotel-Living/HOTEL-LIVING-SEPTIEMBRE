
import React from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaqCategory } from "../types";
import { useIsMobile } from "@/hooks/use-mobile";

interface FaqTabsListESProps {
  faqCategories: FaqCategory[];
}

export function FaqTabsListES({ faqCategories }: FaqTabsListESProps) {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
      <div className="flex justify-center mb-4 overflow-x-auto">
        <div className="w-[85%]">
          <TabsList className="faq-block bg-[#7E26A6] rounded-md flex flex-col p-0 h-auto gap-0">
            {/* Row 1: GENERAL + RESERVAS */}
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
                RESERVAS
              </TabsTrigger>
            </div>
            
            {/* Row 2: DURANTE TU ESTANCIA + PAGO */}
            <div className="faq-row flex w-full">
              <TabsTrigger 
                value="stay" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                DURANTE TU ESTANCIA
              </TabsTrigger>
              <div className="w-[1px] bg-white"></div>
              <TabsTrigger 
                value="payment" 
                className="faq-item flex-1 text-center py-3 px-2 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                PAGO
              </TabsTrigger>
            </div>
            
            {/* Row 3: AFINIDADES + NÓMADAS DIGITALES */}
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
                ¿NÓMADAS DIGITALES?
              </TabsTrigger>
            </div>
            
            {/* Row 4: SENIOR + COMUNIDAD */}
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
                COMUNIDAD?
              </TabsTrigger>
            </div>
            
            {/* Row 5: DETALLES PRÁCTICOS (centered) */}
            <div className="faq-row flex justify-center w-full">
              <TabsTrigger 
                value="practical" 
                className="faq-item text-center py-3 px-4 text-white text-[85%] font-bold uppercase hover:bg-[#9A40C0] transition-colors duration-200 data-[state=active]:bg-[#9A40C0] rounded-none border-0"
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                ¿DETALLES PRÁCTICOS?
              </TabsTrigger>
            </div>
          </TabsList>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center mb-4 overflow-x-auto">
      <div className="w-full max-w-4xl">
        <TabsList className="flex flex-wrap justify-center gap-3 mb-2 p-2 sm:p-4 bg-[#6804A3] rounded-none border-none shadow-none">
          {faqCategories.map((category, index) => {
            // Add line breaks for long category names
            let displayName = category.name;
            if (category.name === "Durante tu estancia") {
              displayName = "DURANTE\nTU ESTANCIA";
            } else if (category.name === "¿Nómadas Digitales?") {
              displayName = "NÓMADAS\nDIGITALES";
            } else if (category.name === "¿Detalles Prácticos?") {
              displayName = "DETALLES\nPRÁCTICOS";
            }
            
            // For desktop: Force line break after 5th item (index 4)
            const shouldBreak = index === 4;
            
            return (
              <React.Fragment key={category.id}>
                {shouldBreak && <div className="w-full h-0"></div>}
                <TabsTrigger 
                  value={category.id} 
                  className="min-w-[120px] h-[40px] px-2 sm:px-5 py-2 sm:py-4 text-[10px] sm:text-[12px] uppercase text-center bg-transparent data-[state=active]:bg-transparent data-[state=active]:text-white text-white hover:bg-transparent hover:text-white transition-all duration-200 rounded-none font-bold tracking-wide min-w-0 border-none"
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
