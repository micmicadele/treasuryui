export const payables = {
  routes: [
    // PCV
    {
      path: "petty-cash-voucher-dashboard",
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
        show: false,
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
        show: false,
        title: "Petty Cash Voucher",
        role: "treasury",
        NavCode: "002-01",
      },
      component: () => import("pages/Payable/PCV/PCVEdit.vue"),
    },

    // RFV
    {
      path: "revolving-fund-voucher",
      name: "treasury-route-rfv",
      props: true,
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Revolving Fund Voucher",
        icon: "add_card",
        title: "Revolving Fund Voucher",
        NavCode: "002-02",
      },
      component: () => import("src/pages/Payable/RFV/RevolvingFundVoucher.vue"),
    },
    {
      path: "revolving-fund-voucher-add/:brcode/:brname?",
      name: "treasury-route-revolving-fund-voucher-add",
      props: true,
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        NavCode: "002-02",
        title: "New Revolving Fund Voucher",
      },
      component: () => import("pages/Payable/RFV/RFVAdd.vue"),
    },

    {
      path: "revolving-fund-voucher-edit/:rfvnum/:rfvdate/:brcode/",
      name: "treasury-route-revolving-fund-voucher-edit",
      props: true,
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        NavCode: "002-02",
        title: "Edit Revolving Fund Voucher",
      },
      component: () => import("pages/Payable/RFV/RFVEdit.vue"),
    },
    {
      path: "/treasury/revolving-fund-voucher-replenish/:brcode/:data?",
      name: "treasury-route-revolving-fund-voucher-replenish",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        NavCode: "002-02",
        title: "Replenishment of Revolving Fund",
      },
      component: () => import("pages/Payable/RFV/ReplenishRFV.vue"),
      props: true,
    },
    // Advances Liquidation
    {
      path: "al",
      name: "treasury-route-al",
      meta: {
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Advances Liquidation",
        icon: "add_card",
        title: "Advances Liquidation",
        NavCode: "002-03",
      },
      component: () => import("pages/Payable/AL/ALPage.vue"),
    },
    {
      path: "al/:brcode",
      name: "treasury-route-al-dashboard",
      meta: {
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Advances Liquidation",
        icon: "add_card",
        title: "Advances Liquidation",
        NavCode: "002-03",
      },
      component: () => import("pages/Payable/AL/ALPage.vue"),
    },
    {
      path: "al/:rfvnum/:brcode",
      name: "treasury-route-al-add",
      meta: {
        role: "treasury",
        show: false,
        title: "Advances Liquidation",
        NavCode: "002-03",
      },
      component: () => import("pages/Payable/AL/ALAdd.vue"),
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
        NavCode: "002-04",
      },
      component: () => import("pages/Payable/CheckDv/CheckDVDashboard.vue"),
    },
    {
      path: "check-dv/new",
      name: "treasury-route-check-dv-add",
      meta: {
        role: "treasury",
        show: false,
        NavCode: "002-04",
        title: "New Check Preparation",
      },
      component: () => import("pages/Payable/CheckDv/CheckDvAdd.vue"),
    },
    // DV
    {
      path: "disbursement-voucher",
      name: "treasury-route-dv-dashboard",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Accounts Payable",
        show: true,
        linkLabel: "Disbursement Voucher",
        icon: "add_card",
        title: "Disbursement Voucher",
        NavCode: "002-05",
      },
      component: () => import("src/pages/Payable/DV/DVPage.vue"),
    },
    {
      path: "disbursement-voucher/add/:brcode",
      name: "treasury-route-dv-add",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        show: false,
        NavCode: "002-05",
        title: "New Disbursement Voucher",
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
        NavCode: "002-05",
        title: "Edit Disbursement Voucher",
      },
      component: () => import("pages/Payable/DV/DVEdit.vue"),
    },
  ],
};
