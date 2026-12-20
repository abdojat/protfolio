import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// CRA's Jest runtime does not resolve React Router 7's export map.
// package.json points it to the CommonJS builds; jsdom also lacks these globals.
globalThis.TextEncoder ??= TextEncoder;
globalThis.TextDecoder ??= TextDecoder;
