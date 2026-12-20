import type { CategoryId } from "@/types/theology";

export interface FeltCategoryStyle {
  pillIdle: string;
  pillActive: string;
  badge: string;
  dot: string;
}

/**
 * 상단 서재 일러스트의 책등·체크셔츠·등불에서 추출한
 * 차분하고 세련된 8가지 양모 펠트 실(Thread) 컬러 팔레트
 */
export const FELT_CATEGORY_STYLES: Record<CategoryId, FeltCategoryStyle> = {
  prolegomena: {
    pillIdle: "border-[#D4DFE8] bg-[#F5F8FB] text-[#3F5970] hover:bg-[#EAF1F7]",
    pillActive: "border-[#4A667F] bg-[#4A667F] text-[#FFFDF9]",
    badge: "border border-[#D4DFE8] bg-[#EDF3F8] text-[#3E586F]",
    dot: "bg-[#5D7C97]",
  },
  "theology-proper": {
    pillIdle: "border-[#EAD8B8] bg-[#FDF8EC] text-[#8B5A1B] hover:bg-[#F8EDD6]",
    pillActive: "border-[#A56D24] bg-[#A56D24] text-[#FFFDF9]",
    badge: "border border-[#EAD8B8] bg-[#FBF1DC] text-[#8A5819]",
    dot: "bg-[#C88A35]",
  },
  christology: {
    pillIdle: "border-[#E9D2CB] bg-[#FCF4F1] text-[#8E4635] hover:bg-[#F7E7E2]",
    pillActive: "border-[#9C4E3B] bg-[#9C4E3B] text-[#FFFDF9]",
    badge: "border border-[#E9D2CB] bg-[#F8EAE6] text-[#8B4332]",
    dot: "bg-[#B5624D]",
  },
  pneumatology: {
    pillIdle: "border-[#D6DFCA] bg-[#F6F9F2] text-[#4F6139] hover:bg-[#ECF2E4]",
    pillActive: "border-[#5D7045] bg-[#5D7045] text-[#FFFDF9]",
    badge: "border border-[#D6DFCA] bg-[#EEF3E8] text-[#4C5E36]",
    dot: "bg-[#738858]",
  },
  anthropology: {
    pillIdle: "border-[#E5D2BE] bg-[#FBF6F0] text-[#764D31] hover:bg-[#F4E9DC]",
    pillActive: "border-[#845738] bg-[#845738] text-[#FFFDF9]",
    badge: "border border-[#E5D2BE] bg-[#F5EBE0] text-[#724A2E]",
    dot: "bg-[#9E6D4A]",
  },
  soteriology: {
    pillIdle: "border-[#E2D4DF] bg-[#FAF5F9] text-[#6A4860] hover:bg-[#F2E8F0]",
    pillActive: "border-[#78526D] bg-[#78526D] text-[#FFFDF9]",
    badge: "border border-[#E2D4DF] bg-[#F3EBF1] text-[#66445C]",
    dot: "bg-[#8F6583]",
  },
  ecclesiology: {
    pillIdle: "border-[#CEE0DC] bg-[#F3F9F8] text-[#3B6259] hover:bg-[#E7F2F0]",
    pillActive: "border-[#467268] bg-[#467268] text-[#FFFDF9]",
    badge: "border border-[#CEE0DC] bg-[#E9F3F1] text-[#395F56]",
    dot: "bg-[#59887D]",
  },
  eschatology: {
    pillIdle: "border-[#D6DAE8] bg-[#F5F6FA] text-[#485373] hover:bg-[#EBEEF6]",
    pillActive: "border-[#546082] bg-[#546082] text-[#FFFDF9]",
    badge: "border border-[#D6DAE8] bg-[#ECEFF6] text-[#465170]",
    dot: "bg-[#6B779B]",
  },
};
