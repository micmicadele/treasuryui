import { BaseColumn } from 'src/hooks/models';

export const bal_columns: BaseColumn[] = [
  {
    name: 'OrNumber',
    required: true,
    label: 'OR #',
    align: 'left',
    field: 'OrNumber',
    sortable: false,
  },
  {
    name: 'BrCode',
    required: true,
    label: 'Branch Code',
    align: 'left',
    field: 'BrCode',
    sortable: false,
  },
  {
    name: 'OrDate',
    required: true,
    label: 'OR Date',
    align: 'left',
    field: 'OrDate',
    sortable: false,
  },
  {
    name: 'action',
    required: true,
    label: 'Action',
    align: 'center',
    field: 'action',
    sortable: false,
  },
];

export const form_columns: BaseColumn[] = [
  {
    name: 'accountcode',
    required: true,
    label: 'Code',
    align: 'left',
    field: 'accountcode',
    sortable: false,
  },
  {
    name: 'accountname',
    required: true,
    label: 'Account',
    align: 'left',
    field: 'accountname',
    sortable: false,
  },
  {
    name: 'debit',
    required: true,
    label: 'Debit',
    align: 'right',
    field: 'debit',
    sortable: false,
  },
  {
    name: 'credit',
    required: true,
    label: 'Credit',
    align: 'right',
    field: 'credit',
    sortable: false,
  },
  {
    name: 'action',
    required: true,
    label: 'Action',
    align: 'center',
    field: 'action',
    sortable: false,
  },
];
