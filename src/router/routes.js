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

      {
        path: "banklist",
        name: "treasury-route-banklist-dashboard",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          groupName: "Library",
          show: true,
          linkLabel: "Bank Names",
          icon: "library_books",
          title: "Bank Names",
          NavCode: "001-01",
        },
        component: () => import("pages/Libraries/BankList/ListPage.vue"),
      },
      {
        path: "banklist",
        name: "treasury-route-banklist-add",
        meta: {
          // requiresAuth: true,
          title: "Add Bank",
          role: "treasury",
          NavCode: "001-01",
        },
        component: () => import("pages/Libraries/BankList/ListAdd.vue"),
      },

      {
        path: "banklist/:id",
        name: "treasury-route-banklist-edit",
        meta: {
          // requiresAuth: true,
          title: "Edit Bank",
          role: "treasury",
          NavCode: "001-01",
        },
        component: () => import("pages/Libraries/BankList/ListEdit.vue"),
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
        component: () => import("pages/Libraries/Bank/AccountPage.vue"),
      },

      {
        path: "bank",
        name: "treasury-route-bank-add",
        meta: {
          // requiresAuth: true,
          title: "Add Bank Account",
          role: "treasury",
          NavCode: "001-01",
        },
        component: () => import("pages/Libraries/Bank/AccountAdd.vue"),
      },
      {
        path: "bank/:id",
        name: "treasury-route-bank-edit",
        meta: {
          // requiresAuth: true,
          title: "Edit Bank Account",
          role: "treasury",
          NavCode: "001-01",
        },
        component: () => import("pages/Libraries/Bank/AccountEdit.vue"),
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

      {
        path: "official-receipt",
        name: "treasury-route-official-receipt-dashboard",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          groupName: "Transaction",
          show: true,
          linkLabel: "Official Receipt",
          icon: "post_add",
          title: "Official Receipt",
          NavCode: "002-01",
        },
        component: () =>
          import("pages/Transactions/OfficialReceipt/OR/ORPage.vue"),
      },
      {
        path: "official-receipt-add",
        name: "treasury-route-official-receipt-add",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          title: "New Official Receipt",
          NavCode: "002-01",
        },
        component: () =>
          import("pages/Transactions/OfficialReceipt/OR/ORAdd.vue"),
      },
      {
        path: "official-receipt-edit/:UniqueId",
        name: "treasury-route-official-receipt-edit",

        meta: {
          // requiresAuth: true,
          role: "treasury",
          show: false,
          title: "Edit Official Receipt",
          NavCode: "002-01",
        },
        component: () =>
          import("pages/Transactions/OfficialReceipt/OR/OREdit.vue"),
      },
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
