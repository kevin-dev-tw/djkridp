// 全域掛載：vanilla WebGL 模組與 GSAP 掛在 window 上的實例
interface StrandsOrb {
  setEnergy?(a: number, b: number): void;
  pulse?(): void;
  wake?(): void;
}

interface SmootherLike {
  scrollTo(target: Element | string, smooth: boolean, position?: string): void;
  paused?(value: boolean): void;
  kill?(): void;
}

interface Window {
  smoother?: SmootherLike | null;
  twitchIsLive?: boolean;
  strandsLiveInstance?: StrandsOrb | null;
  strandsHeaderInstance?: StrandsOrb | null;
  strandsInstance?: StrandsOrb | null;
  ensureHeaderOrb?: () => void;
  pauseHeaderOrb?: () => void;
}

// GSAP plugin 在執行期由 lib/gsap-scenes.ts 註冊為全域
declare const ScrollTrigger: {
  refresh(): void;
} | undefined;
