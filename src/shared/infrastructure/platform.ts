import { Capacitor } from '@capacitor/core';

export function getPlatformLabel(): string {
  const platform = Capacitor.getPlatform();
  if (platform === 'android') return 'Android APK (Capacitor)';
  if (platform === 'ios') return 'iOS (Capacitor)';
  return 'Web Browser';
}

export function getCurrentPlatform(): 'android' | 'ios' | 'web' {
  const platform = Capacitor.getPlatform();
  if (platform === 'android' || platform === 'ios') {
    return platform;
  }
  return 'web';
}

export function isNativeMobilePlatform(): boolean {
  return Capacitor.isNativePlatform();
}
