export const payables = {
  routes: [
    // PCV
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
      component: () => import("pages/Payable/PCV/PCVPage.vue"),
    },
    {
      path: "petty-cash-voucher-add/brcode-:brcode",
      name: "treasury-route-petty-cash-voucher-add",
      meta: {
        // requiresAuth: true,
        title: "Petty Cash Voucher",
        role: "treasury",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/PCV/PCVAdd.vue"),
    },
    {
      path: "petty-cash-voucher-edit/pcv-:id/brcode-:brcode",
      name: "treasury-route-petty-cash-voucher-edit",
      meta: {
        // requiresAuth: true,
        title: "Petty Cash Voucher",
        role: "treasury",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/PCV/PCVEdit.vue"),
    },
    {
      path: "petty-cash-voucher-posting/brcode-:brcode/no-:id",
      name: "treasury-route-petty-cash-voucher-posting",
      meta: {
        // requiresAuth: true,
        title: "Petty Cash Replenishment",
        role: "treasury",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/PCV/PCVPostingPage.vue"),
    },

    // RFV
    {
      path: "Revolving Fund Voucher",
      name: "treasury-route-rfv",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Revolving Fund Voucher",
        icon: "add_card",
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
      path: "Revolving Fund Voucher",
      name: "treasury-route-revolving-fund-voucher-edit",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "Edit Revolving Fund Voucher",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/RFV/RFVEdit.vue"),
    },
    // DV
    {
      path: "disbursement-voucher",
      name: "treasury-route-dv",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Disbursement Voucher",
        icon: "add_card",
        title: "Disbursement Voucher",
        NavCode: "002-01",
      },
      component: () => import("src/pages/Payable/DV/DVPage.vue"),
    },
    {
      path: "disbursement-voucher/add",
      name: "treasury-route-dv-add",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "New Disbursement Voucher",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/DV/DVAdd.vue"),
    },

    {
      path: "disbursement-voucher/edit",
      name: "treasury-route-dv-edit",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        title: "Edit Disbursement Voucher",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/DV/DVEdit.vue"),
    },

    // Check Dv
    {
      path: "check-dv",
      name: "treasury-route-check-dv",
      meta: {
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Check Preparation",
        icon: "add_card",
        title: "Check Preparation",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/CheckDv/CheckDVDashboard.vue"),
    },
    {
      path: "check-dv/new",
      name: "treasury-route-check-dv-add",
      meta: {
        role: "treasury",
        title: "New Check Preparation",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/CheckDv/CheckDvAdd.vue"),
    },
  ],
};
