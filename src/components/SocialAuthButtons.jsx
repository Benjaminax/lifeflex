function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.78-.07-1.53-.2-2.25H12v4.26h6.44a5.5 5.5 0 0 1-2.39 3.61v2.95h3.87c2.26-2.08 3.57-5.14 3.57-8.57Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.87-2.95c-1.08.72-2.46 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.04A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.33A7.2 7.2 0 0 1 4.9 12c0-.81.14-1.59.37-2.33V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4-3.04Z" />
      <path fill="#EA4335" d="M12 4.72c1.77 0 3.35.61 4.6 1.81l3.45-3.45C17.95 1.14 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4 3.04C6.22 6.83 8.87 4.72 12 4.72Z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M16.37 1.43c0 1.14-.42 2.2-1.2 3.05-.88.96-2.31 1.7-3.52 1.6-.15-1.1.4-2.27 1.16-3.1.83-.9 2.26-1.55 3.56-1.55Zm4.57 15.67c-.59 1.3-.87 1.88-1.63 3.03-1.06 1.61-2.55 3.62-4.39 3.64-1.64.02-2.06-1.06-4.28-1.05-2.23.01-2.69 1.07-4.33 1.05-1.84-.02-3.25-1.83-4.31-3.44-2.96-4.47-3.27-9.71-1.44-12.5 1.29-1.95 3.33-3.1 5.25-3.1 1.96 0 3.19 1.07 4.81 1.07 1.57 0 2.53-1.08 4.79-1.08 1.71 0 3.53.93 4.82 2.52-4.24 2.32-3.55 8.38.71 9.86Z" />
    </svg>
  );
}

export default function SocialAuthButtons({ onSelect }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => onSelect('Google')}
        className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 text-[14px] font-semibold text-[#191C1F] transition-colors hover:bg-[#F7F8FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        <GoogleMark />
        Continue with Google
      </button>
      <button
        type="button"
        onClick={() => onSelect('Apple')}
        className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 text-[14px] font-semibold text-[#191C1F] transition-colors hover:bg-[#F7F8FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        <AppleMark />
        Continue with Apple
      </button>
    </div>
  );
}
