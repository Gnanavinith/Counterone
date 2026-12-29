import { ROLES, getNavForRole } from '@/shared/constants/rbac.js';

export const cashierNav = getNavForRole(ROLES.CASHIER);
export default cashierNav;
