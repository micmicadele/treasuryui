import { route } from "quasar/wrappers";
import { onMounted, ref } from "vue";
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from "vue-router";
import routes from "./routes";
import { useAuthStore } from "src/stores/auth-user/auth-store";

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default route(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === "history"
    ? createWebHistory
    : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  Router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();
    const menu_code = ref([]);
    const user = ref();
    const EmpId = ref(null);

    if (authStore.isAuthenticated) {
      user.value = authStore.getSessionStorage();
    }

    if ((to.meta?.type == "login" || to.meta?.type == "notif") && !user.value) {
      EmpId.value = to.params.id;

      try {
        await authStore.getUser(EmpId.value);

        if (to.meta?.type == "notif") {
          next({
            name: "reasury-route-branch-official-receipt-dashboard",
            params: { id: EmpId.value },
          });
        } else {
          next({ name: "treasury-route-dashboard-page" });
        }
      } catch (error) {
        console.log(error);
      }
    } else {
      const current_user = authStore.getSessionStorage();
      EmpId.value = current_user.EmpId;
    }

    // Checker if user is logged in or not
    if (to.meta.requiresAuth) {
      next({ name: "route-index" });
    } else {
      // If logged in is true
      if (menu_code.value.length == 0) {
        const getUserMenu = async () => await authStore.getUAC(EmpId.value);

        menu_code.value = await getUserMenu();
        // console.log(menu_code.value);
      }

      if (menu_code.value.length > 0) {
        // console.log(menu_code.value);
        // Check if the user's menu code allows access to the route
        const result = menu_code.value.filter(
          (menu) => menu.code === to.meta.NavCode
        );
        if (result.length > 0) {
          next();
        } else if (to.fullPath === "/treasury") {
          next();
        } else if (to.fullPath === "/") {
        } else {
          //back to the current page if you access the route that not is assigned to current account
          next({ name: from.name });
        }
      } else {
      }

      // if (to.fullPath === "/treasury") {
      //   next();
      // }
    }
  });

  return Router;
});
