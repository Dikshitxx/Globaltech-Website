"use client";
import { createContext, useContext } from "react";
import { can } from "@/lib/admin/permissions";

const Access = createContext({ superAdmin: false, active: false, role: null, permissions: [] });
export const AccessProvider = ({ value, children }) => <Access.Provider value={value}>{children}</Access.Provider>;
export const useAccess = () => useContext(Access);
/** UI convenience only: every action is re-authorized by the API. */
export const useCan = () => {
  const access = useAccess();
  return (key) => can(access, key);
};
/** Renders children only with the permission. */
export function Can({ need, children, fallback = null }) {
  return useCan()(need) ? children : fallback;
}
