export default function Loading() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-16">
      <div className="mb-8 h-8 w-64 animate-pulse rounded-lg bg-[#F0F1F3]" />

      <div className="mb-8 h-5 w-80 animate-pulse rounded bg-[#F0F1F3]" />

      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-xl border-2 border-[#E4E4E7] bg-white" />
        ))}
      </div>
    </div>
  );
}
