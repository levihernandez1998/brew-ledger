export type PhotoInputSource = 'camera' | 'photos';

export interface CapturedPhoto {
  dataUrl: string;
  format: string;
  source: 'android_camera' | 'web_camera';
}

export interface PhotoCapturePort {
  capture(source: PhotoInputSource): Promise<CapturedPhoto>;
}
