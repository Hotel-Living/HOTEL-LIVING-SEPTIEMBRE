
import React from "react";
import { Search } from "lucide-react";
import { FilterItem } from "./FilterItem";

interface CountryFilterROProps {
  activeCountry: string | null;
  onChange: (value: string | null) => void;
}

export function CountryFilterRO({ activeCountry, onChange }: CountryFilterROProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  
  // Exact 60 countries as specified - clean list with Romanian translations
  const countries = [
    { code: 'DE', name: 'Germania' },
    { code: 'AR', name: 'Argentina' },
    { code: 'AU', name: 'Australia' },
    { code: 'AT', name: 'Austria' },
    { code: 'BE', name: 'Belgia' },
    { code: 'BR', name: 'Brazilia' },
    { code: 'BG', name: 'Bulgaria' },
    { code: 'CA', name: 'Canada' },
    { code: 'CO', name: 'Columbia' },
    { code: 'KR', name: 'Coreea de Sud' },
    { code: 'CR', name: 'Costa Rica' },
    { code: 'HR', name: 'Croația' },
    { code: 'DK', name: 'Danemarca' },
    { code: 'EC', name: 'Ecuador' },
    { code: 'EG', name: 'Egipt' },
    { code: 'AE', name: 'Emiratele Arabe Unite' },
    { code: 'SK', name: 'Slovacia' },
    { code: 'ES', name: 'Spania' },
    { code: 'US', name: 'Statele Unite' },
    { code: 'EE', name: 'Estonia' },
    { code: 'PH', name: 'Filipine' },
    { code: 'FI', name: 'Finlanda' },
    { code: 'FR', name: 'Franța' },
    { code: 'GE', name: 'Georgia' },
    { code: 'GR', name: 'Grecia' },
    { code: 'HU', name: 'Ungaria' },
    { code: 'ID', name: 'Indonezia' },
    { code: 'IE', name: 'Irlanda' },
    { code: 'IS', name: 'Islanda' },
    { code: 'IT', name: 'Italia' },
    { code: 'JP', name: 'Japonia' },
    { code: 'KZ', name: 'Kazahstan' },
    { code: 'LV', name: 'Letonia' },
    { code: 'LT', name: 'Lituania' },
    { code: 'LU', name: 'Luxemburg' },
    { code: 'MY', name: 'Malaezia' },
    { code: 'MT', name: 'Malta' },
    { code: 'MA', name: 'Maroc' },
    { code: 'MX', name: 'Mexic' },
    { code: 'NO', name: 'Norvegia' },
    { code: 'NZ', name: 'Noua Zeelandă' },
    { code: 'PA', name: 'Panama' },
    { code: 'PY', name: 'Paraguay' },
    { code: 'NL', name: 'Țările de Jos' },
    { code: 'PE', name: 'Peru' },
    { code: 'PL', name: 'Polonia' },
    { code: 'PT', name: 'Portugalia' },
    { code: 'GB', name: 'Regatul Unit' },
    { code: 'CZ', name: 'Republica Cehă' },
    { code: 'DO', name: 'Republica Dominicană' },
    { code: 'RO', name: 'România' },
    { code: 'SG', name: 'Singapore' },
    { code: 'LK', name: 'Sri Lanka' },
    { code: 'SE', name: 'Suedia' },
    { code: 'CH', name: 'Elveția' },
    { code: 'TW', name: 'Taiwan' },
    { code: 'TH', name: 'Thailanda' },
    { code: 'TR', name: 'Turcia' },
    { code: 'UY', name: 'Uruguay' },
    { code: 'VN', name: 'Vietnam' }
  ];

  // Sort alphabetically by Romanian name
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
      title="ȚARĂ" 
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
              placeholder="Căutare"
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
              {searchQuery ? "Nu s-au găsit țări" : "Nu sunt țări disponibile"}
            </div>
          )}
        </div>
      </div>
    </FilterItem>
  );
}
