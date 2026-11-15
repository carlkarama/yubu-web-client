import { z } from './schemaValidation';
const eventNames = [
  'document_created',
  'save_committed',
  'save_failed',
  'backup_exported',
  'visual_export_completed',
] as const;
type EventName = (typeof eventNames)[number];
const schema = z.object({
  appVersion: z.string(),
  counts: z.record(z.string(), z.number().int().nonnegative()),
  recent: z
    .array(
      z.object({
        event: z.enum(eventNames),
        at: z.string().datetime(),
        durationMs: z.number().nonnegative().optional(),
      }),
    )
    .max(20),
});
const key = 'yubu-local-diagnostics-v1';
function read() {
  try {
    const parsed = schema.safeParse(JSON.parse(localStorage.getItem(key) ?? 'null'));
    if (parsed.success) return parsed.data;
  } catch {
    /* Optional diagnostics never block saving. */
  }
  return { appVersion: '0.1.0', counts: {}, recent: [] };
}
export function recordDiagnostic(event: EventName, durationMs?: number) {
  try {
    const data = read();
    data.appVersion = '0.1.0';
    data.counts[event] = (data.counts[event] ?? 0) + 1;
    data.recent = [
      ...data.recent,
      {
        event,
        at: new Date().toISOString(),
        ...(durationMs !== undefined && Number.isFinite(durationMs)
          ? { durationMs: Math.round(Math.max(0, durationMs)) }
          : {}),
      },
    ].slice(-20);
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* Storage failures do not affect the content transaction. */
  }
}
export function diagnosticsBlob(): Blob {
  return new Blob(
    [
      JSON.stringify(
        { ...read(), exportedAt: new Date().toISOString(), userAgent: navigator.userAgent },
        null,
        2,
      ),
    ],
    { type: 'application/json' },
  );
}
