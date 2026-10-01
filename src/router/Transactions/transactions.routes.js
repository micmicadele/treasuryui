export const transaction = {
  routes: [
    // deposit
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
        NavCode: "004-01",
      },
      component: () =>
        import("pages/Transactions/BranchDeposit/DepositPage.vue"),
    },
    {
      path: "deposit",
      name: "treasury-route-deposit-add",
      meta: {
        // requiresAuth: true,
        show: false,
        title: "Add Deposit",
        role: "treasury",
        NavCode: "004-01",
      },
      component: () =>
        import("pages/Transactions/BranchDeposit/DepositAdd.vue"),
    },
    {
      path: "deposit/:id",
      name: "treasury-route-deposit-edit",
      meta: {
        // requiresAuth: true,
        show: false,
        title: "Edit Deposit",
        role: "treasury",
        NavCode: "004-01",
      },
      component: () =>
        import("pages/Transactions/BranchDeposit/DepositEdit.vue"),
    },

    // MEMO ENTRY
    {
      path: "debit-credit-memo",
      name: "treasury-route-debit-credit-memo",
      meta: {
        // requiresAuth: true,
        role: "treasury",
        groupName: "Debit / Credit Memo",
        show: true,
        linkLabel: "Memo Entry",
        icon: "post_add",
        title: "Memo Entry",
        NavCode: "004-03",
      },
      component: () => import("pages/DCMemo/DCMemoPage.vue"),
    },
    {
      path: "debit-credit-memo-add",
      name: "treasury-route-debit-credit-memo-add",
      meta: {
        // requiresAuth: true,
        show: false,
        title: "Memo Entry",
        role: "treasury",
        NavCode: "004-03",
      },
      component: () => import("pages/DCMemo/DCMemoAdd.vue"),
    },
    {
      path: "debit-credit-memo-edit/id-:id",
      name: "treasury-route-debit-credit-memo-edit",
      meta: {
        // requiresAuth: true,
        show: false,
        title: "Memo Entry",
        role: "treasury",
        NavCode: "004-03",
      },
      component: () => import("pages/DCMemo/DCMemoEdit.vue"),
    },
    {
      path: "debit-credit-memo-balance",
      name: "treasury-route-debit-credit-memo-balance",
      meta: {
        // requiresAuth: true,
        show: false,
        title: "Memo Balance",
        role: "treasury",
        NavCode: "004-03",
      },
      component: () => import("pages/DCMemo/DCMemoBal.vue"),
    },
  ],
};
