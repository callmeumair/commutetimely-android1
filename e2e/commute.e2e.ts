import {by, device, element, expect, waitFor} from 'detox';

describe('CommuteTimely onboarding', () => {
  beforeAll(async () => {
    await device.launchApp({permissions: {location: 'inuse'}});
  });

  it('shows home screen headline', async () => {
    await waitFor(element(by.text('Commute Timely')))
      .toBeVisible()
      .withTimeout(8000);
    await expect(element(by.text('Commute Timely'))).toBeVisible();
  });
});
