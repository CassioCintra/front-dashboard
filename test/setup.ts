import '@testing-library/jest-dom/vitest';
import { bff } from './support/bff';

beforeAll(() => bff.server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  bff.reset();
  sessionStorage.clear();
});
afterAll(() => bff.server.close());

Object.assign(HTMLDialogElement.prototype, {
  showModal(this: HTMLDialogElement) {
    this.open = true;
  },
});
