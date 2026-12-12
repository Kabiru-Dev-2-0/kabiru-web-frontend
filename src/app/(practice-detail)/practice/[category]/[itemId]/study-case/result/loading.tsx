export default function Loading() {
  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-14 pt-[58px]">
      <div className="mx-auto h-8 w-36 animate-pulse rounded-full bg-[#E9F2F9]" />

      <div className="mx-auto mt-5 h-16 w-32 animate-pulse rounded-lg bg-[#F0F1F3]" />

      <div className="mx-auto mt-6 h-10 w-48 animate-pulse rounded-lg bg-[#F0F1F3]" />

      <div className="mx-auto mt-5 h-[242px] max-w-[1229px] animate-pulse rounded-2xl bg-[#E9F2F9]" />

      <div className="mx-auto mt-12 flex max-w-[1229px] flex-col items-center gap-8 lg:flex-row">
        <div className="h-[280px] w-[280px] animate-pulse rounded-full bg-[#F0F1F3]" />
        <div className="h-[325px] w-full animate-pulse rounded-lg bg-[#F0F1F3]" />
      </div>
    </main>
  );
}
