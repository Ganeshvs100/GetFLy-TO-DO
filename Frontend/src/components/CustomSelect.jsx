import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  icon: Icon,
  ariaLabel,
  fullWidth = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`custom-select ${fullWidth ? 'full-width' : ''} ${open ? 'open' : ''}`}
    >
      <button
        type="button"
        className="custom-select-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="custom-select-value">
          {Icon && <Icon size={15} className="custom-select-lead-icon" />}
          {selectedOption?.dotColor && (
            <span
              className="custom-select-dot"
              style={{ backgroundColor: selectedOption.dotColor }}
            />
          )}
          <span>{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown size={15} className="custom-select-chevron" />
      </button>

      {open && (
        <ul className="custom-select-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`custom-select-option ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span className="custom-select-option-label">
                  {opt.dotColor && (
                    <span
                      className="custom-select-dot"
                      style={{ backgroundColor: opt.dotColor }}
                    />
                  )}
                  <span>{opt.label}</span>
                </span>
                {isSelected && <Check size={15} className="custom-select-check" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
