import type { CategoryId } from "@/types/theology";

export interface FeltCategoryStyle {
  pillIdle: string;
  pillActive: string;
  badge: string;
  dot: string;
}

/**
 * 밝은 아이보리(#FBF8F3) 바탕과 선명하게 대비되는
 * 8가지 깊이감 있는 양모 펠트 컬러 팔레트
 */
export const FELT_CATEGORY_STYLES: Record<CategoryId, FeltCategoryStyle> = {
  prolegomena: {
    pillIdle: "border-[#89A8C3] bg-[#C7DCEC] text-[#1E3950] hover:bg-[#B8D2E6]",
    pillActive: "border-[#314E66] bg-[#314E66] text-[#FFFDF9]",
    badge: "border border-[#9CB7CE] bg-[#D6E6F2] text-[#1E3950]",
    dot: "bg-[#355672]",
  },
  "theology-proper": {
    pillIdle: "border-[#CFA255] bg-[#F1D49B] text-[#593307] hover:bg-[#E9C888]",
    pillActive: "border-[#8C5613] bg-[#8C5613] text-[#FFFDF9]",
    badge: "border border-[#D8B26E] bg-[#F5DFB3] text-[#593307]",
    dot: "bg-[#9E6418]",
  },
  christology: {
    pillIdle: "border-[#CC9180] bg-[#E9C2B6] text-[#602415] hover:bg-[#E1B4A6]",
    pillActive: "border-[#843B2A] bg-[#843B2A] text-[#FFFDF9]",
    badge: "border border-[#D5A395] bg-[#EFD0C6] text-[#602415]",
    dot: "bg-[#984632]",
  },
  pneumatology: {
    pillIdle: "border-[#93AB78] bg-[#CEDDBB] text-[#2B3C19] hover:bg-[#C0D3A8]",
    pillActive: "border-[#465930] bg-[#465930] text-[#FFFDF9]",
    badge: "border border-[#A4B98B] bg-[#DAE6CB] text-[#2B3C19]",
    dot: "bg-[#516839]",
  },
  anthropology: {
    pillIdle: "border-[#BF946A] bg-[#E2C5A5] text-[#4A2912] hover:bg-[#D8B792]",
    pillActive: "border-[#6E4426] bg-[#6E4426] text-[#FFFDF9]",
    badge: "border border-[#CCA680] bg-[#EBD4BA] text-[#4A2912]",
    dot: "bg-[#7F502D]",
  },
  soteriology: {
    pillIdle: "border-[#B994B1] bg-[#DEC5D9] text-[#44233A] hover:bg-[#D3B5CE]",
    pillActive: "border-[#623E58] bg-[#623E58] text-[#FFFDF9]",
    badge: "border border-[#C5A5BE] bg-[#E7D4E3] text-[#44233A]",
    dot: "bg-[#744A68]",
  },
  ecclesiology: {
    pillIdle: "border-[#80ACA2] bg-[#C1DED7] text-[#1B3C35] hover:bg-[#B1D4CC]",
    pillActive: "border-[#325B52] bg-[#325B52] text-[#FFFDF9]",
    badge: "border border-[#94BAB1] bg-[#D1E8E2] text-[#1B3C35]",
    dot: "bg-[#3C6C61]",
  },
  eschatology: {
    pillIdle: "border-[#95A0C2] bg-[#CCD4E8] text-[#252F4D] hover:bg-[#BDC8E1]",
    pillActive: "border-[#3F4B6C] bg-[#3F4B6C] text-[#FFFDF9]",
    badge: "border border-[#A7B1CE] bg-[#D9DFEE] text-[#252F4D]",
    dot: "bg-[#4C5A80]",
  },
};
