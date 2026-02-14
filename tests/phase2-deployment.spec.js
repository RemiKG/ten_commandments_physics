import { expect, test } from '@playwright/test'

test('phase 2 deployment flow supports drag, click fallback, lockout, and restart', async ({
  page,
}) => {
  await page.goto('/?timeoutSec=6')

  const runState = page.getByTestId('hud-run-state')
  const stage = page.getByTestId('simulation-stage')

  await expect(runState).toHaveText(/Running/i)

  const stageBox = await stage.boundingBox()
  if (!stageBox) {
    throw new Error('Unable to read simulation stage bounds.')
  }

  const firstDrop = { x: stageBox.width * 0.24, y: stageBox.height * 0.32 }
  const secondDrop = { x: stageBox.width * 0.69, y: stageBox.height * 0.34 }

  await page.getByTestId('command-singularity').dragTo(stage, { targetPosition: firstDrop })
  await expect(page.getByTestId('ammo-singularity')).toHaveText('x2')

  await page.getByTestId('command-repulsor').click()
  await stage.click({ position: secondDrop })
  await expect(page.getByTestId('ammo-repulsor')).toHaveText('x2')

  await expect(runState).toHaveText(/Failed/i, { timeout: 15000 })

  await page.getByTestId('command-singularity').click()
  await stage.click({ position: firstDrop })
  await expect(page.getByTestId('ammo-singularity')).toHaveText('x2')

  await page.getByTestId('restart-button').click()
  await expect(runState).toHaveText(/Running/i)
  await expect(page.getByTestId('ammo-singularity')).toHaveText('x3')
  await expect(page.getByTestId('ammo-repulsor')).toHaveText('x3')
})
