export const payables = {
  routes: [
    {
      path: "petty-cash-voucher",
      name: "treasury-route-petty-cash-voucher-dashboard",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Petty Cash Voucher",
        icon: "add_card",
        title: "Petty Cash Voucher",
        NavCode: "002-01",
      },
      component: () =>
        import("pages/Transactions/PettyCashVoucher/PCVPage.vue"),
    },
    {
      path: "Revolving Fund Voucher",
      name: "treasury-route-rfv",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Revolving Fund Voucher",
        icon: "print",
        title: "Revolving Fund Voucher",
        NavCode: "002-01",
      },
      component: () => import("src/pages/Payable/RFV/RevolvingFundVoucher.vue"),
    },
    {
      path: "Revolving Fund Voucher",
      name: "treasury-route-revolving-fund-voucher-add",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "New Revolving Fund Voucher",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/RFV/RFVAdd.vue"),
    },

    {
      path: "petty-cash-voucher-add",
      name: "treasury-route-petty-cash-voucher-add",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        title: "New Petty Cash Voucher",
        NavCode: "002-01",
      },
      component: () => import("pages/Transactions/PettyCashVoucher/PCVAdd.vue"),
    },
    {
      path: "petty-cash-voucher-edit/:UniqueId",
      name: "treasury-route-petty-cash-voucher-edit",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "Edit Petty Cash Voucher",
        NavCode: "002-01",
      },
      component: () =>
        import("pages/Transactions/PettyCashVoucher/PCVEdit.vue"),
    },
  ],
};
