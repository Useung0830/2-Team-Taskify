/* src/app/dashboard/[id]/_components/TaskEditModal.tsx */
"use client";

import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal/Modal";
import { ModalCloseButton } from "@/components/modal/ModalCloseButton";
import TaskEditContainer from "./TaskEditContainer";

interface Props {
  dashboardId: number;
  cardId: number;
  onClose: () => void;
}

export default function TaskEditModal({ dashboardId, cardId, onClose }: Props) {
  const router = useRouter();

  // 수정 취소 시 다시 상세 보기(?mode 제거)로 이동
  const handleCancel = () => {
    router.push(`/dashboard/${dashboardId}?cardId=${cardId}`, {
      scroll: false,
    });
  };

  return (
    <Modal onClose={onClose}>
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="fixed top-1/2 left-1/2 z-[100] flex h-full max-h-[820px] w-full max-w-[375px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto bg-[#1B1A1F] p-5 text-white shadow-2xl md:h-auto md:min-h-[700px] md:w-135 md:max-w-none md:rounded-3xl md:border md:border-[#333] md:p-7"
      >
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">할 일 수정</h2>
          <ModalCloseButton onClick={onClose} />
        </div>

        <TaskEditContainer
          dashboardId={dashboardId}
          cardId={cardId}
          onCancel={handleCancel}
        />
      </div>
    </Modal>
  );
}
