import { other_routes } from "./other-routes";
import { receivables } from "./Receivables/receivables.routes";
import { payables } from "./Payables/payables.routes";
import { libraries } from "./Libraries/libraries.routes";
import { transaction } from "./Transactions/transactions.routes";

const routes = [
  {
    path: "/",
    name: "treasury-route",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "treasury-route-dashboard-page",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          groupName: "Dashboard",
          show: true,
          linkLabel: "Dashboard",
          icon: "dashboard",
          title: "Dashboard",
          NavCode: "000-01",
        },
        component: () => import("pages/Dashboard/DashboardPage.vue"),
      },

      // payables
      ...(payables.routes ?? []),
      // Receivables
      ...(receivables.routes ?? []),

      //transactions
      ...(transaction.routes ?? []),
      // USER
      {
        path: "user/:id",
        name: "treasury-route-switch-user",
        meta: {
          // requiresAuth: true,
          show: false,
          role: "treasury",
          NavCode: "000-00",
        },
        component: () => import("pages/Developer/SwitchUser.vue"),
      },
      //bank
      ...(libraries.routes ?? []),

      ...(other_routes ?? []),
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  },
];

export default routes;
