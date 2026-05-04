"use client";

import { useSearchParams } from "next/navigation";
import { use, useEffect, useState } from "react";

// [변경] getMemberList 추가 import (헤더 멤버 표시용)
import { getColumnList, getDashboardDetail, getMemberList } from "@/api/data";
// [변경] DashboardHeader 추가 (대시보드 상단 유저 목록 및 정보 표시)
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Member } from "@/types/api";
import { HashtagIcon } from "@/assets/dashboard/ic-colorchips";

import { ColumnAdd } from "./_components/ColumnAdd";
import { ColumnList } from "./_components/ColumnList";

// [참고] 인터페이스 이름은 컴포넌트명(ColumnList)과 중복되지 않게 'Column'으로 사용하는 것이 관례상 좋습니다.
export interface Column {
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
  const { id } = use(params);
  const searchParams = useSearchParams();

  // [변경] 초기값을 빈 배열([])로 설정하여 렌더링 시 map 에러를 방지함
  const [columnList, setColumnList] = useState<Column[]>([]);
  // [변경] 초기 렌더링 시 columnList가 없으므로 null로 시작 (useEffect에서 데이터 주입)
  const [activeCol, setActiveCol] = useState<Column | null>(null);
  const [dashboardDetail, setDashboardDetail] = useState<Dashboard | null>(
    null
  );

  // [추가] 멤버 목록 관리를 위한 신규 상태
  const [members, setMembers] = useState<Member[]>([]);
  const [totalMemberCount, setTotalMemberCount] = useState(0);
  // [추가] 로딩 상태 분리 (데이터가 오기 전 UI 깜빡임 방지)
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        // [변경] Promise.all을 사용하여 3개의 API를 병렬로 호출 (성능 대폭 개선)
        const [columnData, dashboardData, memberData] = await Promise.all([
          getColumnList(id),
          getDashboardDetail(id),
          getMemberList({ dashboardId: id, size: 20 }),
        ]);

        setColumnList(columnData.data);
        setDashboardDetail(dashboardData);
        // [추가] 멤버 정보 업데이트
        setMembers(memberData.members);
        setTotalMemberCount(memberData.totalCount);

        // [유지] 데이터 로드 후 첫 번째 컬럼을 활성 탭으로 설정
        if (columnData.data && columnData.data.length > 0) {
          setActiveCol(columnData.data[0]);
        }
      } catch (error) {
        console.error("데이터 로딩 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [id, searchParams]);

  // [변경] 함수형 업데이트(() => col) 대신 직관적인 값 할당으로 수정
  const handleTabSwitch = (col: Column) => {
    setActiveCol(col);
  };

  // [변경] isLoading 상태를 활용한 초기 진입 가드
  if (isLoading || !dashboardDetail) {
    // @TODO 스켈레톤 UI 삽입
    return <div className="p-10 text-white">로딩 중...</div>;
  }

  return (
    <>
      {/* [추가] 대시보드 공통 헤더: 멤버 프로필 리스트 전달 */}
      <DashboardHeader members={members} totalCount={totalMemberCount} />

      {/* [변경] 헤더 높이를 고려한 pt-15(패딩 탑) 추가 권장 */}
      <div className="px-5 pt-15 text-gray-100 md:pt-20 lg:px-12.5">
        {/* 대시보드 타이틀 */}
        <div className="flex items-center gap-1 pt-6 pb-3.5 md:mx-10 lg:mx-0">
          <HashtagIcon color={dashboardDetail.color} />
          <h1 className="text-2xl font-bold">{dashboardDetail.title}</h1>
        </div>

        {/* 모바일/태블릿 탭 메뉴 */}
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

        {/* 모바일/태블릿용 단일 컬럼 뷰 */}
        <div className="pt-2.5 lg:hidden">
          <div className="flex w-full justify-center gap-1.5">
            {activeCol ? (
              <div className="w-full">
                <ColumnList key={activeCol.id} column={activeCol} />
                {/* [유지] 컬럼 하단에 추가 버튼 배치 */}
                <ColumnAdd />
              </div>
            ) : (
              <div className="text-gray-400">컬럼 데이터가 없습니다.</div>
            )}
          </div>
        </div>

        {/* 데스크탑용 전체 컬럼 뷰 */}
        <div className="hidden gap-15 lg:flex">
          {columnList.map((column) => (
            <ColumnList key={column.id} column={column} />
          ))}
          {/* [유지] 모든 컬럼 끝에 추가 버튼 배치 */}
          <ColumnAdd />
        </div>
      </div>
    </>
  );
}
