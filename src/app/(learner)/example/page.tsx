import ExampleApiIntegration from "@/components/example/ExampleApiIntegration";

export default function ExamplePage() {
  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-default">Developer Tools</p>

        <h1 className="text-2xl font-bold text-text-heading">API Integration Example</h1>

        <p className="max-w-3xl text-sm leading-6 text-text-paragraph">
          Contoh implementasi integrasi API Gateway Kabiru. Halaman ini menampilkan data materi yang diperoleh secara langsung dari backend.
        </p>
      </header>

      <ExampleApiIntegration />
    </section>
  );
}
