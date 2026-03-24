import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import path from 'path';
import axios from 'axios';

const { like, string, boolean } = MatchersV3;

const provider = new PactV3({
  consumer: 'AngularFrontend',
  provider: 'NodeExpressAPI',
  dir: path.resolve(process.cwd(), 'pacts'),
  logLevel: 'warn',
});

describe('Auth Contract - Consumer (Angular Frontend)', () => {
  describe('POST /api/v1/auth/email/request-otp', () => {
    it('should return success when valid email is provided', () => {
      return provider
        .addInteraction({
          states: [{ description: 'User with email exists or will be created' }],
          uponReceiving: 'A request to send OTP to a valid email',
          withRequest: {
            method: 'POST',
            path: '/api/v1/auth/email/request-otp',
            headers: { 'Content-Type': 'application/json' },
            body: { email: 'test@example.com' },
          },
          willRespondWith: {
            status: 200,
            headers: { 'Content-Type': like('application/json') },
            body: {
              status: boolean(true),
              data: {
                success: boolean(true),
              },
            },
          },
        })
        .executeTest(async (mockServer) => {
          const response = await axios.post(
            `${mockServer.url}/api/v1/auth/email/request-otp`,
            { email: 'test@example.com' },
            { headers: { 'Content-Type': 'application/json' } }
          );
          expect(response.status).toBe(200);
          expect(response.data.status).toBe(true);
          expect(response.data.data.success).toBe(true);
        });
    });

    it('should return 400 when invalid email is provided', () => {
      return provider
        .addInteraction({
          states: [{ description: 'Server is running' }],
          uponReceiving: 'A request to send OTP to an invalid email',
          withRequest: {
            method: 'POST',
            path: '/api/v1/auth/email/request-otp',
            headers: { 'Content-Type': 'application/json' },
            body: { email: 'not-an-email' },
          },
          willRespondWith: {
            status: 400,
            headers: { 'Content-Type': like('application/json') },
            body: {
              status: boolean(false),
              data: {
                success: boolean(false),
                message: string("Invalid email address 'not-an-email' supplied"),
              },
            },
          },
        })
        .executeTest(async (mockServer) => {
          try {
            await axios.post(
              `${mockServer.url}/api/v1/auth/email/request-otp`,
              { email: 'not-an-email' },
              { headers: { 'Content-Type': 'application/json' } }
            );
          } catch (e: unknown) {
            const err = e as { response?: { status: number; data: Record<string, unknown> } };
            expect(err.response?.status).toBe(400);
            expect(err.response?.data.status).toBe(false);
          }
        });
    });
  });

  describe('POST /api/v1/auth/email/verify-otp', () => {
    it('should return access and refresh tokens on valid OTP', () => {
      return provider
        .addInteraction({
          states: [{ description: 'A valid OTP exists for user test@example.com' }],
          uponReceiving: 'A request to verify OTP with valid credentials',
          withRequest: {
            method: 'POST',
            path: '/api/v1/auth/email/verify-otp',
            headers: { 'Content-Type': 'application/json' },
            body: { email: 'test@example.com', otp: '000000' },
          },
          willRespondWith: {
            status: 200,
            headers: { 'Content-Type': like('application/json') },
            body: {
              status: boolean(true),
              data: {
                accessToken: string('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock.token'),
                refreshToken: string('refresh.mock.token'),
              },
            },
          },
        })
        .executeTest(async (mockServer) => {
          const response = await axios.post(
            `${mockServer.url}/api/v1/auth/email/verify-otp`,
            { email: 'test@example.com', otp: '000000' },
            { headers: { 'Content-Type': 'application/json' } }
          );
          expect(response.status).toBe(200);
          expect(response.data.data.accessToken).toBeDefined();
          expect(response.data.data.refreshToken).toBeDefined();
        });
    });
  });

  describe('GET /api/v1/auth/get-user-profile', () => {
    it('should return user profile with valid auth token', () => {
      return provider
        .addInteraction({
          states: [{ description: 'An authenticated user exists' }],
          uponReceiving: 'A request to get user profile with valid token',
          withRequest: {
            method: 'GET',
            path: '/api/v1/auth/get-user-profile',
            headers: {
              Authorization: like('Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock'),
            },
          },
          willRespondWith: {
            status: 200,
            headers: { 'Content-Type': like('application/json') },
            body: {
              status: boolean(true),
              data: {
                email: string('test@example.com'),
                role: string('user'),
              },
            },
          },
        })
        .executeTest(async (mockServer) => {
          const response = await axios.get(
            `${mockServer.url}/api/v1/auth/get-user-profile`,
            {
              headers: {
                Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock',
              },
            }
          );
          expect(response.status).toBe(200);
          expect(response.data.data.email).toBeDefined();
        });
    });

    it('should return 401 without token', () => {
      return provider
        .addInteraction({
          states: [{ description: 'No auth token provided' }],
          uponReceiving: 'A request to get user profile without token',
          withRequest: {
            method: 'GET',
            path: '/api/v1/auth/get-user-profile',
          },
          willRespondWith: {
            status: 401,
            headers: { 'Content-Type': like('application/json') },
            body: {
              message: string('Unauthorized'),
            },
          },
        })
        .executeTest(async (mockServer) => {
          try {
            await axios.get(`${mockServer.url}/api/v1/auth/get-user-profile`);
          } catch (e: unknown) {
            const err = e as { response?: { status: number } };
            expect(err.response?.status).toBe(401);
          }
        });
    });
  });
});
