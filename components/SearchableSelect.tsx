"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface SearchableSelectOption<T extends string = string> {
  value: T;
  label: string;
  sublabel?: string;
  searchTerms?: string[];
  color?: string;
}

export interface SearchableSelectProps<T extends string = string> {
  options: SearchableSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  placeholder: string;
  ariaLabel: string;
  emptyText: string;
}

export function SearchableSelect<T extends string = string>({
  options,
  value,
  onChange,
  placeholder,
  ariaLabel,
  emptyText,
}: SearchableSelectProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const listboxId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return options;
    }
    return options.filter((opt) => {
      if (opt.label.toLowerCase().includes(trimmed)) {
        return true;
      }
      if (opt.sublabel && opt.sublabel.toLowerCase().includes(trimmed)) {
        return true;
      }
      if (
        opt.searchTerms?.some((term) => term.toLowerCase().includes(trimmed))
      ) {
        return true;
      }
      return false;
    });
  }, [options, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery("");
        setHighlightedIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) {
      return;
    }
    optionRefs.current[highlightedIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [isOpen, highlightedIndex]);

  function openDropdown() {
    setIsOpen(true);
    setQuery("");
    const currentIndex = options.findIndex((opt) => opt.value === value);
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
  }

  function closeDropdown() {
    setIsOpen(false);
    setQuery("");
    setHighlightedIndex(-1);
  }

  function selectOption(option: SearchableSelectOption<T>) {
    onChange(option.value);
    closeDropdown();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        openDropdown();
        return;
      }
      if (filteredOptions.length === 0) {
        return;
      }
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        openDropdown();
        return;
      }
      if (filteredOptions.length === 0) {
        return;
      }
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1,
      );
      return;
    }

    if (event.key === "Home") {
      if (!isOpen || filteredOptions.length === 0) {
        return;
      }
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End") {
      if (!isOpen || filteredOptions.length === 0) {
        return;
      }
      event.preventDefault();
      setHighlightedIndex(filteredOptions.length - 1);
      return;
    }

    if (event.key === "Enter") {
      if (!isOpen) {
        return;
      }
      event.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target) {
        selectOption(target);
      }
      return;
    }

    if (event.key === "Escape") {
      if (!isOpen) {
        return;
      }
      event.preventDefault();
      closeDropdown();
    }
  }

  const displayValue = isOpen ? query : (selectedOption?.label ?? "");
  const activeDescendantId =
    isOpen && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        {!isOpen && selectedOption?.color && (
          <span
            className="pointer-events-none absolute left-3 inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: selectedOption.color }}
            aria-hidden="true"
          />
        )}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendantId}
          aria-autocomplete="list"
          value={displayValue}
          placeholder={isOpen ? (selectedOption?.label ?? placeholder) : placeholder}
          onFocus={() => {
            if (!isOpen) {
              openDropdown();
            }
          }}
          onClick={() => {
            if (!isOpen) {
              openDropdown();
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) {
              setIsOpen(true);
            }
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full rounded-md border border-zinc-300 bg-white py-2 pr-8 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 ${
            !isOpen && selectedOption?.color ? "pl-7" : "pl-3"
          }`}
        />
        {isOpen && query.length > 0 && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery("");
              setHighlightedIndex(0);
              inputRef.current?.focus();
            }}
            className="absolute right-2 flex h-5 w-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">
              {emptyText}
            </li>
          ) : (
            filteredOptions.map((option, index) => {
              const isSelected = option.value === value;
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectOption(option)}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm ${
                    isHighlighted
                      ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-700 dark:text-zinc-300"
                  } ${isSelected ? "font-semibold" : ""}`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {option.color && (
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: option.color }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{option.label}</span>
                  </span>
                  {option.sublabel && (
                    <span className="shrink-0 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {option.sublabel}
                    </span>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
