import { ROLES, getNavForRole } from '@/shared/constants/rbac.js';

export const adminNav = getNavForRole(ROLES.ADMIN);
export default adminNav;
