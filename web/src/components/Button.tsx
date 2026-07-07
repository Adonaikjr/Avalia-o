import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary'
type ButtonVisualState = 'default' | 'hover' | 'disabled'

type ButtonProps = {
	label: string
	icon?: ReactNode
	iconOnly?: boolean
	variant?: ButtonVariant
	visualState?: ButtonVisualState
	className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'>

function cx(...classes: Array<string | false | null | undefined>) {
	return classes.filter(Boolean).join(' ')
}

function Button({
	label,
	icon,
	iconOnly = false,
	variant = 'primary',
	visualState = 'default',
	className,
	...props
}: ButtonProps) {
	const isDisabled = visualState === 'disabled'
	const isHover = visualState === 'hover'

	const shared = 'inline-flex items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-base/50'

	const sizing = iconOnly
		? 'h-6 w-6 text-text-xs'
		: 'h-8 shrink-0 px-4 text-text-xs font-semibold'

	const variantStyles =
		variant === 'primary'
			? cx(
					isDisabled && 'bg-blue-base/45 text-gray-100',
					!isDisabled && isHover && 'bg-blue-dark text-gray-100',
					!isDisabled && !isHover && 'bg-blue-base text-gray-100',
				)
			: cx(
					'border border-gray-300',
					isDisabled && 'bg-gray-200 text-gray-400 border-gray-200',
					!isDisabled && isHover && 'bg-blue-base/10 border-blue-base text-blue-base',
					!isDisabled && !isHover && 'bg-gray-200 text-gray-500',
				)

	return (
		<button
			type="button"
			aria-disabled={isDisabled}
			disabled={isDisabled}
			className={cx(shared, sizing, variantStyles, className)}
			{...props}
		>
			{icon && <span className={cx('inline-flex', !iconOnly && 'mr-1.5')}>{icon}</span>}
			{!iconOnly && <span>{label}</span>}
		</button>
	)
}

export type { ButtonProps, ButtonVariant, ButtonVisualState }
export default Button
