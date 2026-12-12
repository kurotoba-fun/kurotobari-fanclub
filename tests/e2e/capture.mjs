export const captureEnabled = process.env.E2E_CAPTURE !== '0';

export async function capture(page, info, filename) {
  if (captureEnabled) {
    await page.screenshot({ path: info.outputPath(filename) });
  }
}
