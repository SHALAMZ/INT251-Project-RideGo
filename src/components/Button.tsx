import type { ButtonHTMLAttributes } from 'react';

export type Variant = 'primary' | 'outline' | 'danger' | 'destructive';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  danger: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
  destructive: 'bg-red-600 text-white hover:bg-red-700',
};

// ใช้กำหนดสไตล์ให้ <Link> ที่หน้าตาเหมือนปุ่มด้วย
export const buttonClass = (variant: Variant = 'primary', small = false) =>
  `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 disabled:cursor-not-allowed disabled:opacity-50 ${
    small ? 'h-9 px-3 text-sm' : 'h-11 px-5'
  } ${VARIANTS[variant]}`;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  small?: boolean;
}

export default function Button({ variant = 'primary', small = false, className = '', ...props }: ButtonProps) {
  return <button className={`${buttonClass(variant, small)} ${className}`} {...props} />;
}
