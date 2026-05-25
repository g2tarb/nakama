/**
 * Reproduit le bug : connecte-toi en tant que Karim et visite /messages
 * Capture toutes les erreurs JS de la console et les erreurs SSR.
 */
import { chromium } from '@playwright/test';
import { config } from 'dotenv';
config({ path: '.env.local' });

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const EMAIL = 'sportif-karim-hassan@nakama-demo.local';
const PASSWORD = 'demo-password-2026';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ locale: 'fr-FR' });
  const page = await ctx.newPage();

  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`PAGE_ERROR: ${e.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`CONSOLE_ERROR: ${msg.text()}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 500) errors.push(`HTTP_${res.status()}: ${res.url()}`);
  });

  console.log('1) Login Karim…');
  await page.goto(`${BASE_URL}/connexion`);
  await page.getByPlaceholder('Email').fill(EMAIL);
  await page.getByPlaceholder('Mot de passe').fill(PASSWORD);
  await page.getByRole('button', { name: /Se connecter/i }).click();
  await page.waitForURL(/\/accueil/, { timeout: 15000 }).catch(() => null);
  console.log('   URL après login:', page.url());

  console.log('\n2) Visite /messages…');
  await page.goto(`${BASE_URL}/messages`).catch((e) => {
    errors.push(`NAV_ERROR: ${(e as Error).message}`);
  });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => null);
  console.log('   URL après nav :', page.url());

  // Capture le titre + extrait du body
  const title = await page.title();
  const bodyText = (await page.evaluate(() => document.body.innerText)).slice(0, 500);
  console.log('   Title    :', title);
  console.log('   Body[500]:', bodyText);

  console.log('\n3) Erreurs détectées :');
  if (errors.length === 0) {
    console.log('   ✅ Aucune erreur');
  } else {
    errors.forEach((e) => console.log(`   ❌ ${e}`));
  }

  // Screenshot pour debug visuel
  await page.screenshot({ path: '/tmp/messages-debug.png', fullPage: true });
  console.log('\n📸 Screenshot /tmp/messages-debug.png');

  await browser.close();
}

main().catch((e) => {
  console.error('Script error:', e);
  process.exit(1);
});
