export const libraries = {
  routes: [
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
    //or
    {
      path: "or-series",
      name: "treasury-route-or-series-dashboard",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Library",
        show: true,
        linkLabel: "OR Series",
        icon: "library_books",
        title: "OR Series",
        NavCode: "002-01",
      },
      component: () =>
        import("pages/Receivables/OfficialReceipt/Series/ORSeriesPage.vue"),
    },
    {
      path: "or-series-add",
      name: "treasury-route-or-series-add",
      meta: {
        // requiresAuth: true,
        title: "New OR Series",
        role: "treasury",
        NavCode: "002-01",
      },
      component: () =>
        import("pages/Receivables/OfficialReceipt/Series/ORSeriesAdd.vue"),
    },
    {
      path: "or-series-edit/:BrCode",
      name: "treasury-route-or-series-edit",
      meta: {
        // requiresAuth: true,
        title: "Edit OR Series",
        role: "treasury",
        NavCode: "002-01",
      },
      component: () =>
        import("pages/Receivables/OfficialReceipt/Series/ORSeriesEdit.vue"),
    },
  ],
};
