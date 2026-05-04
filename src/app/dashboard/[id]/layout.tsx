import { getMemberList } from "@/api/data";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { SideMenu } from "@/components/SideMenu";

interface DashboardLayoutProps {
  children: React.ReactNode;
  modal: React.ReactNode;
  params: Promise<{ id: number }>;
}
// DashboardLayout.tsx 수정

export default async function DashboardLayout({
  children,
  modal,
  params,
}: DashboardLayoutProps) {
  const { id } = await params;
  const memberData = await getMemberList({ dashboardId: id, size: 20 });

  return (
    <div className="flex h-screen w-full bg-[#1B1A1F]">
      <aside className="z-30 hidden w-64 flex-shrink-0 md:block">
        <SideMenu />
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="z-20 w-full flex-shrink-0 bg-[#1B1A1F]">
          <DashboardHeader
            members={memberData.members}
            totalCount={memberData.totalCount}
          />
        </header>

        <main className="flex-1 overflow-y-auto bg-[#1B1A1F] pt-14">
          <div className="mx-auto h-full w-full max-w-7xl px-4 lg:px-8">
            {children}
            <div className="h-20" />
          </div>
        </main>
      </div>

      {modal}
    </div>
  );
}
