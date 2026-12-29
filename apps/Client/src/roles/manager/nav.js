import { ROLES, getNavForRole } from '@/shared/constants/rbac.js';

export const managerNav = getNavForRole(ROLES.MANAGER);
export default managerNav;
