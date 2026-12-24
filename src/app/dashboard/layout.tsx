import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export default function DashboardLayout({ children, panel }: LayoutProps<"/dashboard">) {
  return (
    <>
      <SiteHeader />
      <main className="wrap flex-1 py-8 lg:py-10">{children}</main>
      {panel}
      <SiteFooter />
    </>
  );
}
