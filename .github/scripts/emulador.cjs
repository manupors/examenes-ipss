// Maneja el WebView de la app por DevTools; los permisos nativos se aceptan con adb.
const { _android: android } = require('playwright-core');
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const sh = (c) => execSync(c, { encoding: 'utf8', maxBuffer: 5e7 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (n, ms = 1200) => { await wait(ms); sh(`adb exec-out screencap -p > resultados/${n}.png`); };
function tap(regex) {
  sh('adb shell uiautomator dump /sdcard/ui.xml');
  const xml = sh('adb shell cat /sdcard/ui.xml');
  for (const n of xml.match(/<node [^>]*>/g) ?? []) {
    const b = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    if (regex.test(n) && b) { sh(`adb shell input tap ${(+b[1] + +b[3]) >> 1} ${(+b[2] + +b[4]) >> 1}`); return true; }
  }
  return false;
}
(async () => {
  const [device] = await android.devices();
  const page = await (await device.webView({ pkg: 'cl.ipss.georeporte' })).page();
  page.setDefaultTimeout(15000);
  const red = [];
  page.on('response', (r) => { if (/^https:\/\/(jsonp|nomin|api\.open)/.test(r.url())) red.push(`${r.request().method()} ${r.url()} ${r.status()}`); });
  const paso = async (n, f) => { try { await f(); console.log('OK', n); } catch (e) { console.log('FALLA', n, e.message.split('\n')[0]); } };
  const tab = (t) => page.locator('ion-tab-button', { hasText: t }).click();
  await paso('lista', async () => { await page.waitForSelector('app-reportes h2', { timeout: 30000 }); await shot('02_lista'); });
  await paso('permiso GPS', async () => { await tab('Nuevo'); await shot('03_permiso_gps', 4000); tap(/permission_allow_foreground_only_button/); await shot('04_ubicacion', 12000); });
  await paso('cámara', async () => {
    await page.locator('app-formulario ion-button', { hasText: 'Tomar foto' }).click(); await wait(3000);
    tap(/permission_allow_foreground_only_button/); await shot('05_camara', 6000);
    tap(/shutter|obturador/i) || sh('adb shell input keyevent 27'); await wait(5000);
    tap(/resource-id="[^"]*done|content-desc="(Done|Listo)"/i); await shot('06_foto', 5000);
  });
  await paso('crear', async () => {
    await page.locator('app-formulario ion-input input').fill('Bache frente al consultorio');
    await page.locator('app-formulario ion-select').first().click();
    await page.locator('ion-action-sheet button', { hasText: 'Bache' }).click(); await wait(600);
    await page.locator('app-formulario ion-textarea textarea').fill('Hoyo de medio metro en la pista derecha.');
    await shot('07_formulario'); await page.locator('app-formulario ion-footer ion-button').click(); await shot('08_creado', 1500);
  });
  await paso('detalle', async () => { await page.locator('app-reportes ion-item', { hasText: 'Bache frente' }).first().click(); await shot('09_detalle', 3500); await page.locator('app-detalle ion-segment-button', { hasText: 'En revisión' }).click(); await shot('09b_estado', 1000); await wait(2500); await page.locator('app-detalle ion-back-button').click(); await wait(1000); });
  await paso('sin conexión', async () => {
    sh('adb shell svc wifi disable; adb shell svc data disable'); await wait(4000); await tab('Nuevo'); await wait(1500);
    await page.locator('app-formulario ion-input input').fill('Semáforo sin luz roja');
    await page.locator('app-formulario ion-select').first().click();
    await page.locator('ion-action-sheet button', { hasText: 'Señal' }).click(); await wait(600);
    await page.locator('app-formulario ion-textarea textarea').fill('El cruce queda sin control en la tarde.');
    await page.locator('app-formulario ion-footer ion-button').click(); await page.waitForURL('**/reportes'); await shot('10_sin_conexion', 3500);
  });
  await paso('reconexión', async () => { sh('adb shell svc wifi enable; adb shell svc data enable'); await shot('11_reconexion', 20000); });
  await paso('menú', async () => { await page.locator('app-reportes ion-menu-button').click(); await shot('12_menu'); await page.locator('ion-menu ion-item', { hasText: 'Estado y ajustes' }).click(); await shot('13_solicitudes', 1500); await page.locator('app-ajustes ion-back-button').click(); await wait(1000); });
  await paso('eliminar', async () => { await page.locator('app-reportes ion-item', { hasText: 'Semáforo' }).first().click(); await wait(1500); await page.locator('app-detalle ion-button', { hasText: 'Eliminar' }).click(); await shot('14_eliminar', 1000); await page.locator('ion-alert button', { hasText: 'Eliminar' }).click(); await shot('15_eliminado', 1500); await wait(3000); });
  await paso('resumen', async () => { await tab('Resumen'); await shot('16_resumen', 3000); });
  fs.writeFileSync('resultados/red.log', red.join('\n'));
  await device.close();
  process.exit(0);
})();
