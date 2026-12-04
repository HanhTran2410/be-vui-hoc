// Test giao diện trên Chromium, kích thước máy tính bảng (SPEC mục 9). App chạy dưới thư mục con /be-vui-hoc/ như GitHub Pages.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/ui',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4176/be-vui-hoc/',
    viewport: { width: 1133, height: 744 },
    hasTouch: true,
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: { args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node scripts/serve.mjs 4176',
    url: 'http://localhost:4176/be-vui-hoc/',
    reuseExistingServer: true,
  },
});
