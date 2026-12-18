export default function LoadStatus({ label, retry }: { label: string; retry?: () => void }) {
  return (
    <div role={retry ? "alert" : "status"} className="flex min-h-32 flex-col items-center justify-center gap-3 text-center text-text-paragraph">
      <p>{retry ? `Gagal memuat ${label}.` : `Memuat ${label}…`}</p>
      {retry && (
        <button type="button" onClick={retry} className="font-semibold text-primary-default hover:underline">
          Coba lagi
        </button>
      )}
    </div>
  );
}
