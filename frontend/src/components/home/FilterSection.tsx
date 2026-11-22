'use client';

import { useState, useRef, useEffect } from 'react';
import { FilterState } from '@/types/examList';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  CATEGORY_TABS,
  SORT_OPTIONS,
  SOURCE_OPTIONS,
  SCORE_OPTIONS,
  STATUS_OPTIONS,
} from '@/constants/examFilters';

interface FilterSectionProps {
  filterState: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  totalFiltered: number;
}

type DropdownKey = 'source' | 'targetScore' | 'status' | 'sortBy';

export default function FilterSection({ filterState, onFilterChange, onResetFilters, totalFiltered }: FilterSectionProps) {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isFilterActive =
    filterState.category !== 'all' ||
    filterState.source !== 'all' ||
    filterState.targetScore !== 'all' ||
    filterState.status !== 'all' ||
    filterState.sortBy !== 'recent' ||
    Boolean(filterState.searchQuery);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpenDropdown(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const select = (key: DropdownKey, label: string, options: { value: string; label: string }[], align?: 'right') => (
    <CustomSelect
      label={label}
      value={filterState[key]}
      options={options}
      align={align}
      isOpen={openDropdown === key}
      onToggle={() => setOpenDropdown((prev) => (prev === key ? null : key))}
      onSelect={(val) => {
        onFilterChange({ [key]: val } as Partial<FilterState>);
        setOpenDropdown(null);
      }}
    />
  );

  return (
    <div ref={containerRef} className="relative z-20 flex flex-col gap-3 border-b border-slate-200 pb-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Loại đề" className="flex flex-wrap gap-1">
          {CATEGORY_TABS.map((tab) => {
            const isActive = filterState.category === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onFilterChange({ category: tab.key })}
                className={`h-9 rounded-lg px-3 text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive ? 'bg-blue-50 font-semibold text-blue-800' : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {select('source', 'Nguồn đề', SOURCE_OPTIONS)}
          {select('targetScore', 'Mục tiêu điểm', SCORE_OPTIONS)}
          {select('status', 'Trạng thái', STATUS_OPTIONS)}
          {select('sortBy', 'Sắp xếp', SORT_OPTIONS, 'right')}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 text-sm text-slate-500">
        <span aria-live="polite">
          <strong className="font-semibold text-slate-900 tabular-nums">{totalFiltered}</strong> đề phù hợp
        </span>
        {isFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Bỏ lọc
          </button>
        )}
      </div>
    </div>
  );
}
