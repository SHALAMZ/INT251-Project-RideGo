import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Search, type LucideIcon } from 'lucide-react';
import { useDismiss } from '../utils/useDismiss';

export interface DropdownOption {
  value: string;
  label: string;
  group?: string; // e.g. province: shown as a heading above its options
}

interface DropdownProps {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  name?: string; // when set, the value is sent with a React Router <Form> through a hidden input
  placeholder?: string;
  icon?: LucideIcon;
  error?: string;
  searchable?: boolean; // adds a search box for long lists (stations)
  grid?: boolean; // shows options as small chips (seat numbers)
}

// The one custom dropdown used everywhere instead of native <select>
export default function Dropdown({
  label, value, options, onChange, name, placeholder = 'กรุณาเลือก', icon: Icon, error, searchable = false, grid = false,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0); // option highlighted by the keyboard
  const [dropUp, setDropUp] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useDismiss(boxRef, isOpen, () => setIsOpen(false));

  const text = query.trim().toLowerCase();
  const shown = options.filter((o) => `${o.group ?? ''} ${o.label}`.toLowerCase().includes(text));
  const selected = options.find((o) => o.value === value);

  // Keep the highlighted option visible while moving with the arrow keys
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, isOpen]);

  function open() {
    // Open upwards when there is not enough room below the button
    const rect = buttonRef.current?.getBoundingClientRect();
    const spaceBelow = rect ? window.innerHeight - rect.bottom : 999;
    setDropUp(!!rect && spaceBelow < 300 && rect.top > spaceBelow);
    setQuery('');
    setActive(Math.max(options.findIndex((o) => o.value === value), 0));
    setIsOpen(true);
  }

  function choose(option?: DropdownOption) {
    if (option) onChange(option.value);
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        open();
      }
      return;
    }
    const next = e.key === 'ArrowDown' || (grid && e.key === 'ArrowRight');
    const previous = e.key === 'ArrowUp' || (grid && e.key === 'ArrowLeft');
    if (next || previous) {
      e.preventDefault();
      setActive((i) => Math.min(Math.max(i + (next ? 1 : -1), 0), shown.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(shown[active]);
    } else if (e.key === 'Escape') {
      choose();
    } else if (e.key === 'Tab') {
      setIsOpen(false);
    }
  }

  return (
    <div ref={boxRef} className="flex min-w-0 flex-col gap-1.5" onKeyDown={handleKeyDown}>
      <span id={`${id}-label`} className="text-sm font-medium text-slate-700">{label}</span>
      {name && <input type="hidden" name={name} value={value} />}
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={() => (isOpen ? setIsOpen(false) : open())}
          className={`flex h-11 w-full items-center gap-2 rounded-lg border bg-white px-3 text-left transition outline-none ${
            isOpen
              ? 'border-blue-600 ring-2 ring-blue-600/20'
              : `${error ? 'border-red-400' : 'border-slate-300'} hover:border-slate-400 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20`
          }`}
        >
          {Icon && <Icon className="size-5 shrink-0 text-blue-600" />}
          <span id={`${id}-value`} className={`min-w-0 flex-1 truncate ${selected ? 'text-slate-900' : 'text-slate-400'}`}>
            {selected ? (selected.group ? `${selected.group} · ${selected.label}` : selected.label) : placeholder}
          </span>
          <ChevronDown className={`size-5 shrink-0 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div
            className={`absolute inset-x-0 z-30 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 ${
              dropUp ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
          >
            {searchable && (
              <div className="relative mb-1.5">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  autoFocus
                  className="input h-10 pl-9 text-sm"
                  placeholder="พิมพ์เพื่อค้นหา"
                  aria-label={`ค้นหา${label}`}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                />
              </div>
            )}
            <div
              ref={listRef}
              role="listbox"
              aria-labelledby={`${id}-label`}
              className={`max-h-60 overflow-y-auto ${grid ? 'grid grid-cols-4 gap-1.5 sm:grid-cols-5' : 'flex flex-col'}`}
            >
              {shown.map((o, i) => {
                const isSelected = o.value === value;
                const isActive = i === active;
                const showGroup = !grid && o.group && o.group !== shown[i - 1]?.group;
                return (
                  <Fragment key={o.value}>
                    {showGroup && <p className="px-3 pt-2 pb-1 text-xs font-semibold text-slate-400">{o.group}</p>}
                    <button
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={isSelected}
                      data-active={isActive}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(o)}
                      className={
                        grid
                          ? `h-10 rounded-lg text-sm font-semibold ${
                              isSelected ? 'bg-blue-50 text-blue-700 ring-2 ring-blue-600' : isActive ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-700'
                            }`
                          : `flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
                              isSelected ? 'bg-blue-50 font-semibold text-blue-700' : isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700'
                            }`
                      }
                    >
                      {grid ? o.label : <span className="flex-1">{o.label}</span>}
                      {!grid && isSelected && <Check className="size-4 shrink-0" />}
                    </button>
                  </Fragment>
                );
              })}
              {shown.length === 0 && <p className="col-span-full px-3 py-2 text-sm text-slate-500">ไม่พบตัวเลือกที่ค้นหา</p>}
            </div>
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
