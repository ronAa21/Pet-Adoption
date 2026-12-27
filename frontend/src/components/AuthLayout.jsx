import PawBackground from "./PawBackground";

export const inputClass =
  "w-full rounded-full border border-[#C9D3DD] bg-white px-5 py-3.5 text-[15px] text-gray-900 placeholder:text-[#9AA4AF] outline-none transition focus:border-[#0E8F68] focus:ring-4 focus:ring-[#0E8F68]/15";

export const labelClass = "mb-1.5 block text-sm font-semibold text-[#1F2937]";

export const errorInputClass = "!border-red-500 focus:!border-red-500 focus:!ring-red-500/15";

export const buttonClass =
  "mt-1 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0B0B0B] py-3.5 text-[15px] font-bold text-white transition hover:bg-[#1f1f1f] active:scale-[0.99] disabled:cursor-not-allowed disabled:hover:bg-[#0B0B0B]";

export function Spinner() {
  return (
    <span
      className="inline-block h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/25 border-t-white"
      aria-hidden="true"
    />
  );
}

export function FieldError({ children }) {
  if(!children) return null;

  return (
    <p className="mt-2 flex items-start gap-1.5 px-5 text-[13px] font-medium text-[#C0392B]" role="alert">
      <svg
        viewBox="0 0 24 24"
        className="mt-[1px] h-[15px] w-[15px] shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

export default function AuthLayout({ pet, children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 pt-44 pb-8">
      <PawBackground />
      <div className="relative w-full max-w-[430px]">
        <img
          src={pet}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -top-[166px] h-[200px] w-auto -translate-x-1/2 select-none drop-shadow-[0_12px_20px_rgba(0,40,28,0.35)]"
        />
        <div className="auth-card auth-fade-in relative rounded-[26px] bg-[#FFFDF7] px-9 py-8 shadow-[0_28px_70px_-24px_rgba(0,32,22,0.6)]">
          {children}
        </div>
      </div>
    </div>
  );
}
