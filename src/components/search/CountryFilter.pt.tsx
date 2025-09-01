
import React from "react";
import { Search } from "lucide-react";
import { FilterItem } from "./FilterItem";

interface CountryFilterPTProps {
  activeCountry: string | null;
  onChange: (value: string | null) => void;
}

export function CountryFilterPT({ activeCountry, onChange }: CountryFilterPTProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  
  // Exact 60 countries as specified - clean list with Portuguese translations
  const countries = [
    { code: 'DE', name: 'Alemanha' },
    { code: 'AR', name: 'Argentina' },
    { code: 'AU', name: 'Austrália' },
    { code: 'AT', name: 'Áustria' },
    { code: 'BE', name: 'Bélgica' },
    { code: 'BR', name: 'Brasil' },
    { code: 'BG', name: 'Bulgária' },
    { code: 'CA', name: 'Canadá' },
    { code: 'CO', name: 'Colômbia' },
    { code: 'KR', name: 'Coreia do Sul' },
    { code: 'CR', name: 'Costa Rica' },
    { code: 'HR', name: 'Croácia' },
    { code: 'DK', name: 'Dinamarca' },
    { code: 'EC', name: 'Equador' },
    { code: 'EG', name: 'Egito' },
    { code: 'AE', name: 'Emirados Árabes Unidos' },
    { code: 'SK', name: 'Eslováquia' },
    { code: 'ES', name: 'Espanha' },
    { code: 'US', name: 'Estados Unidos' },
    { code: 'EE', name: 'Estónia' },
    { code: 'PH', name: 'Filipinas' },
    { code: 'FI', name: 'Finlândia' },
    { code: 'FR', name: 'França' },
    { code: 'GE', name: 'Geórgia' },
    { code: 'GR', name: 'Grécia' },
    { code: 'HU', name: 'Hungria' },
    { code: 'ID', name: 'Indonésia' },
    { code: 'IE', name: 'Irlanda' },
    { code: 'IS', name: 'Islândia' },
    { code: 'IT', name: 'Itália' },
    { code: 'JP', name: 'Japão' },
    { code: 'KZ', name: 'Cazaquistão' },
    { code: 'LV', name: 'Letónia' },
    { code: 'LT', name: 'Lituânia' },
    { code: 'LU', name: 'Luxemburgo' },
    { code: 'MY', name: 'Malásia' },
    { code: 'MT', name: 'Malta' },
    { code: 'MA', name: 'Marrocos' },
    { code: 'MX', name: 'México' },
    { code: 'NO', name: 'Noruega' },
    { code: 'NZ', name: 'Nova Zelândia' },
    { code: 'PA', name: 'Panamá' },
    { code: 'PY', name: 'Paraguai' },
    { code: 'NL', name: 'Países Baixos' },
    { code: 'PE', name: 'Peru' },
    { code: 'PL', name: 'Polónia' },
    { code: 'PT', name: 'Portugal' },
    { code: 'GB', name: 'Reino Unido' },
    { code: 'CZ', name: 'República Checa' },
    { code: 'DO', name: 'República Dominicana' },
    { code: 'RO', name: 'Roménia' },
    { code: 'SG', name: 'Singapura' },
    { code: 'LK', name: 'Sri Lanka' },
    { code: 'SE', name: 'Suécia' },
    { code: 'CH', name: 'Suíça' },
    { code: 'TW', name: 'Taiwan' },
    { code: 'TH', name: 'Tailândia' },
    { code: 'TR', name: 'Turquia' },
    { code: 'UY', name: 'Uruguai' },
    { code: 'VN', name: 'Vietname' }
  ];

  // Sort alphabetically by Portuguese name
  const sortedCountries = countries.sort((a, b) => a.name.localeCompare(b.name));
  
  // Filter countries based on search query
  const filteredCountries = sortedCountries.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const handleCountryClick = (countryCode: string) => {
    const newValue = activeCountry === countryCode ? null : countryCode;
    console.log(`🌍 Country filter: ${countries.find(c => c.code === countryCode)?.name} (${countryCode}) selected`);
    onChange(newValue);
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
  
  const selectedCountryName = activeCountry ? countries.find(c => c.code === activeCountry)?.name : null;
  
  return (
    <FilterItem 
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
            <input
              type="text"
              placeholder="Pesquisar"
              value={searchQuery}
              onChange={handleSearchChange}
              onClick={handleSearchClick}
              className="w-full pl-8 pr-3 py-1.5 bg-fuchsia-900/30 border border-fuchsia-700/50 rounded-md text-sm text-white placeholder:text-fuchsia-300/70 focus:outline-none focus:border-fuchsia-500"
            />
          </div>
        </div>

        {/* Countries List */}
        <div className="p-2 space-y-1">
          {filteredCountries.length > 0 ? (
            filteredCountries.map(country => (
              <div key={country.code} className="flex items-center space-x-2 p-1 hover:bg-fuchsia-900/20 rounded cursor-pointer" onClick={() => handleCountryClick(country.code)}>
                <input 
                  type="checkbox" 
                  checked={activeCountry === country.code}
                  onChange={() => handleCountryClick(country.code)}
                  className="h-3 w-3 text-fuchsia-600 focus:ring-0"
                />
                <span className="text-sm text-white whitespace-nowrap">
                  {country.name}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-fuchsia-300">
              {searchQuery ? "Nenhum país encontrado" : "Nenhum país disponível"}
            </div>
          )}
        </div>
      </div>
    </FilterItem>
  );
}
