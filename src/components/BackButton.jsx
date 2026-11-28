import { useNavigate } from 'react-router-dom';

export default function BackButton({ fallbackTo = '/', onClick, className = '' }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Go back"
      className={`group inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-none border-0 bg-transparent px-1 py-1 text-[12px] font-medium tracking-normal text-[#191C1F] transition-opacity duration-200 hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${className}`}
    >
      <svg
        className="h-3.5 w-3.5 transition-transform duration-200 ease-in group-hover:-translate-x-0.5"
        viewBox="0 0 1024 1024"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M874.69 495.52c0 11.3-9.17 20.47-20.47 20.47H249.45l188.08 188.08c7.99 7.99 7.99 20.95 0 28.94a20.43 20.43 0 0 1-14.47 6c-5.24 0-10.48-2-14.48-6L185.58 510c-3.84-3.84-6-9.05-6-14.47 0-5.44 2.16-10.63 6-14.47l223.02-223.03c7.99-7.99 20.96-7.99 28.95 0 7.99 8 7.99 20.96 0 28.95L249.47 475.06h604.75c11.3 0 20.47 9.16 20.47 20.46Z" />
      </svg>
      <span>Back</span>
    </button>
  );
}
