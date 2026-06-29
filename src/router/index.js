import { route } from "quasar/wrappers";
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from "vue-router";
import routes from "./routes";
import { useAuthStore } from "src/stores/auth-user/auth-store";

export default route(() => {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === "history"
    ? createWebHistory
    : createWebHashHistory;

  const Router = createRouter({
    history: createHistory(process.env.VUE_ROUTER_BASE),
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
  });

  // --- Helper Functions ---
  const getOrFetchUser = async (authStore, empId) => {
    try {
      await authStore.getUser(empId);
      return true;
    } catch (error) {
      console.error("Error fetching user:", error);
      return false;
    }
  };

  const ensureUserAccess = async (authStore, empId) => {
    const menuCode = await authStore.getUAC(empId);
    return menuCode || [];
  };

  // --- Route Guard ---
  Router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();
    const isAuthenticated = authStore.isAuthenticated;
    let currentUser = authStore.getSessionStorage();

    // Handle login or notif routes
    if (
      (to.meta?.type === "login" || to.meta?.type === "notif") &&
      !currentUser
    ) {
      const empId = to.params.id;
      console.log(empId);

      const userFetched = await getOrFetchUser(authStore, empId);

      console.log("Route meta type:", to.meta?.type);
      if (!userFetched) return next(false);

      const redirectRoute =
        to.meta?.type === "notif"
          ? "treasury-route-branch-official-receipt-dashboard"
          : "treasury-route-main-page";

      return next({ name: redirectRoute });
    }

    // Refresh current user data if authenticated
    if (isAuthenticated && !currentUser) {
      currentUser = authStore.getSessionStorage();
    }

    const empId = currentUser?.EmpId;

    // Requires authentication
    if (to.meta.requiresAuth && !isAuthenticated) {
      return next({ name: "route-index" });
    }

    // Fetch and check user access
    const menuCodes = await ensureUserAccess(authStore, empId);
    console.log("User Menu Codes:", menuCodes);

    // If user has menu access, verify allowed route
    if (menuCodes.length > 0) {
      const hasAccess =
        menuCodes.some((menu) => menu.code === to.meta.NavCode) ||
        ["/treasury", "/"].includes(to.fullPath);

      if (hasAccess) return next();
      return next({ name: from.name });
    }

    // Default fallback
    next();
  });

  return Router;
});
