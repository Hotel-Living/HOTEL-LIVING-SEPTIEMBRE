import React from "react";
import { Search } from "lucide-react";
import { FilterItem } from "./FilterItem";
interface CountryFilterESProps {
  activeCountry: string | null;
  onChange: (value: string | null) => void;
}
export function CountryFilterES({
  activeCountry,
  onChange
}: CountryFilterESProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);

  // Exact 60 countries as specified - clean list with translations
  const countries = [{
    code: 'DE',
    name: 'Alemania'
  }, {
    code: 'AR',
    name: 'Argentina'
  }, {
    code: 'AU',
    name: 'Australia'
  }, {
    code: 'AT',
    name: 'Austria'
  }, {
    code: 'BE',
    name: 'Bélgica'
  }, {
    code: 'BR',
    name: 'Brasil'
  }, {
    code: 'BG',
    name: 'Bulgaria'
  }, {
    code: 'CA',
    name: 'Canadá'
  }, {
    code: 'CO',
    name: 'Colombia'
  }, {
    code: 'KR',
    name: 'Corea del Sur'
  }, {
    code: 'CR',
    name: 'Costa Rica'
  }, {
    code: 'HR',
    name: 'Croacia'
  }, {
    code: 'DK',
    name: 'Dinamarca'
  }, {
    code: 'EC',
    name: 'Ecuador'
  }, {
    code: 'EG',
    name: 'Egipto'
  }, {
    code: 'AE',
    name: 'Emiratos Árabes Unidos'
  }, {
    code: 'SK',
    name: 'Eslovaquia'
  }, {
    code: 'ES',
    name: 'España'
  }, {
    code: 'US',
    name: 'Estados Unidos'
  }, {
    code: 'EE',
    name: 'Estonia'
  }, {
    code: 'PH',
    name: 'Filipinas'
  }, {
    code: 'FI',
    name: 'Finlandia'
  }, {
    code: 'FR',
    name: 'Francia'
  }, {
    code: 'GE',
    name: 'Georgia'
  }, {
    code: 'GR',
    name: 'Grecia'
  }, {
    code: 'HU',
    name: 'Hungría'
  }, {
    code: 'ID',
    name: 'Indonesia'
  }, {
    code: 'IE',
    name: 'Irlanda'
  }, {
    code: 'IS',
    name: 'Islandia'
  }, {
    code: 'IT',
    name: 'Italia'
  }, {
    code: 'JP',
    name: 'Japón'
  }, {
    code: 'KZ',
    name: 'Kazajistán'
  }, {
    code: 'LV',
    name: 'Letonia'
  }, {
    code: 'LT',
    name: 'Lituania'
  }, {
    code: 'LU',
    name: 'Luxemburgo'
  }, {
    code: 'MY',
    name: 'Malasia'
  }, {
    code: 'MT',
    name: 'Malta'
  }, {
    code: 'MA',
    name: 'Marruecos'
  }, {
    code: 'MX',
    name: 'México'
  }, {
    code: 'NO',
    name: 'Noruega'
  }, {
    code: 'NZ',
    name: 'Nueva Zelanda'
  }, {
    code: 'PA',
    name: 'Panamá'
  }, {
    code: 'PY',
    name: 'Paraguay'
  }, {
    code: 'NL',
    name: 'Países Bajos'
  }, {
    code: 'PE',
    name: 'Perú'
  }, {
    code: 'PL',
    name: 'Polonia'
  }, {
    code: 'PT',
    name: 'Portugal'
  }, {
    code: 'GB',
    name: 'Reino Unido'
  }, {
    code: 'CZ',
    name: 'República Checa'
  }, {
    code: 'DO',
    name: 'República Dominicana'
  }, {
    code: 'RO',
    name: 'Rumanía'
  }, {
    code: 'SG',
    name: 'Singapur'
  }, {
    code: 'LK',
    name: 'Sri Lanka'
  }, {
    code: 'SE',
    name: 'Suecia'
  }, {
    code: 'CH',
    name: 'Suiza'
  }, {
    code: 'TW',
    name: 'Taiwán'
  }, {
    code: 'TH',
    name: 'Tailandia'
  }, {
    code: 'TR',
    name: 'Turquía'
  }, {
    code: 'UY',
    name: 'Uruguay'
  }, {
    code: 'VN',
    name: 'Vietnam'
  }];

  // Sort alphabetically by Spanish name
  const sortedCountries = countries.sort((a, b) => a.name.localeCompare(b.name));

  // Filter countries based on search query
  const filteredCountries = sortedCountries.filter(country => country.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const handleCountryClick = (countryCode: string) => {
    const newValue = activeCountry === countryCode ? null : countryCode;
    console.log(`🌍 Country filter: ${countries.find(c => c.code === countryCode)?.name} (${countryCode}) selected`);
    onChange(newValue);
    // Auto-collapse after selection
    setIsOpen(false);
  };
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };
  const handleSearchClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  // Get selected country name for display
  const selectedCountryName = activeCountry ? countries.find(c => c.code === activeCountry)?.name : null;
  
  return <FilterItem 
    title="PAÍS" 
    isOpen={isOpen} 
    onOpenChange={setIsOpen}
    selectedValue={selectedCountryName}
  >
      <div className="bg-fuchsia-950/30 rounded-lg max-h-96 overflow-y-auto">
        {/* Search Input */}
        <div className="p-2 border-b border-fuchsia-800/30" onClick={handleSearchClick}>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-fuchsia-300" />
            <input type="text" placeholder="Buscar" value={searchQuery} onChange={handleSearchChange} onClick={handleSearchClick} className="w-full pl-8 pr-3 py-1.5 bg-fuchsia-900/30 border border-fuchsia-700/50 rounded-md text-sm text-white placeholder:text-fuchsia-300/70 focus:outline-none focus:border-fuchsia-500" />
          </div>
        </div>

        {/* Countries List */}
        <div className="p-2 space-y-1 bg-[#3e0685]">
          {filteredCountries.length > 0 ? filteredCountries.map(country => <div key={country.code} className="flex items-center space-x-2 p-1 hover:bg-fuchsia-900/20 rounded cursor-pointer" onClick={() => handleCountryClick(country.code)}>
                <input type="checkbox" checked={activeCountry === country.code} onChange={() => handleCountryClick(country.code)} className="h-3 w-3 text-fuchsia-600 focus:ring-0" />
                <span className="text-sm text-white whitespace-nowrap">
                  {country.name}
                </span>
              </div>) : <div className="text-center py-4 text-fuchsia-300">
              {searchQuery ? "No se encontraron países" : "No hay países disponibles"}
            </div>}
        </div>
      </div>
    </FilterItem>;
}