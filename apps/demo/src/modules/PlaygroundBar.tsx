// The playground's own bar above the shop: which form, language, theme and mode of tool approval the page shows, the
// second factor of the shop's refund, with the authenticator app's secret when the factor is a code, and a link to the
// same modules as Web Components on a plain HTML page. The store manager answers the deletions at /approvals.html.

import { useEffect, useId, useRef, useState } from 'react';
import { SegmentedControl } from '../SegmentedControl.tsx';
import { DemoTotpSecret } from '../secondFactor/DemoTotpSecret.tsx';
import { APPROVAL_MODES, FORMS, LANGUAGES, SECOND_FACTORS } from './playgroundSettings.ts';
import type { PlaygroundSettings } from './playgroundSettings.ts';

export interface PlaygroundBarProps {
  settings: PlaygroundSettings;
  onChange: (next: Partial<PlaygroundSettings>) => void;
}

interface SelectControlProps<T extends string> {
  label: string;
  accessibleLabel: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20.7 15.3A8.5 8.5 0 0 1 8.7 3.3 8.5 8.5 0 1 0 20.7 15.3Z" />
    </svg>
  );
}

function ThemeControl({ value, onChange }: { value: PlaygroundSettings['theme'];
  onChange: (value: PlaygroundSettings['theme']) => void }) {
  return (
    <div className="segmented theme-toggle" role="radiogroup" aria-label="Theme">
      <button type="button" role="radio" aria-label="Light mode" title="Light mode"
        aria-checked={value === 'light'} onClick={() => onChange('light')}>
        <SunIcon />
      </button>
      <button type="button" role="radio" aria-label="Dark mode" title="Dark mode"
        aria-checked={value === 'dark'} onClick={() => onChange('dark')}>
        <MoonIcon />
      </button>
    </div>
  );
}

function SelectControl<T extends string>({ label, accessibleLabel, options, value, onChange }: SelectControlProps<T>) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((option) => option.id === value);

  useEffect(() => {
    if (open) {
      optionRefs.current[selectedIndex]?.focus();
    }
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [open]);

  const moveFocus = (current: number, direction: -1 | 1) => {
    const next = (current + direction + options.length) % options.length;
    optionRefs.current[next]?.focus();
  };

  return (
    <div className="playground-select" ref={rootRef}>
      <span>{label}</span>
      <button
        ref={triggerRef}
        className="playground-select-trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={accessibleLabel}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {options[selectedIndex]?.label}
        <span className="playground-select-chevron" aria-hidden="true" />
      </button>
      {open ? (
        <div className="playground-select-menu" id={id} role="menu" aria-label={accessibleLabel}>
          {options.map((option, index) => (
            <button
              key={option.id}
              ref={(element) => { optionRefs.current[index] = element; }}
              type="button"
              role="menuitemradio"
              aria-checked={option.id === value}
              onClick={() => {
                onChange(option.id);
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  moveFocus(index, event.key === 'ArrowDown' ? 1 : -1);
                } else if (event.key === 'Home' || event.key === 'End') {
                  event.preventDefault();
                  optionRefs.current[event.key === 'Home' ? 0 : options.length - 1]?.focus();
                } else if (event.key === 'Escape') {
                  event.preventDefault();
                  setOpen(false);
                  triggerRef.current?.focus();
                } else if (event.key === 'Tab') {
                  setOpen(false);
                  triggerRef.current?.focus();
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function PlaygroundBar({ settings, onChange }: PlaygroundBarProps) {
  return (
    <div className="playground-bar">
      <SegmentedControl label="Form" options={FORMS} value={settings.form} onChange={(form) => onChange({ form })} />
      <SegmentedControl label="Language" options={LANGUAGES} value={settings.lang}
        onChange={(lang) => onChange({ lang })} />
      <ThemeControl value={settings.theme} onChange={(theme) => onChange({ theme })} />
      <SelectControl label="Approval" accessibleLabel="Tool approval" options={APPROVAL_MODES} value={settings.approval}
        onChange={(approval) => onChange({ approval })} />
      <SelectControl label="Verification" accessibleLabel="Extra verification"
        options={SECOND_FACTORS}
        value={settings.factor}
        onChange={(factor) => onChange({ factor })} />
      {settings.factor === 'code' ? <DemoTotpSecret /> : null}
      {settings.factor === 'none' ? null : (
        <a className="playground-link" href="/approvals.html" target="_blank" rel="noreferrer">Manager&apos;s desk</a>
      )}
      <a className="playground-link" href="/elements.html">Web Components page</a>
    </div>
  );
}
