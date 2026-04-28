<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseSelectFilter from "src/components/Base/BaseSelectFilter.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { useInitialData } from "../composable/useInitialData";
import { useForm } from "../composable/useForm";
import { useALStore } from "src/stores/Payables/al-store";
import { useNotify } from "src/hooks/useNotify";
import { computed, reactive, ref, toRefs, watchEffect } from "vue";
import { table_column } from "../constants/columns";

const props = defineProps({ formdata: Object, taxes: Object });
const { formdata, taxes } = toRefs(props);
const { item, optionTaxPayers } = useInitialData();

const coa = reactive({ main: [], dump: [] });
// const taxpayerlist = reactive({ main: taxpayers, dump: taxpayers });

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
  const response = getTIN(data.value);
  item.tin = response.tin ?? "";
  item.paidto = response.accounts ?? "";
  item.vatable = response.vatable ?? 0;
};

const addAccount = () => {
  const { itax, wtax1, wtax2 } = taxes.value;
  const multiple_condition =
    item.acctcode == "02115" ||
    item.acctcode == wtax1 ||
    item.acctcode == wtax2;

  const second_condition =
    (item.acctcode == "01215" || item.acctcode == itax) &&
    parseFloat(item.debit) > 0;

  // -- Checking
  if (item.acctcode == "" || item.acctname == "")
    return showNotify(
      "negative",
      "Please provide account number and/or account name!"
    );
  if (multiple_condition && item.paidto == "")
    return showNotify("negative", "Please provide paid to!");
  if (multiple_condition && item.particulars == "")
    return showNotify("negative", "Please put particular!");
  if (second_condition && item.particulars == "")
    return showNotify("negative", "Please put particular!");
  if (multiple_condition && parseFloat(item.gross) == 0)
    return showNotify("negative", "Please put the gross!");
  if (second_condition && parseFloat(item.gross) == 0)
    return showNotify("negative", "Please put the gross!");
  if (parseFloat(item.credit) > 0 && parseFloat(item.debit) > 0)
    return showNotify(
      "negative",
      "Please specify if entry is in debit or credit!"
    );
  if (parseFloat(item.credit) == 0 && parseFloat(item.debit) == 0)
    return showNotify("negative", "Please put amount on debit or credit!");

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

// -- BAKA MAGAMIT KO PA
// const filterTaxpayers = (val, update) => {
//   update(() => {
//     const needle = val.toLocaleLowerCase();
//     taxpayerlist.main = taxpayerlist.dump.filter(
//       (v) =>
//         v["label"].toLocaleLowerCase().indexOf(needle) > -1 ||
//         v["value"].toLocaleLowerCase().indexOf(needle) > -1
//     );
//   });
// };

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
    <div class="row q-gutter-y-md justify-center q-mb-md">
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
        class="col-xs-12 col-md-3 q-px-sm"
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
        design="col-xs-12 col-md-3 q-px-sm"
      />

      <BaseSelectFilter
        outlined
        hide-selected
        use-input
        input-debounce="0"
        fill-input
        :optionProps="optionTaxPayers"
        :clearable="true"
        :null-value="null"
        design="col-xs-12 col-md-3 q-px-sm"
        :action="changePaidTo"
      />
      <InputForm
        icon=""
        :model="item"
        id="particulars"
        label="Particulars"
        design="col-xs-12 col-md-3 q-px-sm"
      />
      <InputForm
        icon=""
        :model="item"
        id="gross"
        label="Gross"
        design="col-xs-12 col-md-3 q-px-sm"
      />
      <InputForm
        icon=""
        :model="item"
        id="debit"
        label="Debit"
        design="col-xs-12 col-md-3 q-px-sm"
      />
      <InputForm
        icon=""
        :model="item"
        id="credit"
        label="Credit"
        design="col-xs-12 col-md-3 q-px-sm"
      />
      <BaseButton
        :flat="false"
        design="col-xs-12 col-md q-mx-sm"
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
