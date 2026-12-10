import type { CapturedPhoto, PhotoCapturePort, PhotoInputSource } from '../domain/camera';

export async function captureReceiptPhoto(
  source: PhotoInputSource,
  cameraPort: PhotoCapturePort,
): Promise<CapturedPhoto> {
  return cameraPort.capture(source);
}
