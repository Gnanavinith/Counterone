import { create } from 'zustand';

export const useBranchStore = create((set) => ({
  selectedBranchId: localStorage.getItem('gs_branch_id') || '',
  setSelectedBranchId: (branchId) => {
    if (branchId) {
      localStorage.setItem('gs_branch_id', branchId);
    } else {
      localStorage.removeItem('gs_branch_id');
    }
    set({ selectedBranchId: branchId || '' });
  },
}));
