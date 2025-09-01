import React, { useState, useMemo } from 'react';
import { useTranslation } from "@/hooks/useTranslation";
export function HotelRevenueCalculator() {
  const {
    language,
    t
  } = useTranslation();
  const [emptyRooms, setEmptyRooms] = useState<string>('10');
  const [monthlyPrice, setMonthlyPrice] = useState<string>('1500');
  const calculatedRevenue = useMemo(() => {
    const rooms = parseFloat(emptyRooms) || 0;
    const price = parseFloat(monthlyPrice) || 0;
    if (rooms <= 0 || price <= 0) return 0;

    // Formula: (Empty rooms × 365 ÷ 28) × Monthly price
    return Math.round(rooms * 365 / 28 * price);
  }, [emptyRooms, monthlyPrice]);
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };
  const getLabels = () => {
    switch (language) {
      case 'es':
        return {
          emptyRoomsLabel: '¿CUÁNTAS HABITACIONES VACÍAS\nDIARIAS, DE MEDIA?',
          monthlyPriceLabel: '¿PRECIO POR MES? ($)',
          resultTitle: 'INGRESOS EXTRA ANUALES*',
          resultPrefix: ''
        };
      case 'pt':
        return {
          emptyRoomsLabel: 'QUANTOS QUARTOS VAZIOS POR DIA,\nEM MÉDIA?',
          monthlyPriceLabel: 'PREÇO MENSAL?',
          resultTitle: 'RECEITA EXTRA ANUAL*',
          resultPrefix: ''
        };
      case 'ro':
        return {
          emptyRoomsLabel: 'CÂTE CAMERE LIBERE PE ZI,\nÎN MEDIE?',
          monthlyPriceLabel: 'PREȚ PE LUNĂ?',
          resultTitle: 'VENITURI EXTRA ANUALE*',
          resultPrefix: ''
        };
      default:
        return {
          emptyRoomsLabel: 'HOW MANY EMPTY ROOMS PER DAY,\nON AVERAGE?',
          monthlyPriceLabel: 'MONTHLY PRICE?',
          resultTitle: 'EXTRA ANNUAL REVENUE*',
          resultPrefix: ''
        };
    }
  };
  const labels = getLabels();
  return <div className="w-full max-w-xl mx-auto mt-6 mb-6 animate-fade-in">
      {/* Calculator Box - Professional styling with grey pattern background */}
      <div style={{
      backgroundImage: `
               linear-gradient(45deg, #f5f5f5 25%, transparent 25%), 
               linear-gradient(-45deg, #f5f5f5 25%, transparent 25%), 
               linear-gradient(45deg, transparent 75%, #f5f5f5 75%), 
               linear-gradient(-45deg, transparent 75%, #f5f5f5 75%)
             `,
      backgroundSize: '20px 20px',
      backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
    }} className="border border-gray-400 rounded-lg p-4 shadow-md relative bg-slate-100">
        {/* Subtle grid overlay */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
        backgroundImage: `
                 linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                 linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
               `,
        backgroundSize: '30px 30px'
      }}>
        </div>
        
        <div className="space-y-4 relative z-10">
          {/* Input Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            {/* Empty Rooms Input */}
             <div className="space-y-2">
                <div className="h-12 flex items-center justify-center">
                  <label className="block text-purple-700 font-medium text-base text-center uppercase">
                   {labels.emptyRoomsLabel}
                  </label>
                </div>
              <input type="number" value={emptyRooms} onChange={e => setEmptyRooms(e.target.value)} placeholder="0" min="0" step="1" className="w-full px-3 py-2 bg-purple-700 border-2 border-gray-400 rounded-md text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-center text-xl shadow-sm" />
            </div>
            
             {/* Monthly Price Input */}
             <div className="space-y-2">
               <div className="h-12 flex items-center justify-center">
                 <label className="block text-purple-700 font-medium text-base text-center whitespace-pre-line uppercase">
                   {labels.monthlyPriceLabel}
                 </label>
               </div>
              <input type="number" value={monthlyPrice} onChange={e => setMonthlyPrice(e.target.value)} placeholder="1500" min="0" step="50" className="w-full px-3 py-2 bg-purple-700 border-2 border-gray-400 rounded-md text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-center text-xl shadow-sm" />
            </div>
          </div>
          
          {/* Result Display */}
          <div className="mt-4 p-3 bg-gray-200 rounded-md border-2 border-gray-400 text-center space-y-2 shadow-sm relative" style={{
          backgroundImage: `
                   linear-gradient(45deg, #e5e5e5 25%, transparent 25%), 
                   linear-gradient(-45deg, #e5e5e5 25%, transparent 25%), 
                   linear-gradient(45deg, transparent 75%, #e5e5e5 75%), 
                   linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)
                 `,
          backgroundSize: '15px 15px',
          backgroundPosition: '0 0, 0 7.5px, 7.5px -7.5px, -7.5px 0px'
        }}>
            <p className="text-xl font-semibold uppercase text-[#4f068f]">
              {labels.resultTitle}
            </p>
            <p className="text-purple-900 text-3xl font-bold">
              {formatCurrency(calculatedRevenue)} USD
            </p>
            <div className="mt-3">
              <p className="text-base text-center text-[#490785]">
                {t('hotels:calculator.profitExplanation')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>;
}