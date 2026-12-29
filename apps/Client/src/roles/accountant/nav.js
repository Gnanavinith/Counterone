import { ROLES, getNavForRole } from '@/shared/constants/rbac.js';

export const accountantNav = getNavForRole(ROLES.ACCOUNTANT);
export default accountantNav;
