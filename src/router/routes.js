import { other_routes } from "./other-routes";
import { receivables } from "./Receivables/receivables.routes";
import { payables } from "./Payables/payables.routes";
import { libraries } from "./Libraries/libraries.routes";
import { dcmemo } from "./DCMemo/dcmemo.routes";
import { transaction } from "./Transactions/transactions.routes";
import { iaps_routes } from "./IAPSReports/iaps-reports.routes";
import { reports } from "./Reports/reports.routes";

const routes = [
  {
    path: "/",
    name: "treasury-route",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "treasury-route-main-page",
        meta: {
          // requiresAuth: true,
          role: "treasury",
          title: "Welcome",
          NavCode: "000-00",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      {
        path: "/dashboard",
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
        component: () => import("pages/Dashboard/AccountDashboard.vue"),
      },

      //Notification Dashboard
      {
        path: "/dashboard/:id",
        name: "treasury-route-notification-dashboard",
        meta: {
          requiresAuth: true,
          role: "treasury",
          title: "Notification Dashboard",
          NavCode: "000-00",
        },
        component: () => import("pages/Notification/NotificationDashboard.vue"),
      },

      {
        path: "/reverb-test",
        name: "treasury-route-reverb-test",
        meta: {
          role: "treasury",
          groupName: "Developer",
          show: true,
          linkLabel: "Reverb Test",
          icon: "wifi",
          title: "Reverb Connection Test",
          NavCode: "000-03",
        },
        component: () => import("pages/ReverbTestPage.vue"),
      },

      //bank
      ...(libraries.routes ?? []),
      // payables
      ...(payables.routes ?? []),
      // Receivables
      ...(receivables.routes ?? []),
      // DC Memo
      ...(dcmemo.routes ?? []),
      //transactions
      ...(transaction.routes ?? []),
      // IAPS Reports
      ...(iaps_routes.routes ?? []),
      //  Reports
      ...(reports.routes ?? []),
      // USER
      {
        path: "user/:id",
        name: "treasury-route-switch-user",
        meta: {
          type: "login",
          // requiresAuth: true,
          show: false,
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
