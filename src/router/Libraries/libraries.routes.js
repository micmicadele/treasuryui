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
        linkLabel: "Bank List",
        icon: "library_books",
        title: "Bank List",
        NavCode: "001-01",
      },
      component: () => import("pages/Libraries/BankList/ListPage.vue"),
    },
    {
      path: "banklist",
      name: "treasury-route-banklist-add",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-01",
        title: "Add Bank",
        role: "treasury",
      },
      component: () => import("pages/Libraries/BankList/ListAdd.vue"),
    },

    {
      path: "banklist/:id",
      name: "treasury-route-banklist-edit",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-01",
        title: "Edit Bank",
        role: "treasury",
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
        linkLabel: "Bank Accounts",

        icon: "library_books",
        title: "Bank Accounts",
        NavCode: "001-02",
      },
      component: () => import("pages/Libraries/Bank/AccountPage.vue"),
    },

    {
      path: "bank",
      name: "treasury-route-bank-add",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-02",
        title: "Add Bank Account",
        role: "treasury",
      },
      component: () => import("pages/Libraries/Bank/AccountAdd.vue"),
    },
    {
      path: "bank/:id",
      name: "treasury-route-bank-edit",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-02",
        title: "Edit Bank Account",
        role: "treasury",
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
        title: "Receipt Series",
        NavCode: "001-03",
      },
      component: () => import("src/pages/Libraries/Series/ORSeriesPage.vue"),
    },
    {
      path: "or-series-add",
      name: "treasury-route-or-series-add",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-03",
        title: "New Receipt Series",
        role: "treasury",
      },
      component: () => import("src/pages/Libraries/Series/ORSeriesAdd.vue"),
    },
    {
      path: "or-series-edit/:BrCode",
      name: "treasury-route-or-series-edit",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-03",
        title: "Edit Receipt Series",
        role: "treasury",
      },
      component: () => import("src/pages/Libraries/Series/ORSeriesEdit.vue"),
    },

    // taxpayer
    {
      path: "taxpayer",
      name: "treasury-route-taxpayer-dashboard",

      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Library",
        show: true,
        linkLabel: "Taxpayer Profiling",

        icon: "library_books",
        title: "Taxpayers",
        NavCode: "001-04",
      },
      component: () => import("pages/Libraries/Taxpayer/TaxPayerPage.vue"),
    },

    {
      path: "taxpayer-add",
      name: "treasury-route-taxpayer-add",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-04",
        title: "Add Taxpayer",
        role: "treasury",
      },
      component: () => import("pages/Libraries/Taxpayer/TaxPayerAdd.vue"),
    },
    {
      path: "taxpayer-edit/:id",
      name: "treasury-route-taxpayer-edit",
      meta: {
        // requiresAuth: true,
        show: false,
        NavCode: "001-04",
        title: "Edit Taxpayer",
        role: "treasury",
      },
      component: () => import("pages/Libraries/Taxpayer/TaxPayerEdit.vue"),
    },

    {
      path: "approvers",
      name: "treasury-route-approvers",

      meta: {
        role: "treasury",
        groupName: "Library",
        show: true,
        linkLabel: "Approver Profiling",
        icon: "library_books",
        title: "Approver Profiling",
        NavCode: "001-05",
      },

      component: () =>
        import("src/pages/Libraries/Approvers/ApproversPage.vue"),
    },
    {
      path: "approver-profiles",
      name: "treasury-route-approver-profiles",
      meta: {
        role: "treasury",
        groupName: "Library",
        show: true,
        linkLabel: "Module Approvers",
        icon: "library_books",
        title: "Module Approvers",
        NavCode: "001-06",
      },
      component: () =>
        import("src/pages/Libraries/Approvers/ApproverProfiles.vue"),
    },
  ],
};
