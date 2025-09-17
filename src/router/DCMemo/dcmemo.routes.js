export const dcmemo = {
  routes: [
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
        icon: "add_card",
        title: "Memo Entry",
        NavCode: "006-01",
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
        NavCode: "006-01",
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
        NavCode: "006-01",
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
        NavCode: "006-01",
      },
      component: () => import("pages/DCMemo/DCMemoBal.vue"),
    },
  ],
};
