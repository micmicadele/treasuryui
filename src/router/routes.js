import { other_routes } from "./other-routes";

import { receivables } from "./Receivables/receivables.routes";
import { payables } from "./Payables/payables.routes";
import { libraries } from "./Libraries/libraries.routes";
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
      //bank
      ...(libraries.routes ?? []),
      {
        path: "deposit",
        name: "treasury-route-deposit-dashboard",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          groupName: "Transaction",
          show: true,
          linkLabel: "Branch Deposits",
          icon: "post_add",
          title: "Branch Deposits List",
          NavCode: "002-01",
        },
        component: () =>
          import("pages/Transactions/BranchDeposit/DepositPage.vue"),
      },
      {
        path: "deposit",
        name: "treasury-route-deposit-add",
        meta: {
          // requiresAuth: true,
          title: "Add Deposit",
          role: "treasury",
          NavCode: "002-01",
        },
        component: () =>
          import("pages/Transactions/BranchDeposit/DepositAdd.vue"),
      },
      {
        path: "deposit/:id",
        name: "treasury-route-deposit-edit",
        meta: {
          // requiresAuth: true,
          title: "Edit Deposit",
          role: "treasury",
          NavCode: "002-01",
        },
        component: () =>
          import("pages/Transactions/BranchDeposit/DepositEdit.vue"),
      },

      // payables
      ...(payables.routes ?? []),
      // Receivables
      ...(receivables.routes ?? []),
      // USER
      {
        path: "user/:id",
        name: "treasury-route-switch-user",
        meta: {
          // requiresAuth: true,
          role: "treasury",
          NavCode: "000-00",
        },
        component: () => import("pages/Developer/SwitchUser.vue"),
      },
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
