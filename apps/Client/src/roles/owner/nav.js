import { ROLES, getNavForRole } from '@/shared/constants/rbac.js';

export const ownerNav = getNavForRole(ROLES.OWNER);
export default ownerNav;
