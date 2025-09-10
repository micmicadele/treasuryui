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
        NavCode: "005-01",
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
        NavCode: "005-01",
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
        NavCode: "005-01",
      },
      component: () =>
        import("pages/Transactions/BranchDeposit/DepositEdit.vue"),
    },
  ],
};
