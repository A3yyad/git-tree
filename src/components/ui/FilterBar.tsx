import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronDown } from 'lucide-react';

/* ——— Filter Option Type ——— */
export interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/* ——— Segmented Filters ——— */
interface SegmentedFilterProps<T extends string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedFilter<T extends string>({ options, value, onChange }: SegmentedFilterProps<T>) {
  return (
    <div className="
      inline-flex items-center rounded-lg
      border border-[var(--gh-border-default)] bg-[var(--gh-canvas-inset)]
      p-0.5
    ">
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`
              relative px-3 py-1.5 text-xs font-medium rounded-md
              transition-colors cursor-pointer
              ${isActive 
                ? 'text-[var(--gh-fg-default)]' 
                : 'text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)]'
              }
            `}
          >
            {isActive && (
              <motion.div
                layoutId="filter-pill"
                className="absolute inset-0 bg-[var(--gh-canvas)] rounded-md shadow-sm border border-[var(--gh-border-muted)]"
                transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {option.label}
              {typeof option.count === 'number' && (
                <span className={`
                  text-[10px] tabular-nums
                  ${isActive ? 'text-[var(--gh-fg-muted)]' : 'opacity-60'}
                `}>
                  {option.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ——— Search Input ——— */
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }: SearchInputProps) {
  return (
    <div className={`relative ${className}`}>
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gh-fg-subtle)]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="
          w-full h-9 pl-9 pr-3 rounded-lg
          border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
          text-sm text-[var(--gh-fg-default)] placeholder:text-[var(--gh-fg-subtle)]
          focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] focus:border-transparent
          transition-all
        "
      />
    </div>
  );
}

/* ——— Sort Dropdown ——— */
interface SortOption<T extends string> {
  value: T;
  label: string;
}

interface SortDropdownProps<T extends string> {
  options: SortOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
}

export function SortDropdown<T extends string>({ options, value, onChange, label = 'Sort' }: SortDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const currentLabel = options.find((o) => o.value === value)?.label || label;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center gap-1.5 h-9 px-3 rounded-lg
          border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
          text-xs font-medium text-[var(--gh-fg-muted)]
          hover:text-[var(--gh-fg-default)] hover:border-[var(--gh-border-emphasis)]
          transition-colors cursor-pointer
        "
      >
        {currentLabel}
        <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="
              absolute right-0 top-full mt-1 z-50
              min-w-[120px] rounded-lg overflow-hidden
              border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
              shadow-lg
            "
          >
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => { onChange(option.value); setIsOpen(false); }}
                className={`
                  w-full px-3 py-2 text-left text-xs cursor-pointer
                  transition-colors
                  ${value === option.value 
                    ? 'bg-[var(--gh-accent-subtle)] text-[var(--gh-fg-default)]' 
                    : 'text-[var(--gh-fg-muted)] hover:bg-[var(--gh-canvas-subtle)] hover:text-[var(--gh-fg-default)]'
                  }
                `}
              >
                {option.label}
              </button>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}

/* ——— Complete FilterBar Component ——— */
interface FilterBarProps<F extends string, S extends string> {
  filters: FilterOption<F>[];
  activeFilter: F;
  onFilterChange: (value: F) => void;
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  sortOptions?: SortOption<S>[];
  sortValue?: S;
  onSortChange?: (value: S) => void;
  rightContent?: ReactNode;
  className?: string;
}

export function FilterBar<F extends string, S extends string>({
  filters,
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  sortOptions,
  sortValue,
  onSortChange,
  rightContent,
  className = '',
}: FilterBarProps<F, S>) {
  return (
    <div className={`flex items-center gap-3 flex-wrap ${className}`}>
      {/* Segmented filter */}
      <SegmentedFilter options={filters} value={activeFilter} onChange={onFilterChange} />

      {/* Search */}
      {onSearchChange !== undefined && (
        <SearchInput
          value={search || ''}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          className="flex-1 min-w-[180px] max-w-xs"
        />
      )}

      {/* Sort */}
      {sortOptions && sortValue !== undefined && onSortChange && (
        <SortDropdown options={sortOptions} value={sortValue} onChange={onSortChange} />
      )}

      {/* Right content (e.g. action buttons) */}
      {rightContent && <div className="ml-auto">{rightContent}</div>}
    </div>
  );
}
