export default function Loading() {
  return (
    <div
      className="min-h-[calc(100vh-4rem)] bg-white px-4 py-16 sm:py-24"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="relative flex h-24 w-24 items-center justify-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border-4 border-gray-100" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-black border-r-[#C1FF00]" />
          <svg width="42" height="42" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="47" y="10" width="6" height="38" rx="2" fill="black" />
            <rect x="47" y="10" width="6" height="35" rx="2" fill="black" transform="rotate(-25, 50, 48)" />
            <rect x="47" y="10" width="6" height="35" rx="2" fill="black" transform="rotate(25, 50, 48)" />
            <rect x="8" y="46" width="84" height="7" rx="1" fill="black" />
          </svg>
        </div>

        <p className="mt-6 text-lg font-black tracking-tight text-black">LitLab</p>
        <p className="mt-1 text-sm font-medium text-gray-500">Se încarcă pagina…</p>

        <div className="mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
          <div className="h-full w-1/2 animate-[loading-slide_1.2s_ease-in-out_infinite] rounded-full bg-[#C1FF00]" />
        </div>
      </div>
    </div>
  );
}
