"use client";

import { ChevronDown, Minus, Plus } from "lucide-react";
import {
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import "./forms.css";

export const callingCodes = [
  ["+91", "India"],
  ["+1", "United States or Canada"],
  ["+44", "United Kingdom"],
  ["+61", "Australia"],
  ["+971", "United Arab Emirates"],
  ["+65", "Singapore"],
  ["+60", "Malaysia"],
  ["+66", "Thailand"],
  ["+62", "Indonesia"],
  ["+81", "Japan"],
  ["+49", "Germany"],
  ["+33", "France"],
  ["+39", "Italy"],
  ["+34", "Spain"],
  ["+27", "South Africa"],
] as const;

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="ah-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error ? <p className="ah-hint">{hint}</p> : null}
      {error ? (
        <p id={`${id}-problem`} className="ah-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  error,
  hint,
  ...props
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-problem` : undefined}
        {...props}
      />
    </Field>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  hint,
  ...props
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-problem` : undefined}
        {...props}
      />
    </Field>
  );
}

export function SelectField({
  id,
  label,
  error,
  hint,
  children,
  ...props
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <span className="ah-select">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-problem` : undefined}
          {...props}
        >
          {children}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
    </Field>
  );
}

export function PhoneField({
  code,
  number,
  error,
  onCode,
  onNumber,
}: {
  code: string;
  number: string;
  error?: string;
  onCode: (value: string) => void;
  onNumber: (value: string) => void;
}) {
  return (
    <div className="ah-field">
      <label htmlFor="enquiry-phone">Phone</label>
      <div className="ah-phone">
        <span className="ah-select">
          <select
            id="enquiry-phone-code"
            aria-label="Country calling code"
            value={code}
            onChange={(event) => onCode(event.target.value)}
          >
            {callingCodes.map(([value, name]) => (
              <option key={value} value={value}>
                {value} {name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </span>
        <input
          id="enquiry-phone"
          type="tel"
          autoComplete="tel-national"
          maxLength={16}
          value={number}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "enquiry-phone-problem" : undefined}
          onChange={(event) => onNumber(event.target.value)}
        />
      </div>
      {error ? (
        <p id="enquiry-phone-problem" className="ah-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ComboboxField({
  id,
  label,
  value,
  options,
  error,
  placeholder = "Search",
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  error?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const list = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selected = options.find((item) => item.value === value);
  const shown = query || selected?.label || "";
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return options
      .filter((item) => !needle || item.label.toLowerCase().includes(needle))
      .slice(0, 12);
  }, [options, query]);

  return (
    <div className="ah-field ah-combobox">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={list}
        aria-autocomplete="list"
        aria-invalid={error ? true : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={open ? query : shown}
        onFocus={() => {
          setQuery(selected?.label ?? "");
          setOpen(true);
        }}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 120);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key === "Enter" && matches[0]) {
            event.preventDefault();
            onChange(matches[0].value);
            setQuery("");
            setOpen(false);
          }
        }}
      />
      {open && (
        <ul id={list} role="listbox" className="ah-combobox-list">
          {matches.length === 0 ? (
            <li className="ah-hint">No matching destination</li>
          ) : (
            matches.map((item) => (
              <li key={item.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={item.value === value}
                  className={item.value === value ? "is-selected" : undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(item.value);
                    setQuery("");
                    setOpen(false);
                  }}
                >
                  {item.label}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
      {error ? (
        <p id={`${id}-problem`} className="ah-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TravellerCounter({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const [tick, setTick] = useState(0);
  function set(next: number) {
    const clamped = Math.min(max, Math.max(min, next));
    if (clamped === value) return;
    onChange(clamped);
    setTick((count) => count + 1);
  }
  return (
    <div className="ah-counter">
      <span id={id}>{label}</span>
      <div className="ah-counter-controls">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => set(value - 1)}
        >
          <Minus size={16} />
        </button>
        <output
          htmlFor={id}
          className={tick ? "is-tick" : undefined}
          key={tick}
        >
          {value}
        </output>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => set(value + 1)}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

export function ChoiceCards({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="ah-choices">
      <legend>{legend}</legend>
      <div className="ah-choice-grid">
        {options.map((item) => (
          <label
            key={item.value}
            className={
              item.value === value ? "ah-choice is-selected" : "ah-choice"
            }
          >
            <input
              type="radio"
              name={name}
              checked={item.value === value}
              onChange={() => onChange(item.value)}
            />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CheckField({
  id,
  checked,
  error,
  children,
  onChange,
}: {
  id: string;
  checked: boolean;
  error?: string;
  children: ReactNode;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="ah-check">
      <label>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>{children}</span>
      </label>
      {error ? <p className="ah-error">{error}</p> : null}
    </div>
  );
}

export function StepIndicator({
  step,
  labels,
}: {
  step: number;
  labels: string[];
}) {
  return (
    <ol className="ah-steps" aria-label="Enquiry steps">
      {labels.map((label, index) => (
        <li
          key={label}
          className={
            index === step ? "is-current" : index < step ? "is-done" : undefined
          }
          aria-current={index === step ? "step" : undefined}
        >
          <span>{index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

export function LoadingButton({
  busy,
  children,
  ...props
}: {
  busy: boolean;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      className={busy ? "ah-submit is-busy" : "ah-submit"}
      disabled={busy || props.disabled}
      {...props}
    >
      {busy ? <span className="ah-spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function composePhone(code: string, number: string) {
  const national = number.trim();
  if (!national) return "";
  if (national.startsWith("+")) return national.slice(0, 20);
  return `${code} ${national}`.slice(0, 20);
}
