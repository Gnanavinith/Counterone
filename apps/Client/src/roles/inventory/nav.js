import { ROLES, getNavForRole } from '@/shared/constants/rbac.js';

export const inventoryNav = getNavForRole(ROLES.INVENTORY_CLERK);
export default inventoryNav;
