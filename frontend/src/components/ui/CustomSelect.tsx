'use client';

import { ChevronDown, Check } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  /** Accessible name; the selected option's label is the visible text. */
  label: string;
  value: string;
  options: DropdownOption[];
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (val: string) => void;
  align?: 'left' | 'right';
}

export function CustomSelect({ label, value, options, isOpen, onToggle, onSelect, align = 'left' }: CustomSelectProps) {
  const selected = options.find((o) => o.value === value) || options[0];
  const isDefault = selected === options[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${label}: ${selected.label}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          isOpen || !isDefault
            ? 'border-blue-200 bg-blue-50 text-blue-800 font-medium'
            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
        }`}
      >
        <span className="whitespace-nowrap">{selected.label}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''} ${isDefault ? 'text-slate-400' : 'text-blue-700'}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={label}
          className={`absolute top-full z-40 mt-1.5 min-w-[13rem] max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg shadow-slate-900/5 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelect(opt.value)}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                  isSelected ? 'font-semibold text-blue-800' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-700" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
