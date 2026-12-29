"use client";

import { Check, ChevronDown, Minus, Plus } from "lucide-react";
import {
  useId,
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

function DialCode({
  code,
  onCode,
}: {
  code: string;
  onCode: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = useId();
  const choices = callingCodes.filter((row) =>
    row.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  function choose(value: string) {
    onCode(value);
    setOpen(false);
    setQuery("");
    setActive(0);
  }
  return (
    <div className="dial-code">
      <input
        role="combobox"
        aria-label="Country calling code"
        autoComplete="off"
        aria-controls={open ? list : undefined}
        aria-expanded={open}
        aria-autocomplete="list"
        aria-activedescendant={
          open && choices[active] ? list + "-" + active : undefined
        }
        value={
          open
            ? query
            : (callingCodes.find((row) => row[0] === code)?.join(" ") ?? code)
        }
        placeholder="Country or code"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => choose(code)}
        onChange={(e) => {
          setActive(0);
          setOpen(true);
          setQuery(e.target.value);
        }}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === "Escape") {
            e.stopPropagation();
            e.preventDefault();
            choose(code);
          }
          if (e.key === "Enter") {
            e.preventDefault();
            choose(choices[active]?.[0] ?? code);
          }
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = Math.max(
              0,
              Math.min(
                choices.length - 1,
                active + (e.key === "ArrowDown" ? 1 : -1),
              ),
            );
            setActive(next);
            document
              .getElementById(list + "-" + next)
              ?.scrollIntoView({ block: "nearest" });
          }
        }}
      />
      <ChevronDown size={16} />
      {open && (
        <ul
          id={list}
          role="listbox"
          aria-label="Calling codes"
          className="ah-combobox-list"
        >
          {!choices.length && (
            <li role="presentation">No matching country or code</li>
          )}
          {choices.map(([value, name], i) => (
            <li
              key={value}
              id={list + "-" + i}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(value)}
            >
              {value} {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function PhoneField({
  code,
  number,
  error,
  searchable = false,
  onCode,
  onNumber,
}: {
  code: string;
  number: string;
  error?: string;
  searchable?: boolean;
  onCode: (value: string) => void;
  onNumber: (value: string) => void;
}) {
  return (
    <div className="ah-field">
      <label htmlFor="enquiry-phone">Phone</label>
      <div className="ah-phone">
        {searchable ? (
          <DialCode code={code} onCode={onCode} />
        ) : (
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
        )}
        <input
          placeholder={searchable ? "Phone number" : undefined}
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
  const [active, setActive] = useState(-1);
  const normalize = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const matches = options.filter((item) =>
    normalize(item.label).includes(normalize(query)),
  );
  function choose(item: (typeof options)[number]) {
    onChange(item.value);
    setQuery("");
    setOpen(false);
    setActive(-1);
  }
  return (
    <div className="ah-field ah-combobox">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? list : undefined}
        aria-autocomplete="list"
        aria-activedescendant={
          open && matches[active] ? list + "-" + active : undefined
        }
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + "-problem" : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={selected?.label ?? query}
        onFocus={(e) => {
          if (selected) setQuery("");
          e.target.select();
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
        }}
        onChange={(e) => {
          const text = e.target.value;
          setQuery(text);
          setActive(-1);
          setOpen(true);
          onChange(
            options.find((o) => normalize(o.label) === normalize(text))
              ?.value ?? "",
          );
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
            setActive(-1);
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            const next =
              e.key === "ArrowDown"
                ? Math.min(matches.length - 1, active + 1)
                : Math.max(0, active - 1);
            setActive(next);
            requestAnimationFrame(() =>
              document
                .getElementById(list + "-" + next)
                ?.scrollIntoView({ block: "nearest" }),
            );
          }
          if (open && e.key === "Enter") {
            e.preventDefault();
            const item = matches[active] ?? (query ? matches[0] : selected);
            if (item) choose(item);
          }
        }}
      />
      {open && (
        <>
          <ul
            id={list}
            role="listbox"
            aria-label={label}
            className="ah-combobox-list"
          >
            {matches.map((item, index) => (
              <li role="presentation" key={item.value}>
                <button
                  type="button"
                  role="option"
                  tabIndex={-1}
                  id={list + "-" + index}
                  aria-selected={item.value === value}
                  className={
                    index === active || item.value === value
                      ? "is-selected"
                      : undefined
                  }
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(item)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          {!matches.length && (
            <p role="status" className="ah-hint">
              No matching destination. Try another country.
            </p>
          )}
        </>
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
  icons,
  legend,
  name,
  value,
  options,
  onChange,
}: {
  icons?: ReactNode[];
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
        {options.map((item, index) => (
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
            {icons?.[index]}
            <span>{item.label}</span>
            {icons && item.value === value && (
              <Check className="choice-check" size={18} />
            )}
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
          <span>{index < step ? <Check size={15} /> : index + 1}</span>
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
