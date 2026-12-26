import { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    className,
    id,
    leadingIcon,
    trailingIcon,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;

  const describedBy = [
    ariaDescribedBy,
    error && `${inputId}-error`,
    !error && helperText && `${inputId}-helper`,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className="w-full min-w-0 space-y-1.5">

      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="flex items-center gap-1 text-[13px] font-medium
                     text-zinc-700 dark:text-zinc-300"
        >
          {label}

          {props.required && (
            <span className="text-red-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {/* Input Container */}
      <div className="group relative w-full">

        {/* Leading Icon */}
        {leadingIcon && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-0 left-0',
              'flex w-11 items-center justify-center',
              'text-zinc-400 transition-colors duration-200',
              'group-focus-within:text-zinc-900',
              'dark:text-zinc-500',
              'dark:group-focus-within:text-zinc-100',
              error && 'text-red-500'
            )}
          >
            {leadingIcon}
          </span>
        )}

        {/* Input */}
        <input
          {...props}
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={describedBy}
          className={cn(
            // Layout
            'block h-11 w-full min-w-0 rounded-2xl px-3.5',

            // Typography
            'text-sm font-normal text-zinc-900',
            'placeholder:text-zinc-400',

            // Light mode
            'border border-zinc-200 bg-white',
            'shadow-sm shadow-zinc-950/[0.02]',

            // Interaction
            'transition-[background-color,border-color,box-shadow]',
            'duration-200 ease-out',
            'hover:border-zinc-300',
            'focus:outline-none',
            'focus:border-zinc-500',
            'focus:ring-2 focus:ring-zinc-500/10',

            // Dark mode
            'dark:border-zinc-800',
            'dark:bg-zinc-900',
            'dark:text-zinc-100',
            'dark:placeholder:text-zinc-500',
            'dark:hover:border-zinc-700',
            'dark:focus:border-zinc-500',
            'dark:focus:ring-zinc-400/10',

            // Disabled state
            'disabled:cursor-not-allowed',
            'disabled:bg-zinc-100',
            'disabled:opacity-60',
            'dark:disabled:bg-zinc-800',

            // Optional icon spacing
            leadingIcon && 'pl-11',
            trailingIcon && 'pr-11',

            // Validation
            error &&
              'border-red-400 bg-red-50/30 ' +
              'hover:border-red-400 ' +
              'focus:border-red-500 focus:ring-red-500/10 ' +
              'dark:border-red-500/60 dark:bg-red-500/[0.04]',

            className
          )}
        />

        {/* Trailing Icon */}
        {trailingIcon && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-0 right-0',
              'flex w-11 items-center justify-center',
              'text-zinc-400 transition-colors duration-200',
              'group-focus-within:text-zinc-900',
              'dark:text-zinc-500',
              'dark:group-focus-within:text-zinc-100'
            )}
          >
            {trailingIcon}
          </span>
        )}
      </div>

      {/* Validation Error */}
      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="px-1 text-xs font-medium leading-relaxed
                     text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {/* Helper Text */}
      {helperText && !error && (
        <p
          id={`${inputId}-helper`}
          className="px-1 text-xs leading-relaxed
                     text-zinc-500 dark:text-zinc-400"
        >
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;