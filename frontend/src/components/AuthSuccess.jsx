export default function AuthSuccess({ title, subtitle, children }) {
  return (
    <div className="flex flex-col items-center py-3 text-center">
      <span className="success-pop flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#0B7A58]">
        <svg
          viewBox="0 0 24 24"
          className="h-8 w-8"
          fill="none"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>

      <h1 className="success-rise success-rise-delay mt-6 text-[28px] font-extrabold tracking-tight text-[#0B0B0B]">
        {title}
      </h1>
      <p className="success-rise success-rise-delay mt-2 text-[15px] text-[#6B7280]">
        {subtitle}
      </p>

      {children && (
        <div className="success-rise success-rise-delay mt-6 w-full">
          {children}
        </div>
      )}
    </div>
  );
}
