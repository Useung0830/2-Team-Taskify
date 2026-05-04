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
      <aside className="z-30 w-64 flex-shrink-0 border-r border-gray-800">
        <SideMenu />
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="z-20 border-b border-gray-800">
          <DashboardHeader
            members={memberData.members}
            totalCount={memberData.totalCount}
          />
        </header>

        <main className="flex-1 overflow-y-auto bg-[#1B1A1F]">{children}</main>
      </div>

      {modal}
    </div>
  );
}
