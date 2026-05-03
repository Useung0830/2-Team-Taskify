"use client";

import { use, useEffect, useState } from "react";

// DashboardHeader와 getMemberList 추가 import
import {
  getColumnList,
  getDashboardDetail,
  getMemberList,
  postLogin,
} from "@/api/data";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Member } from "@/types/api"; // Member 타입 import
import { HashtagIcon } from "@/assets/dashboard/ic-colorchips";

import { ColumnList } from "./_components/ColumnList";

// 기존 인터페이스 유지
export interface ColumnList {
  id: number;
  title: string;
  createdAt: string;
  updatedAt: string;
  teamId: string;
}

export interface Dashboard {
  id: number;
  title: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  createdByMe: boolean;
  userId: number;
}

interface DashboardPageProps {
  params: Promise<{ id: number }>;
}

export default function Dashboard({ params }: DashboardPageProps) {
  const [columnList, setColumnList] = useState<ColumnList[]>();
  const [activeCol, setActiveCol] = useState<ColumnList>();
  const [dashboardDetail, setDashboardDetail] = useState<Dashboard>();

  // [추가] 멤버 데이터를 담을 상태
  const [members, setMembers] = useState<Member[]>([]);
  const [totalMemberCount, setTotalMemberCount] = useState(0);

  const { id } = use(params);

  useEffect(() => {
    const setUp = async () => {
      // 기존 임시 로그인 로직 유지
      await postLogin({ email: "333@333.com", password: "123123123" });
    };

    const fetchDashboardData = async () => {
      try {
        // 기존 데이터 조회 로직 유지
        const columnData = await getColumnList(id);
        const dashboardData = await getDashboardDetail(id);

        // [추가] 헤더에 뿌려줄 멤버 목록 조회
        const memberData = await getMemberList({ dashboardId: id, size: 20 });

        setColumnList(columnData.data);
        setDashboardDetail(dashboardData);

        // [추가] 멤버 상태 업데이트
        setMembers(memberData.members);
        setTotalMemberCount(memberData.totalCount);

        if (columnData.data && columnData.data.length > 0) {
          setActiveCol(columnData.data[0]);
        }
      } catch (error) {
        console.error("데이터 로딩 실패:", error);
      }
    };

    setUp().then(() => fetchDashboardData());
  }, [id]);

  const handleTabSwitch = (col: ColumnList) => {
    setActiveCol(col);
  };

  if (!columnList || !dashboardDetail) {
    return <div className="p-10 text-white">로딩 중...</div>;
  }

  return (
    <>
      {/* [추가] 상단 고정 헤더 배치 */}
      <DashboardHeader members={members} totalCount={totalMemberCount} />

      {/* 기존 레이아웃 유지 + 헤더 높이만큼 여백(pt-15 등) 추가 권장 */}
      <div className="px-5 pt-15 text-gray-100 md:pt-20 lg:px-12.5">
        <div className="flex items-center gap-1 pt-6 pb-3.5 md:mx-10 lg:mx-0">
          <HashtagIcon />
          <h1 className="text-2xl font-bold">{dashboardDetail?.title}</h1>
        </div>

        {/* 모바일과 태블릿 환경 전용 UI (탭) - 기존 로직 유지 */}
        <div className="flex w-full gap-4 overflow-scroll py-6 [-ms-overflow-style:none] [scrollbar-width:none] md:mx-10 lg:hidden [&::-webkit-scrollbar]:hidden">
          {columnList.map((column) => (
            <button
              key={column.id}
              onClick={() => handleTabSwitch(column)}
              className={`min-h-8 cursor-pointer rounded-4xl border border-gray-600 px-4 whitespace-nowrap transition-colors ${
                activeCol?.id === column.id
                  ? "bg-green-500 text-white"
                  : "bg-gray-900"
              }`}
            >
              {column.title}
            </button>
          ))}
        </div>

        {/* 모바일/태블릿용 단일 컬럼 뷰 - 기존 로직 유지 */}
        <div className="pt-2.5 lg:hidden">
          <div className="flex w-full justify-center gap-1.5">
            {activeCol ? (
              <ColumnList key={activeCol.id} column={activeCol} />
            ) : (
              <div className="text-gray-400">컬럼 데이터가 없습니다.</div>
            )}
          </div>
        </div>

        {/* 데스크탑용 전체 컬럼 뷰 - 기존 로직 유지 */}
        <div className="hidden gap-15 lg:flex">
          {columnList?.map((column) => (
            <ColumnList key={column.id} column={column} />
          ))}
        </div>
      </div>
    </>
  );
}
