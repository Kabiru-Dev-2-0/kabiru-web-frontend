import TopicProvider from "@/components/eksplorasi/TopicProvider";

export default function EksplorasiLayout({ children }: { children: React.ReactNode }) {
  return <TopicProvider>{children}</TopicProvider>;
}
