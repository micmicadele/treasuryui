export const receivables = {
  routes: [
    {
      path: "official-receipt",
      name: "treasury-route-official-receipt-dashboard",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Receivable",
        show: true,
        linkLabel: "Official Receipt",
        icon: "account_balance_wallet",
        title: "Official Receipt",
        NavCode: "002-01",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/OR/ORPage.vue"),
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
        import("src/pages/Receivables/OfficialReceipt/OR/ORAdd.vue"),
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
        import("src/pages/Receivables/OfficialReceipt/OR/OREdit.vue"),
    },
    // series
    {
      path: "official-receipt-series",
      name: "treasury-route-official-receipt-series-dashboard",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Receivable",
        show: true,
        linkLabel: "Official Receipt",
        icon: "account_balance_wallet",
        title: "Official Receipt",
        NavCode: "002-02",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/Series/ORSeriesPage.vue"),
    },
    {
      path: "official-receipt-series-add",
      name: "treasury-route-official-receipt-series-add",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        title: "New Official Receipt",
        NavCode: "002-02",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/Series/ORSeriesAdd.vue"),
    },
    {
      path: "official-receipt-series-edit/:BrCode",
      name: "treasury-route-official-receipt-series-edit",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "Edit Official Receipt Series",
        NavCode: "002-02",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/Series/ORSeriesEdit.vue"),
    },
  ],
};
