import GoogleProvider from "@/components/provider/GoogleProvider";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <GoogleProvider>{children}</GoogleProvider>;
}
