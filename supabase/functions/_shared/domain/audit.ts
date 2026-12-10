export type AuditAction =
  | 'created'
  | 'edited'
  | 'deleted'
  | 'activated'
  | 'deactivated'
  | (string & {});
