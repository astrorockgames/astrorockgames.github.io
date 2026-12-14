export const PLATFORM_IDS = ['ios', 'android', 'amazon', 'meta-quest', 'pc'] as const;
export type PlatformId = (typeof PLATFORM_IDS)[number];

export const PLATFORMS: Record<PlatformId, { label: string; group: 'mobile' | 'vr-mr' | 'pc' }> = {
  ios: { label: 'iOS', group: 'mobile' },
  android: { label: 'Android', group: 'mobile' },
  amazon: { label: 'Amazon', group: 'mobile' },
  'meta-quest': { label: 'Meta Quest', group: 'vr-mr' },
  pc: { label: 'PC', group: 'pc' },
};

export const GROUPS = { mobile: 'Mobile', 'vr-mr': 'VR / MR', pc: 'PC' } as const;

export const STORES = {
  appStore: { platform: 'ios', small: 'Download on the', name: 'App Store' },
  googlePlay: { platform: 'android', small: 'Get it on', name: 'Google Play' },
  amazon: { platform: 'amazon', small: 'Available at', name: 'Amazon Appstore' },
  metaStore: { platform: 'meta-quest', small: 'Get it on', name: 'Meta Horizon Store' },
  steam: { platform: 'pc', small: 'Get it on', name: 'Steam' },
} as const satisfies Record<string, { platform: PlatformId; small: string; name: string }>;
export type StoreId = keyof typeof STORES;
