import type { CategoryId } from "@/types/theology";

export interface FeltCategoryStyle {
  pillIdle: string;
  pillActive: string;
  badge: string;
  dot: string;
}

/**
 * 바탕 베이지(#F8F1E6)와 또렷하게 구분되면서도 차분하고 세련된
 * 8가지 양모 펠트 실(Thread) 컬러 팔레트
 */
export const FELT_CATEGORY_STYLES: Record<CategoryId, FeltCategoryStyle> = {
  prolegomena: {
    pillIdle: "border-[#B3C8DA] bg-[#E1ECF5] text-[#2D485F] hover:bg-[#D5E4F0]",
    pillActive: "border-[#3F5C75] bg-[#3F5C75] text-[#FFFDF9]",
    badge: "border border-[#B3C8DA] bg-[#E4EEF6] text-[#2D485F]",
    dot: "bg-[#4A6B88]",
  },
  "theology-proper": {
    pillIdle: "border-[#DFC08A] bg-[#F6E6C6] text-[#704410] hover:bg-[#F0DAB0]",
    pillActive: "border-[#9C641D] bg-[#9C641D] text-[#FFFDF9]",
    badge: "border border-[#DFC08A] bg-[#F7E9CC] text-[#704410]",
    dot: "bg-[#BD7F2B]",
  },
  christology: {
    pillIdle: "border-[#DEB5A9] bg-[#F3DCD5] text-[#763424] hover:bg-[#ECCEC5]",
    pillActive: "border-[#924634] bg-[#924634] text-[#FFFDF9]",
    badge: "border border-[#DEB5A9] bg-[#F4E0DA] text-[#763424]",
    dot: "bg-[#AD5742]",
  },
  pneumatology: {
    pillIdle: "border-[#B8C7A4] bg-[#E3ECD7] text-[#3C4D28] hover:bg-[#D6E3C6]",
    pillActive: "border-[#52653B] bg-[#52653B] text-[#FFFDF9]",
    badge: "border border-[#B8C7A4] bg-[#E6EEDB] text-[#3C4D28]",
    dot: "bg-[#657C4B]",
  },
  anthropology: {
    pillIdle: "border-[#D5B696] bg-[#EEDEC9] text-[#5E391F] hover:bg-[#E6D1B7]",
    pillActive: "border-[#7A4E30] bg-[#7A4E30] text-[#FFFDF9]",
    badge: "border border-[#D5B696] bg-[#F0E1CE] text-[#5E391F]",
    dot: "bg-[#93613F]",
  },
  soteriology: {
    pillIdle: "border-[#D1B9CC] bg-[#EBDFEA] text-[#55344B] hover:bg-[#E2D1E0]",
    pillActive: "border-[#6F4A64] bg-[#6F4A64] text-[#FFFDF9]",
    badge: "border border-[#D1B9CC] bg-[#EEE2EC] text-[#55344B]",
    dot: "bg-[#865B7A]",
  },
  ecclesiology: {
    pillIdle: "border-[#AECAC4] bg-[#DBEBE7] text-[#2A4E46] hover:bg-[#CDE3DD]",
    pillActive: "border-[#3E685E] bg-[#3E685E] text-[#FFFDF9]",
    badge: "border border-[#AECAC4] bg-[#DFEEEA] text-[#2A4E46]",
    dot: "bg-[#4F7E73]",
  },
  eschatology: {
    pillIdle: "border-[#B9C0D8] bg-[#E2E6F2] text-[#364060] hover:bg-[#D5DBEC]",
    pillActive: "border-[#4B5779] bg-[#4B5779] text-[#FFFDF9]",
    badge: "border border-[#B9C0D8] bg-[#E5E9F4] text-[#364060]",
    dot: "bg-[#606C92]",
  },
};
