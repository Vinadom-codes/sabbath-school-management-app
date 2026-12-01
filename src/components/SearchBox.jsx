import { useState, useRef, useEffect } from 'react';
import {FaChevronDown, FaChevronUp} from 'react-icons/fa6'
const SearchableDropdown = ({options, onSelect, setStaffForm, staffForm }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

const getFullName = (options) => {
    if (!options) return '';
    return `${options.first_name || ""} ${options.last_name || ""}`.trim();
  };

  const filteredOptions = options.filter((option) => {

    
         const search = searchTerm.toString().trim().toLowerCase();
         
        return (
            getFullName(option).toLowerCase().includes(search || '') || (option.email || "").toLowerCase().includes(search) || (options.phone || "").toLowerCase().includes(search)
        );
  });

  

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm(getFullName(selectedItem));
        
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedItem]);

  const handleSelect = (option) => {
    setSelectedItem(option);
    setSearchTerm(getFullName(option));
    setIsOpen(false);
    setStaffForm({ ...staffForm, user_id: option.id, })

    if (onSelect){
        onSelect(option);
    }
  };

  return (
    <div ref={dropdownRef} className="relative w-full">
      {/* Search Input & Chevron */}
      <div className="relative w-full">
        <label htmlFor="staff-name" className="mb-1.5 block text-sm font-medium text-slate-700">Search or Select Staff Name</label>
        <input
          type="text"
          placeholder="Select or search a member..."
          value={searchTerm}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value); 
            setIsOpen(true);
          }}                        
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 pr-8 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        
        <span className="pointer-events-none absolute inset-y-12 right-0 flex items-center pr-2.5 text-gray-400">
            {!isOpen ? <FaChevronDown /> : <FaChevronUp />}
          
        </span>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-gray-200 bg-white py-1 text-sm shadow-lg">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <li
                key={option.id}
                onClick={() => handleSelect(option)}
                className={`cursor-pointer px-3 py-2 transition-colors ${
                  option === selectedItem
                    ? 'bg-blue-50 font-medium text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
               {getFullName(option)}
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-gray-400">No results found</li>
          )}
        </ul>
      )}
    </div>
  );
}

export default SearchableDropdown;