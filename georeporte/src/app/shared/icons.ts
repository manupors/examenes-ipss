import { addIcons } from 'ionicons';
import {
  add, addCircleOutline, albumsOutline, alertCircleOutline, barChartOutline, bulbOutline, cameraOutline,
  checkmarkCircleOutline, closeCircleOutline, cloudOfflineOutline, cloudUploadOutline, constructOutline,
  createOutline, documentTextOutline, ellipsisHorizontalCircleOutline, imageOutline, imagesOutline, listOutline,
  locateOutline, locationOutline, navigateOutline, partlySunnyOutline, searchOutline, settingsOutline, syncOutline,
  timeOutline, trailSignOutline, trashBinOutline, trashOutline, warningOutline, waterOutline,
} from 'ionicons/icons';

/** Registra solo los iconos usados: el paquete completo pesa varios MB. */
export function registerIcons(): void {
  addIcons({
    add, addCircleOutline, albumsOutline, alertCircleOutline, barChartOutline, bulbOutline, cameraOutline,
    checkmarkCircleOutline, closeCircleOutline, cloudOfflineOutline, cloudUploadOutline, constructOutline,
    createOutline, documentTextOutline, ellipsisHorizontalCircleOutline, imageOutline, imagesOutline, listOutline,
    locateOutline, locationOutline, navigateOutline, partlySunnyOutline, searchOutline, settingsOutline, syncOutline,
    timeOutline, trailSignOutline, trashBinOutline, trashOutline, warningOutline, waterOutline,
  });
}
