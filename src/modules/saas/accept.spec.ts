import { startTestApi, newCustomer, pdfBytes, pdfForm, DEFAULT_CONFIG, type TestApi } from '@/test/harness';

jest.setTimeout(120_000);

describe('accepting print jobs: automatically or by hand', () => {
  let api: TestApi;
  let ops = '';

  beforeAll(async () => {
    api = await startTestApi();
    ops = await api.login('ops@printloop.ng', 'Password1!');
  });

  afterAll(async () => {
    await api.close();
  });

  const upload = async (token: string) => {
    const res = await api.call('POST', '/customer/print-jobs', { token, form: pdfForm(await pdfBytes(2), 'a.pdf', { printConfiguration: DEFAULT_CONFIG }) });
    return res.body.data.job;
  };

  it('accepts new jobs straight away by default, so the student can pay at once', async () => {
    const me = (await api.call('GET', '/saas/me', { token: ops })).body.data;
    expect(me.autoAcceptJobs).toBe(true);
    const { token } = await newCustomer(api);
    expect((await upload(token)).status).toBe('awaiting_payment');
  });

  it('waits for the shop when the owner turns automatic accepting off', async () => {
    const set = await api.call('PATCH', '/saas/me/accept-mode', { token: ops, body: { autoAccept: false } });
    expect(set.status).toBe(200);
    expect(set.body.data.autoAcceptJobs).toBe(false);
    const { token } = await newCustomer(api);
    const job = await upload(token);
    expect(job.status).toBe('awaiting_accept');
    expect((await api.call('POST', `/saas/jobs/${job.id}/accept`, { token: ops })).status).toBe(200);
  });

  it('goes back to automatic, and refuses a value that is not true or false', async () => {
    expect((await api.call('PATCH', '/saas/me/accept-mode', { token: ops, body: { autoAccept: 'yes' } })).status).toBe(400);
    await api.call('PATCH', '/saas/me/accept-mode', { token: ops, body: { autoAccept: true } });
    const { token } = await newCustomer(api);
    expect((await upload(token)).status).toBe('awaiting_payment');
  });

  it('is not open to students', async () => {
    const { token } = await newCustomer(api);
    expect((await api.call('PATCH', '/saas/me/accept-mode', { token, body: { autoAccept: false } })).status).toBeGreaterThanOrEqual(401);
  });
});
