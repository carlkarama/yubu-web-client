import { z } from 'zod';

// Configure before constructing schemas: strict CSPs must not trigger Zod's eval probe.
z.config({ jitless: true });
export { z };
