<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, toRefs } from "vue";
import { reactive } from "vue";
import { form_columns } from "./constants/columns";
import { useNotify } from "src/hooks/useNotify";

const { warning } = useNotify();
const props = defineProps({
  details: {
    type: Object,
    required: true,
  },
});

const { details } = toRefs(props);

const accountDetails = reactive({
  accountcode: "",
  accountname: "",
  vatable: false,
  debit: 0,
  credit: 0,
});

const addAccount = () => {
  if (accountDetails.debit > 0 && accountDetails.credit > 0) {
    warning("You cannot have both debit and credit greater than zero.");
    return;
  }

  if (!accountDetails.accountcode || !accountDetails.accountname) {
    warning("Please fill in all account details.");
    return;
  }

  if (
    details.value.Accounts.some(
      (acc) => acc.accountcode === accountDetails.accountcode
    )
  ) {
    warning("This account code already exists.");
    return;
  }

  if (accountDetails.debit <= 0 || accountDetails.credit <= 0) {
    warning("Debit and Credit values cannot be negative.");
    return;
  }

  details.value.Accounts.push(accountDetails);
};

const removeAccount = (account) => {
  const index = details.value.Accounts.indexOf(account);
  if (index > -1) {
    details.value.Accounts.splice(index, 1);
  }
};
</script>
<template>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Branch"
          outlined
          :options="['Branch 1', 'Branch 2', 'Branch 3']"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="OR Number"
          outlined
          v-model="details.OrNumber"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          type="date"
          label="OR Date"
          outlined
          v-model="details.OrDate"
          readonly
        />
      </div>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Reference Doc"
          outlined
          :options="['OTHERS', 'CONTRACT']"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Reference Number"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Client Name"
          outlined
        />
      </div>

      <div class="row">
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Check Number"
          outlined
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Bank Name"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Check Amount"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          readonly
        />
        <q-input class="col-xs-12 col-md-1 q-pa-sm" label="VAT" outlined />
      </div>

      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Code"
          outlined
          :options="['OTHERS', 'CONTRACT']"
          v-model="accountDetails.accountcode"
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Account Name"
          outlined
          readonly
          v-model="accountDetails.accountname"
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Debit"
          type="number"
          outlined
          v-model="accountDetails.debit"
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Credit"
          type="number"
          outlined
          v-model="accountDetails.credit"
        />
        <q-btn
          class="col-xs-12 col-md-1 q-pa-sm"
          color="secondary"
          icon="add"
          flat
          @click="addAccount()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Account
          </q-tooltip>
        </q-btn>
      </div>

      <q-separator />

      <q-table
        :dense="$q.screen.lt.md"
        :rows="details.Accounts"
        :columns="form_columns"
        row-key="accountcode"
        no-data-label="No Accounting Entries"
        :rows-per-page-options="[0]"
      >
        <template v-slot:body-cell-debit="props">
          <q-td :props="props">
            {{
              props.row.debit == 0
                ? "-"
                : parseFloat(props.row.debit).toFixed(2)
            }}
          </q-td>
        </template>

        <template v-slot:body-cell-credit="props">
          <q-td :props="props">
            {{
              props.row.credit == 0
                ? "-"
                : parseFloat(props.row.credit).toFixed(2)
            }}
          </q-td>
        </template>

        <template v-slot:body-cell-vatable="props">
          <q-td :props="props" align="center">
            <q-checkbox v-model="props.row.vatable" color="primary" />
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td :props="props" align="center">
            <q-btn
              color="red"
              icon="remove_circle"
              dense
              flat
              @click="removeAccount(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Remove Account
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>

      <div align="right">
        <q-btn class="q-pa-sm" type="submit" color="primary" label="Save" />
      </div>
    </q-form>
  </CardContainer>
</template>
