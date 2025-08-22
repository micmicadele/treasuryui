//

export const handlePaidToOnBlur = (e) => {
  data.value.paidtin = "";
  let paid_details = e.split("|");
  if (paid_details[1].length > 0) {
    data.value.paidto = paid_details[0];
    data.value.paidtin = paid_details[1];
  }
};
