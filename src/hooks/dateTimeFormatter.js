import moment from "moment/moment";

export const formatDate = (inputDate) => {
  let date, month, year;

  var dateNew = new Date(inputDate);

  date = dateNew.getDate();
  month = dateNew.getMonth() + 1;
  year = dateNew.getFullYear();

  date = date.toString().padStart(2, "0");

  month = month.toString().padStart(2, "0");

  return `${year}/${month}/${date}`;
};

export const makeDateReadable = (date) => {
  return moment(date).format("MMMM/DD/YYYY");
};

export const makeDateForInput = (date) => {
  return moment(date).format("YYYY-MM-DD");
};

export const makeSoaDateReadable = (date) => {
  return moment(date).format("M/DD/YYYY");
};

export const makeDateReadableShort = (date) => {
  return moment(date).format("MM/DD/YYYY");
};

export const makeDateFirstMonth = (date) => {
  return moment(date).format("ll");
};

export const makeDateTimeReadable = (date_time) => {
  return moment(date_time).format("MM-DD-Y  h:mm A");
};

export const makeTimeReadable = (time) => {
  return moment(time).format("h:mm A");
};

export const makeDateLong = (data) => moment(data).format("ddd, MMM D, YYYY");

export const getYears = () => {
  const curryear = moment().year();
  const years = [];
  for (let year = parseInt(curryear); year > 1900; year--) {
    years.push(year);
  }
  return years;
};

export const getMonths = () => {
  const strmonths = moment.months();
  const months = Array.from({ length: 12 }, (_, i) =>
    moment({ month: i }).format("MM")
  );

  return strmonths.map((month, index) => {
    return { label: month, value: months[index] };
  });
};
