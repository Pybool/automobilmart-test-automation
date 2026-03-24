import { Verifier } from '@pact-foundation/pact';
import path from 'path';

describe('server-api Provider Verification', () => {
  it('satisfies all frontend consumer contracts', async () => {
    await new Verifier({
      providerBaseUrl: process.env.API_BASE_URL || 'http://localhost:8000',
      pactUrls: [
        path.resolve(__dirname, '../../../server-api/pacts/frontend--user-api.json')
      ],
      provider: 'user-api',
    }).verifyProvider();
  });
});