import React from "react";

interface SearchBoxProps {
  filterText: string;
  onSearch: (term: string) => void;
  placeholder?: string;
}

const SearchBox: React.FC<SearchBoxProps> = ({ filterText, onSearch, placeholder }) => {
  return (
    <div className="col-6 mb-3">
      <input
        type="text"
        className="form-control"
        placeholder={placeholder || "Rechercher..."}
        value={filterText}
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
};

export default SearchBox;
