export const useFormatTime = () => {
  const convertTo12Hour = (militaryTime) => {
    const [hours, minutes] = militaryTime.split(":");
    let period = "AM";

    let hour = parseInt(hours);
    if (hour === 0) {
      hour = 12;
    } else if (hour >= 12) {
      period = "PM";
      if (hour > 12) {
        hour -= 12;
      }
    }

    const formattedHour = hour.toString().padStart(2, "0");
    const formattedMinutes = minutes?.toString().padStart(2, "0");

    return `${formattedHour}${formattedMinutes}${period}`;
  };

  const convertTo24Hour = (time12Hour) => {
    if (time12Hour) {
      const trimTime = time12Hour?.trim();
      const time = trimTime.replace(":", "");

      let hours = parseInt(time.substr(0, 2));
      let minutes = time.substr(2, 2);
      const period = time.substr(4);
      if (period.toUpperCase() === "PM" && hours < 12) {
        hours += 12;
      } else if (period.toUpperCase() === "AM" && hours === 12) {
        hours = 0;
      }

      const formattedHours = hours.toString().padStart(2, "0");
      const formattedMinutes = minutes?.toString().padStart(2, "0");
      console.log(`${formattedHours}:${formattedMinutes}`);
      return `${formattedHours}:${formattedMinutes}`;
    }
    return "";
  };

  const format12HourDisplay = (time12Hour) => {
    if (time12Hour) {
      if (time12Hour.includes(":")) {
        return time12Hour;
      }
      const trimTime = time12Hour?.trim();
      let hours = trimTime.substr(0, 2);
      let minutes = trimTime.substr(2, 2);
      const period = trimTime.substr(4);
      return `${hours}:${minutes} ${period}`;
      console.log(hours);
      console.log(minutes);
      console.log(period);
      if (period.toUpperCase() === "PM" && hours < 12) {
        hours += 12;
      } else if (period.toUpperCase() === "AM" && hours === 12) {
        hours = 0;
      }
      const formattedHours = hours.toString().padStart(2, "0");
      const formattedMinutes = minutes?.toString().padStart(2, "0");

      return `${formattedHours}:${formattedMinutes}${period}`;
    }
    return "";
  };

  return { convertTo12Hour, convertTo24Hour, format12HourDisplay };
};
