/**
 * Test e2e du flow complet de réservation Nakama
 * -------------------------------------------------
 * 1. Sportif se connecte
 * 2. Va sur la fiche pro test
 * 3. Réserve une séance
 * 4. Voit la séance dans /rdv (en_attente)
 * 5. Se déconnecte, le pro se connecte
 * 6. Voit la demande dans /dashboard
 * 7. Accepte
 * 8. Sportif se reconnecte, la séance passe à "Confirmée"
 */
import { addDays, format } from 'date-fns';

import { test, expect } from './fixtures';

test.describe('Flow réservation', () => {
  test('sportif réserve → pro accepte → sportif voit confirmé', async ({
    page,
    accounts,
  }) => {
    // ───── 1. Connexion sportif ────────────────────────────────────
    await page.goto('/connexion');
    await page.getByPlaceholder('Email').fill(accounts.sportif.email);
    await page.getByPlaceholder('Mot de passe').fill(accounts.sportif.password);
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await expect(page).toHaveURL(/\/accueil/, { timeout: 15_000 });

    // ───── 2. Navigation vers la réservation ───────────────────────
    await page.goto(`/reservation/${accounts.pro.id}`);
    await expect(page.getByText('Que veux-tu réserver')).toBeVisible();

    // ───── 3. Sélection service + date + heure ─────────────────────
    await page.getByRole('button', { name: /Séance E2E/i }).click();

    // Attend que le sélecteur de date apparaisse après le clic service
    await expect(page.getByText('Choisis une date')).toBeVisible({ timeout: 10_000 });

    // Choisit le premier créneau du carrousel (J+1 = premier date dispo)
    const dateButtons = page
      .locator('div.snap-x button')
      .filter({ hasText: format(addDays(new Date(), 1), 'd') });
    await dateButtons.first().click();

    // Heure
    await page.getByRole('button', { name: '10:00', exact: true }).click();
    await page.getByRole('button', { name: 'Continuer', exact: true }).click();

    // ───── 4. Récap + paiement ──────────────────────────────────────
    await expect(page.getByText('Ta réservation')).toBeVisible();
    await page.getByRole('button', { name: /^Payer$/i }).click();

    await expect(
      page.getByRole('heading', { name: 'Paiement', exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: /Confirmer la réservation/i }).click();

    // Redirige vers /reservation/confirmation
    await expect(page).toHaveURL(/\/reservation\/confirmation/, { timeout: 15_000 });

    // ───── 5. /rdv affiche la séance en_attente ────────────────────
    await page.goto('/rdv');
    await expect(page.getByText('E2E Coach')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/en attente/i)).toBeVisible();

    // ───── 6. Sportif se déconnecte ────────────────────────────────
    await page.goto('/profil');
    await page.getByRole('button', { name: /Se déconnecter/i }).click();
    await expect(page).toHaveURL(/\/(connexion|$)/, { timeout: 10_000 });

    // ───── 7. Pro se connecte ──────────────────────────────────────
    await page.goto('/connexion');
    await page.getByPlaceholder('Email').fill(accounts.pro.email);
    await page.getByPlaceholder('Mot de passe').fill(accounts.pro.password);
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    // ───── 8. Voit la demande dans Nouvelles demandes ──────────────
    await expect(page.getByText(/Nouvelles demandes/i)).toBeVisible();
    await expect(page.getByText('E2E S.')).toBeVisible({ timeout: 10_000 });

    // ───── 9. Accepte la demande ───────────────────────────────────
    await page
      .getByRole('button', { name: /Accepter/i })
      .first()
      .click();

    // La demande disparaît de la liste
    await expect(page.getByText('E2E S.')).not.toBeVisible({ timeout: 10_000 });

    // ───── 10. Pro se déconnecte via /parametres puis sportif se reconnecte ───
    await page.goto('/parametres');
    // /parametres ouvre une modale "Se déconnecter ?"
    await page.getByRole('button', { name: 'Se déconnecter' }).click();
    // Bouton de confirmation dans la modale
    await page.getByRole('button', { name: 'Me déconnecter' }).click();
    await page.waitForURL(/^http:\/\/localhost:3000\/(connexion|$)/, {
      timeout: 10_000,
    });

    await page.goto('/connexion');
    await page.getByPlaceholder('Email').fill(accounts.sportif.email);
    await page.getByPlaceholder('Mot de passe').fill(accounts.sportif.password);
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await expect(page).toHaveURL(/\/accueil/, { timeout: 15_000 });

    await page.goto('/rdv');
    await expect(page.getByText('E2E Coach')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/confirmée/i)).toBeVisible();
  });
});
