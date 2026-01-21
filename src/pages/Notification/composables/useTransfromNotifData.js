import {
  makeDateLong,
  makeDateReadableShort,
} from "src/hooks/dateTimeFormatter";
import { ParseCurrency } from "src/hooks/ParseCurrency";
import { useFormatTime } from "src/hooks/useFormatTime";
import { useTrimData } from "src/hooks/useTrimData";

const { trimObjectValues } = useTrimData();
const { format12HourDisplay } = useFormatTime();

export const useTransfromNotifData = () => {
  const depositRequestData = (data) => {
    if (data.length > 0) {
      return data.map((data, index) => ({
        No: ++index,
        ...data,
        collectiondate: makeDateLong(data.collectiondate),
        depositdate: makeDateLong(data.depositdate),
        amount: ParseCurrency(parseFloat(data.amount)),
        // RequestDate: makeDateLong(data.RequestDate),
        // ApprovedDate: makeDateLong(data.ApprovedDate),
      }));
    }
  };

  return { depositRequestData };
};
