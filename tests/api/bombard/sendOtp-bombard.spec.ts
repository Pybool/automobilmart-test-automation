// import { test, expect } from '../../../src/fixtures/fixtures';

// //Note that this is nonn fumnctional testin (scrapped)

// test.describe('Ensure rate limiting works', () => {
//   test('@smoke @api ensure that rate limiting works properly for request OTP endpoint', async ({
//     authApi,
//     bombardEndpoint,
//   }) => {
//     const results = await bombardEndpoint({
//       times: 100,
//       requestFn: () => authApi.sendLoginOtp(true),
//       // we don't set expectBodyStatus , we check status codes manually cause we expect failures with 429
//     });

//     let successCount = 0;
//     let rateLimitCount = 0;

//     results.forEach((r: any) => {
//       if (r.response?.status() === 200) {
//         successCount++;
//       } else if (r.response?.status() === 429) {
//         rateLimitCount++;
//       }
//     });

//     console.log(`Succeeded (200): ${successCount}, Rate-limited (429): ${rateLimitCount}`);

//     // Assert that **most requests were rate-limited**
//     expect(rateLimitCount).toBeGreaterThan(successCount);
//   });
// });