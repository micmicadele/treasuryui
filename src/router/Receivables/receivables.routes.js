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
        NavCode: "003-01",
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
        show: false,
        NavCode: "003-01",
        title: "New Official Receipt",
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
        NavCode: "003-01",
        title: "Edit Official Receipt",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/OR/OREdit.vue"),
    },

    // branch request for edit
    {
      path: "branch-official-receipt/:id",
      name: "treasury-route-branch-official-receipt-notif",
      meta: {
        type: "notif",
        role: "treasury",
        show: false,
        title: "Official Receipt for Edit",
      },
      component: () =>
        import(
          "src/pages/Receivables/OfficialReceipt/BranchOR/ORForEditPage.vue"
        ),
    },

    {
      path: "branch-official-receipt-dashboard",
      name: "treasury-route-branch-official-receipt-dashboard",
      meta: {
        type: "notif",
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Receivable",
        show: true,
        linkLabel: "OR Edit Requests",
        icon: "account_balance_wallet",
        title: "Official Receipt for Edit",
        NavCode: "003-02",
      },
      component: () =>
        import(
          "src/pages/Receivables/OfficialReceipt/BranchOR/ORForEditPage.vue"
        ),
    },

    {
      path: "branch-official-receipt-edit/:brcode/:ornumber/:id/:uniqueID",
      name: "treasury-route-branch-official-receipt-edit",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        NavCode: "003-02",
        title: "Edit Official Receipt",
      },
      component: () =>
        import("src/pages/Receivables/OfficialReceipt/BranchOR/OREdit.vue"),
    },

    //account detail lsiting
    {
      path: "account-detail-listing",
      alias: "/account-detail-listing",
      name: "treasury-route-account-detail-listing-dashboard",
      meta: {
        role: "treasury",
        groupName: "Accounts Receivable",
        show: true,
        linkLabel: "Account Detail Listing",
        icon: "account_balance_wallet",
        title: "Account Detail Listing",
        NavCode: "003-03",
      },
      component: () =>
        import("src/pages/Receivables/AccountDetailListing/ADLPage.vue"),
    },

    //subsidiary ledger
    {
      path: "subsidiary-ledger",
      alias: "/subsidiary-ledger",
      name: "treasury-route-subsidiary-ledger-dashboard",
      meta: {
        role: "treasury",
        groupName: "Accounts Receivable",
        show: true,
        linkLabel: "Subsidiary Ledger",
        icon: "account_balance_wallet",
        title: "Subsidiary Ledger",
        NavCode: "003-04",
      },
      component: () =>
        import("src/pages/Receivables/SubsidiaryLedger/SLPage.vue"),
    },
  ],
};
