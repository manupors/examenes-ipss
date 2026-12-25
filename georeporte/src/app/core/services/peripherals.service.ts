import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { GeoPoint } from '../models/report.model';

export type DeviceResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: 'denied' | 'cancelled' | 'unavailable'; message: string };

export interface Photo {
  full: string;
  thumb: string;
}

/** Fachada de los plugins nativos. Ningún método lanza excepciones hacia las páginas. */
@Injectable({ providedIn: 'root' })
export class PeripheralsService {
  async takePhoto(from: 'camera' | 'gallery'): Promise<DeviceResult<Photo>> {
    try {
      if (!(await this.ensureCamera(from === 'camera' ? 'camera' : 'photos'))) {
        return this.fail('denied', 'Sin permiso para usar la cámara. Actívelo en los ajustes del teléfono.');
      }
      const photo = await Camera.getPhoto({
        source: from === 'camera' ? CameraSource.Camera : CameraSource.Photos,
        resultType: CameraResultType.DataUrl,
        quality: 60,
        width: 1024,
        height: 1024,
        correctOrientation: true,
      });
      // En la web el plugin ignora width/quality: se redimensiona aquí para todas las plataformas.
      const full = await this.resize(photo.dataUrl!, 1024, 0.6);
      return { ok: true, value: { full, thumb: await this.resize(full, 240, 0.5) } };
    } catch (error) {
      return /cancel|no image picked/i.test(String((error as Error)?.message))
        ? this.fail('cancelled', 'No se agregó ninguna foto.')
        : this.fail('unavailable', 'La cámara no está disponible. Puede guardar el reporte sin foto.');
    }
  }

  async currentPosition(): Promise<DeviceResult<GeoPoint>> {
    try {
      if (!(await this.ensureLocation())) {
        return this.fail('denied', 'Sin permiso de ubicación. Actívelo en los ajustes del teléfono.');
      }
      const { coords } = await this.positionWithFallback();
      return {
        ok: true,
        value: { lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy) },
      };
    } catch (error) {
      const denied = (error as GeolocationPositionError)?.code === 1;
      return denied
        ? this.fail('denied', 'Sin permiso de ubicación. Actívelo en los ajustes del teléfono.')
        : this.fail('unavailable', 'No se pudo obtener la ubicación. Revise que el GPS esté encendido.');
    }
  }

  async confirmHaptic(): Promise<void> {
    await Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
  }

  /** Primero GPS preciso; si no responde en 10 s, ubicación aproximada por red. */
  private async positionWithFallback() {
    try {
      return await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10_000, maximumAge: 15_000 });
    } catch (error) {
      if ((error as GeolocationPositionError)?.code === 1) throw error;
      return Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 8_000, maximumAge: 60_000 });
    }
  }

  private async ensureCamera(kind: 'camera' | 'photos'): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true; // el navegador pide el permiso por su cuenta
    const usable = (state: string) => state === 'granted' || state === 'limited';
    if (usable((await Camera.checkPermissions())[kind])) return true;
    return usable((await Camera.requestPermissions({ permissions: [kind] }))[kind]);
  }

  private async ensureLocation(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    const current = await Geolocation.checkPermissions();
    if (current.location === 'granted' || current.coarseLocation === 'granted') return true;
    const asked = await Geolocation.requestPermissions();
    return asked.location === 'granted' || asked.coarseLocation === 'granted';
  }

  private async resize(dataUrl: string, maxSide: number, quality: number): Promise<string> {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  }

  private fail(reason: 'denied' | 'cancelled' | 'unavailable', message: string) {
    return { ok: false as const, reason, message };
  }
}
