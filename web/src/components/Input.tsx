import type { InputHTMLAttributes } from 'react'
import type { FieldError } from 'react-hook-form'

type InputVisualState = 'default' | 'active' | 'error'

type InputProps = {
	label: string
	visualState?: InputVisualState
	errorMessage?: string
	error?: FieldError
	className?: string
} & InputHTMLAttributes<HTMLInputElement>

function cx(...classes: Array<string | false | null | undefined>) {
	return classes.filter(Boolean).join(' ')
}

function AlertIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" aria-hidden>
			<path
				d="M12 4.5L20.25 19H3.75L12 4.5Z"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinejoin="round"
			/>
			<path d="M12 9V13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
			<path d="M12 16.5H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
		</svg>
	)
}

function Input({
	label,
	visualState: visualStateProp,
	errorMessage: errorMessageProp,
	error,
	className,
	...props
}: InputProps) {
	const hasError = !!error || visualStateProp === 'error'
	const visualState = error ? 'error' : visualStateProp
	const errorMessage = error?.message || errorMessageProp

	const stateStyles =
		visualState === 'error'
			? 'border-danger focus-visible:ring-danger/25 text-gray-600'
			: visualState === 'active'
				? 'border-blue-base focus-visible:ring-blue-base/25 text-gray-600'
				: 'border-gray-300 focus-visible:ring-gray-300/30 text-gray-600'

	return (
		<div className={cx('w-full space-y-1', className)}>
			<label className={cx('block text-text-xs font-semibold uppercase tracking-[0.08em]', hasError ? 'text-danger' : visualState === 'active' ? 'text-blue-base' : 'text-gray-400')}>
				{label}
			</label>

			<input
				className={cx(
					'h-8 w-full rounded-md border bg-gray-100 px-3 text-text-sm placeholder:text-gray-400',
					'focus-visible:outline-none focus-visible:ring-2 transition-colors duration-150',
					stateStyles,
				)}
				{...props}
			/>

			{hasError && errorMessage && (
				<p className="flex items-center gap-1 text-text-xs text-danger">
					<AlertIcon />
					{errorMessage}
				</p>
			)}
		</div>
	)
}

export type { InputProps, InputVisualState }
export default Input
