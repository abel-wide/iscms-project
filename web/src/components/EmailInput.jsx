/* eslint-disable react-refresh/only-export-components */
export function normalizeEmailInput(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed.includes('@') ? trimmed.toLowerCase() : `${trimmed.toLowerCase()}@gmail.com`;
}

export default function EmailInput({
  value,
  onChange,
  placeholder,
  required = true,
  className = '',
  leadingIcon = null,
  disabled = false,
  autoComplete = 'email',
}) {
  const showGmailChip = Boolean(value && value.trim() && !value.includes('@'));

  const handleBlur = () => {
    if (value && value.trim() && !value.includes('@')) {
      onChange(normalizeEmailInput(value));
    }
  };

  const applyGmailSuffix = () => {
    if (!value) return;
    onChange(normalizeEmailInput(value));
  };

  return (
    <div className="relative">
      {leadingIcon && (
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          {leadingIcon}
        </div>
      )}
      <input
        type="text"
        inputMode="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\s/g, ''))}
        onBlur={handleBlur}
        placeholder={placeholder || 'abel12@gmail.com'}
        className={`${className} ${showGmailChip ? 'pr-28' : ''}`}
      />
      {showGmailChip && (
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            applyGmailSuffix();
          }}
          className="absolute inset-y-1.5 right-1.5 px-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition flex items-center"
          title="Complete with @gmail.com"
        >
          @gmail.com
        </button>
      )}
    </div>
  );
}
