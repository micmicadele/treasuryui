<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { useInitialData } from "../composable/useInitialData";
import { useForm } from "../composable/useForm";
import { useALStore } from "src/stores/Payables/al-store";
import { useNotify } from "src/hooks/useNotify";
import { computed, reactive, ref, toRefs, watchEffect } from "vue";
import { table_column } from "../constants/columns";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const { item, taxpayers } = useInitialData();

const coa = reactive({ main: [], dump: [] });
const taxpayerlist = reactive({ main: taxpayers, dump: taxpayers });

const { getCOA } = useALStore();
const { getTIN } = useForm();
const { showNotify } = useNotify();

const totals = computed(() => ({
  debit: formdata.value.alform.reduce(
    (sum, row) => sum + Number(row.debit || 0),
    0
  ),

  credit: formdata.value.alform.reduce(
    (sum, row) => sum + Number(row.credit || 0),
    0
  ),

  gross: formdata.value.alform.reduce(
    (sum, row) => sum + Number(row.gross || 0),
    0
  ),
}));

const changePaidTo = (data) => {
  const response = getTIN(data);
  item.tin = response.tin ?? "";
  item.paidto = response.accounts ?? "";
  item.vatable = response.vatable ?? 0;
};

const addAccount = () => {
  if (
    formdata.value.alform.some(
      (form) => form.acctcode === item.acctcode && form.paidto == item.paidto
    )
  ) {
    return showNotify(
      "negative",
      "Account Code is already added to the table!"
    );
  }

  formdata.value.alform.push({
    acctcode: item.acctcode ?? "",
    acctname: item.acctname ?? "",
    paidto: item.paidto ?? "",
    particulars: item.particulars ?? "",
    gross: item.gross ?? 0,
    debit: item.debit ?? 0,
    credit: item.credit ?? 0,
  });

  item.acctcode = "";
  item.acctname = "";
  item.paidto = "";
  item.particulars = "";
  item.gross = 0;
  item.debit = 0;
  item.credit = 0;
};

const deleteAccount = (row) => {
  formdata.value.alform = formdata.value.alform.filter((form) => {
    form.acctcode !== row.acctcode && form.paidto !== item.paidto;
  });
};

// const changeGross = async (data) => {
// -- COMMENT KO LANG DITO BAKA MAGIGING NEED SA FUTURE
// if (!item.atc_code || !item.tin) return;
// const { value: gross } = data.target;
// if (isNaN(gross)) return;
// if (item.atc_code == taxes.wtax1 || item.atc_code == taxes.wtax2) {
//   const response = await getRate(item.atc_code, item.tin);
//   if (!response) return;
//   if (isNaN(response)) return;
//   item.credit = gross * parseFloat(response);
// }
// if (item.atc_code == taxes.itax) {
//   item.debit = 0;
// }
// };

const filterTaxpayers = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    taxpayerlist.main = taxpayerlist.dump.filter(
      (v) =>
        v["label"].toLocaleLowerCase().indexOf(needle) > -1 ||
        v["value"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const filterAccounts = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    coa.main = coa.dump.filter(
      (v) =>
        v["label"].toLocaleLowerCase().indexOf(needle) > -1 ||
        v["value"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const changeCOA = () => {
  const find = coa.main.find((obj) => obj.cde == item.acctcode);
  item.acctname = find?.nme;
};

watchEffect(async () => {
  if (formdata.value.brcode) {
    coa.main = coa.dump = await getCOA(formdata.value.brcode);
  }
});
</script>

<template>
  <CardContainer title="Account Details">
    <div class="row q-gutter-md justify-center q-mb-md">
      <q-select
        outlined
        clearable
        hide-selected
        use-input
        input-debounce="0"
        fill-input
        v-model="item.acctcode"
        :options="coa.main"
        option-label="label"
        option-value="value"
        class="col-xs-12 col-md-1"
        @filter="filterAccounts"
        emit-value
        map-options
        label="Account Code"
        :null-value="null"
        @update:model-value="changeCOA"
      />
      <InputForm
        icon=""
        :model="item"
        id="acctname"
        label="Account Name"
        :readonly="true"
        design="col-xs-12 col-md-1"
      />

      <q-select
        outlined
        clearable
        hide-selected
        use-input
        input-debounce="0"
        fill-input
        @filter="filterTaxpayers"
        v-model="item.paidto"
        :options="taxpayerlist.main"
        option-label="label"
        option-value="value"
        class="col-xs-12 col-md-2"
        emit-value
        map-options
        label="Paid To"
        :null-value="null"
        @update:model-value="changePaidTo"
      />
      <InputForm
        icon=""
        :model="item"
        id="particulars"
        label="Particulars"
        design="col-xs-12 col-md-2"
      />
      <InputForm
        icon=""
        :model="item"
        id="gross"
        label="Gross"
        design="col-xs-12 col-md-1"
      />
      <InputForm
        icon=""
        :model="item"
        id="debit"
        label="Debit"
        design="col-xs-12 col-md-1"
      />
      <InputForm
        icon=""
        :model="item"
        id="credit"
        label="Credit"
        design="col-xs-12 col-md-1 "
      />
      <BaseButton
        :flat="false"
        design="col-xs-12 col-md-1"
        label="ADD"
        @click="addAccount"
      />
    </div>

    <BaseTable
      :rows="formdata.alform"
      :columns="table_column"
      :hasFilter="false"
    >
      <template v-slot:action="{ row }">
        <q-td>
          <BaseButton
            :round="true"
            tooltip="Delete"
            icon="remove_circle"
            color="red"
            @click="deleteAccount(row)"
          />
        </q-td>
      </template>
      <template v-slot:bottom>
        <q-tr>
          <q-td colspan="5" class="text-bold text-right">TOTAL: </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{ parseFloat(totals.debit).toFixed(2) }}
          </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{ parseFloat(totals.credit).toFixed(2) }}
          </q-td>

          <q-td width="100px" class="text-right"> </q-td>
        </q-tr>
      </template>
    </BaseTable>
  </CardContainer>
</template>
