export const ROLES = {
    ADMIN: 'ADMIN',
    BASE_COMMANDER: 'BASE_COMMANDER',
    LOG_OFFICER: 'LOG_OFFICER',
  } as const;
  export type RoleCode = typeof ROLES[keyof typeof ROLES];
  