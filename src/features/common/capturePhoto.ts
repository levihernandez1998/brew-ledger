import type {
  CapturedPhoto,
  PhotoCapturePort,
  PhotoInputSource,
} from "../../shared/domain/camera/camera";

export async function captureReceiptPhoto(
  source: PhotoInputSource,
  cameraPort: PhotoCapturePort,
): Promise<CapturedPhoto> {
  return cameraPort.capture(source);
}
