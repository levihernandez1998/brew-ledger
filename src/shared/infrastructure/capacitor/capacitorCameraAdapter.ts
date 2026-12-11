import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import type {
  CapturedPhoto,
  PhotoCapturePort,
  PhotoInputSource,
} from "../../domain/camera/camera";
import { getCurrentPlatform, isNativeMobilePlatform } from "../platform";

export class CapacitorCameraAdapter implements PhotoCapturePort {
  async capture(source: PhotoInputSource): Promise<CapturedPhoto> {
    if (isNativeMobilePlatform()) {
      const permissions = await Camera.checkPermissions();
      if (
        permissions.camera !== "granted" ||
        permissions.photos !== "granted"
      ) {
        const requested = await Camera.requestPermissions({
          permissions: ["camera", "photos"],
        });
        if (source === "camera" && requested.camera === "denied") {
          throw new Error(
            "Camera permission was denied. Please allow Camera access in Android App Settings.",
          );
        }
      }
    }

    const photo = await Camera.getPhoto({
      quality: 80,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: source === "camera" ? CameraSource.Camera : CameraSource.Photos,
      width: 1280,
      correctOrientation: true,
    });

    if (!photo.dataUrl) {
      throw new Error("No image data returned from camera.");
    }

    return {
      dataUrl: photo.dataUrl,
      format: photo.format,
      source:
        getCurrentPlatform() === "android" ? "android_camera" : "web_camera",
    };
  }
}
