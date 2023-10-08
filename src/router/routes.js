const routes = [
  {
    path: "/treasury",
    name: "treasury-route",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      {
        path: "dashboard",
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
        component: () => import("pages/IndexPage.vue"),
      },

      {
        path: "bank",
        name: "treasury-route-bank-dashboard",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          groupName: "Library",
          show: true,
          linkLabel: "Bank Profiling",
          icon: "library_books",
          title: "Bank List",
          NavCode: "001-01",
        },
        component: () => import("pages/IndexPage.vue"),
      },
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
        component: () => import("pages/IndexPage.vue"),
      },

      {
        path: "user/:id",
        name: "treasury-route-switch-user",
        meta: {
          // requiresAuth: true,
          role: "treasury",
          NavCode: "000-01",
        },
        component: () => import("pages/Developer/SwitchUser.vue"),
      },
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
