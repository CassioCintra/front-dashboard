import '@testing-library/jest-dom/vitest';
import { bff } from './support/bff';

beforeAll(() => bff.server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => bff.reset());
afterAll(() => bff.server.close());
