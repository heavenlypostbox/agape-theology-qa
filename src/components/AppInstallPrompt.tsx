"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  MoreHorizontal,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PlatformMode =
  | "standalone"
  | "android-inapp"
  | "ios-inapp"
  | "ios-safari"
  | "android-prompt"
  | "android-manual"
  | "desktop-prompt"
  | "hidden";

const DISMISS_KEY = "agape-install-banner-dismissed-at";
const DISMISS_DAYS = 7;

export default function AppInstallPrompt() {
  const [mode, setMode] = useState<PlatformMode>("hidden");
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [installedJustNow, setInstalledJustNow] = useState(false);
  const [inAppName, setInAppName] = useState<string>("앱 내 브라우저");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Register Service Worker for true Android PWA install & offline support
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Silent fail if blocked
      });
    }

    // 2. Check if already running as an installed standalone app
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    if (isStandalone) {
      setMode("standalone");
      return;
    }

    // 3. Check 7-day dismiss cookie in localStorage
    try {
      const saved = window.localStorage.getItem(DISMISS_KEY);
      if (saved) {
        const diffDays = (Date.now() - Number(saved)) / (1000 * 60 * 60 * 24);
        if (diffDays < DISMISS_DAYS) {
          setBannerDismissed(true);
        }
      }
    } catch {
      // Ignore storage errors
    }

    const ua = navigator.userAgent || "";
    const isIOS =
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);

    const isKakao = /KAKAOTALK/i.test(ua);
    const isNaver = /NAVER/i.test(ua);
    const isInApp = isKakao || isNaver || /Instagram|FBAN|FBAV|Line/i.test(ua);

    if (isKakao) setInAppName("카카오톡");
    else if (isNaver) setInAppName("네이버 앱");

    if (isInApp) {
      setMode(isIOS ? "ios-inapp" : "android-inapp");
    } else if (isIOS) {
      setMode("ios-safari");
    } else if (isAndroid) {
      // Show manual Android guide as fallback until beforeinstallprompt fires
      setMode("android-manual");
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setMode(isAndroid ? "android-prompt" : "desktop-prompt");
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalledJustNow(true);
      setModalOpen(false);
      setTimeout(() => setMode("standalone"), 2500);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  const handlePrimaryAction = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setInstalledJustNow(true);
      }
      return;
    }
    setModalOpen(true);
  };

  const handleOpenInChromeAndroid = () => {
    const cleanUrl = window.location.href.replace(/^https?:\/\//, "");
    window.location.href = `intent://${cleanUrl}#Intent;scheme=https;package=com.android.chrome;end`;
  };

  if (mode === "standalone" || mode === "hidden") {
    return null;
  }

  const isOneTap = mode === "android-prompt" || mode === "desktop-prompt";

  return (
    <>
      {/* Subtle footer trigger so users can install anytime even if banner was dismissed */}
      <div className="mb-4 flex justify-center">
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="felt-pill-idle inline-flex items-center gap-2 rounded-full border border-[#D4BD9C] bg-[#EFE2CE] px-4 py-2 text-xs font-bold text-[#4C311D] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#E7D4B8]"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#7A5130]" />
          <span>
            {isOneTap
              ? "아가페신학 앱 바로 설치하기"
              : "휴대폰 홈 화면에 앱처럼 추가하는 방법"}
          </span>
        </button>
      </div>

      {/* Floating bottom install bar (shown until dismissed or installed) */}
      {!bannerDismissed && (
        <div
          role="region"
          aria-label="앱 설치 안내"
          className="fixed inset-x-0 bottom-3 z-40 mx-auto max-w-md px-3 sm:bottom-5"
        >
          <div className="flex items-center gap-3 rounded-2xl border-2 border-[#D4BD9C] bg-[#FBF6EE]/95 p-3 shadow-[0_12px_30px_rgba(76,49,29,0.22)] backdrop-blur-md">
            <img
              src="/icon-192.png"
              alt="아가페신학 앱 아이콘"
              className="h-11 w-11 shrink-0 rounded-xl border border-[#DFCBB0] shadow-sm"
            />
            <div className="min-w-0 flex-1">
              {installedJustNow ? (
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#4C311D]">
                  <CheckCircle2 className="h-4 w-4 text-[#5D7045]" />
                  홈 화면에 설치되었습니다!
                </p>
              ) : (
                <>
                  <p className="truncate text-[13.5px] font-extrabold text-[#3B2616]">
                    아가페신학 앱으로 편하게 보기
                  </p>
                  <p className="truncate text-[11.5px] font-medium text-[#7A5C43]">
                    {isOneTap
                      ? "터치 한 번으로 홈 화면에 바로 설치"
                      : "무료 · 5초 만에 홈 화면 아이콘 추가"}
                  </p>
                </>
              )}
            </div>

            {!installedJustNow && (
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center gap-1 rounded-full bg-[#4C311D] px-3.5 py-2 text-xs font-bold text-[#FBF6EE] shadow-sm transition hover:bg-[#3A2414] active:scale-95"
                >
                  <Download className="h-3.5 w-3.5" />
                  {isOneTap ? "앱 설치" : "설치 방법"}
                </button>
                <button
                  type="button"
                  onClick={handleDismissBanner}
                  aria-label="설치 안내 닫기"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#8B6F56] transition hover:bg-[#EFE2CE] hover:text-[#4C311D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Visual Step-by-Step Bottom Sheet Modal (iOS Safari / KakaoTalk / Android fallback) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2C1C10]/50 p-3 backdrop-blur-xs sm:items-center"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            className="w-full max-w-md rounded-[26px] border-2 border-[#DFCBB0] bg-[#FBF8F3] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/icon-192.png"
                  alt="아가페신학 아이콘"
                  className="h-11 w-11 rounded-xl border border-[#DFCBB0] shadow-sm"
                />
                <div>
                  <h3
                    id="install-guide-title"
                    className="text-base font-extrabold text-[#3B2616]"
                  >
                    아가페신학 앱 설치 안내
                  </h3>
                  <p className="text-xs font-medium text-[#7A5C43]">
                    완전 무료 · 5초면 홈 화면에 아이콘이 생겨요
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="닫기"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE2CE] text-[#5F3F26] transition hover:bg-[#E4D0B3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Case 1: Android KakaoTalk / In-App Browser */}
            {mode === "android-inapp" && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-dashed border-[#D4BD9C] bg-[#F5ECDF] p-3.5 text-xs leading-relaxed text-[#523722]">
                  지금 <strong>{inAppName}</strong> 안에서 열려 있어요. 아래 버튼을 눌러{" "}
                  <strong>Chrome</strong>으로 열면 버튼 한 번으로 바로 설치됩니다!
                </div>
                <button
                  type="button"
                  onClick={handleOpenInChromeAndroid}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4C311D] py-3 text-sm font-bold text-[#FBF6EE] shadow-md transition hover:bg-[#3A2414]"
                >
                  <ExternalLink className="h-4 w-4" />
                  Chrome으로 열어서 바로 설치하기
                </button>
                <div className="rounded-2xl border border-[#E5D5BC] bg-white/80 p-3.5 text-xs leading-relaxed text-[#5F4632]">
                  <p className="mb-1 font-bold text-[#3B2616]">
                    버튼이 안 열릴 때는 이렇게 하세요:
                  </p>
                  <p>
                    1. 화면 오른쪽 아래(또는 위) <strong>⋮ / ⋯</strong> 메뉴 누르기
                    <br />
                    2. <strong>‘다른 브라우저로 열기’</strong> 선택
                    <br />
                    3. 열리는 화면에서 <strong>[앱 설치]</strong> 누르기
                  </p>
                </div>
              </div>
            )}

            {/* Case 2: iOS KakaoTalk / In-App Browser */}
            {mode === "ios-inapp" && (
              <div className="space-y-2.5">
                <div className="rounded-2xl border border-dashed border-[#D4BD9C] bg-[#F5ECDF] p-3 text-xs leading-relaxed text-[#523722]">
                  지금 <strong>{inAppName}</strong> 안에서 열려 있어요. 먼저{" "}
                  <strong>Safari</strong>로 연 뒤 홈 화면에 추가해 주세요!
                </div>
                <StepRow
                  step={1}
                  icon={<Compass className="h-4 w-4 text-[#4C311D]" />}
                  title="Safari로 열기"
                  desc="화면 오른쪽 아래 ⋯ (또는 나침반 아이콘)을 눌러 ‘Safari로 열기’를 선택해 주세요."
                />
                <StepRow
                  step={2}
                  icon={<Share className="h-4 w-4 text-[#4C311D]" />}
                  title="하단 공유 버튼 (□↑) 누르기"
                  desc="Safari 화면 맨 아래 가운데의 네모+화살표 버튼을 눌러주세요."
                />
                <StepRow
                  step={3}
                  icon={<PlusSquare className="h-4 w-4 text-[#4C311D]" />}
                  title="‘홈 화면에 추가’ → ‘추가’ 누르기"
                  desc="메뉴를 살짝 올려 ‘홈 화면에 추가’를 누르면 아가페신학 앱 완성!"
                />
              </div>
            )}

            {/* Case 3: iOS Safari */}
            {mode === "ios-safari" && (
              <div className="space-y-2.5">
                <StepRow
                  step={1}
                  icon={<Share className="h-4 w-4 text-[#4C311D]" />}
                  title="화면 맨 아래 공유 버튼 (□↑) 누르기"
                  desc="사파리 하단 가운데에 있는 네모에서 화살표가 올라가는 아이콘을 눌러주세요."
                />
                <StepRow
                  step={2}
                  icon={<PlusSquare className="h-4 w-4 text-[#4C311D]" />}
                  title="‘홈 화면에 추가’ 선택하기"
                  desc="열린 메뉴를 아래로 살짝 내려서 ‘홈 화면에 추가’를 눌러주세요."
                />
                <StepRow
                  step={3}
                  icon={<CheckCircle2 className="h-4 w-4 text-[#5D7045]" />}
                  title="오른쪽 위 ‘추가’ 누르면 끝!"
                  desc="바탕화면에 선교사님 캐릭터 ‘아가페신학’ 아이콘이 생겨 진짜 앱처럼 열립니다."
                />
              </div>
            )}

            {/* Case 4: Android Manual Fallback (Samsung Internet / Chrome when prompt not yet ready) */}
            {mode === "android-manual" && (
              <div className="space-y-2.5">
                <StepRow
                  step={1}
                  icon={<MoreHorizontal className="h-4 w-4 text-[#4C311D]" />}
                  title="브라우저 메뉴 (⋮ 또는 ≡) 누르기"
                  desc="화면 오른쪽 위(크롬) 또는 오른쪽 아래(삼성인터넷)의 메뉴 버튼을 눌러주세요."
                />
                <StepRow
                  step={2}
                  icon={<Download className="h-4 w-4 text-[#4C311D]" />}
                  title="‘앱 설치’ 또는 ‘홈 화면에 추가’ 누르기"
                  desc="메뉴에서 ‘앱 설치’ 또는 ‘현재 페이지 추가 → 홈 화면’을 선택해 주세요."
                />
                <StepRow
                  step={3}
                  icon={<CheckCircle2 className="h-4 w-4 text-[#5D7045]" />}
                  title="‘설치’ 누르면 바로 완성!"
                  desc="바탕화면에 ‘아가페신학’ 앱 아이콘이 추가됩니다."
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="mt-4 w-full rounded-full border border-[#D4BD9C] bg-[#EFE2CE] py-2.5 text-sm font-bold text-[#4C311D] transition hover:bg-[#E6D4B8]"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function StepRow({
  step,
  icon,
  title,
  desc,
}: {
  step: number;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#E5D5BC] bg-white/85 p-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFE2CE] text-xs font-extrabold text-[#4C311D]">
        {step}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#3B2616]">
          {icon}
          <span>{title}</span>
        </div>
        <p className="mt-0.5 text-xs leading-relaxed text-[#6E533B]">{desc}</p>
      </div>
    </div>
  );
}
