import { defineConfig } from 'wxt';
import pkg from './package.json' with { type: 'json' };

const { release, repository } = pkg as {
  release: { channel: 'github' | 'store' | 'local' };
  repository?: { url: string };
};
const updateBase =
  release.channel === 'github' && repository
    ? `${repository.url.replace('https://github.com/', 'https://raw.githubusercontent.com/')}/HEAD`
    : undefined;

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  srcDir: '.',
  outDirTemplate: '{{browser}}{{modeSuffix}}',
  manifestVersion: 3,
  webExt: {
    disabled: process.env.NO_OPEN === '1',
  },
  manifest: ({ browser, mode }) => {
    const updates = updateBase !== undefined && mode === 'production';
    return {
      name: '__MSG_extensionName__',
      description: '__MSG_extensionDescription__',
      default_locale: 'en',
      action: {
        default_title: '__MSG_extensionName__',
        default_icon: {
          16: '/icons/16.png',
          32: '/icons/32.png',
          48: '/icons/48.png',
          128: '/icons/128.png',
        },
      },
      // `Uint8Array.prototype.toBase64` exists since Chrome 140.
      ...(browser === 'chrome' ? { minimum_chrome_version: '140' } : {}),
      ...(updates && browser === 'chrome' ? { update_url: `${updateBase}/updates.xml` } : {}),
      options_ui: {
        page: 'options.html',
        open_in_tab: true,
      },
      permissions: ['storage', 'clipboardRead'],
      host_permissions: ['http://*/*', 'https://*/*'],
      browser_specific_settings: {
        gecko: {
          id: 'fioverlay@brawl345.github.com',
          strict_min_version: '140.0',
          data_collection_permissions: {
            required: ['none'],
          },
          ...(updates && browser === 'firefox' ? { update_url: `${updateBase}/updates.json` } : {}),
        },
        // `data_collection_permissions` only exists on Android from 142 on,
        // while desktop has it since 140.
        gecko_android: {
          strict_min_version: '142.0',
        },
      },
    };
  },
});
