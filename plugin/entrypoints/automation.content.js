import { defineContentScript } from 'wxt/utils/define-content-script';

export default defineContentScript({
  matches: ['http://localhost/*', 'http://127.0.0.1/*', 'https://pokecatch-online.netlify.app/*', 'https://pokecatch-online.app/*'],
  world: 'MAIN',
  runAt: 'document_start',
  async main() {
    await import('../save-reader.js');
    await import('../sdk/client.js');
    await import('../sdk/ui.js');
    await import('../scripts/victory-chance-example.js');
    await import('../scripts/xp-example.js');
    return import('../automation.js');
  },
});
