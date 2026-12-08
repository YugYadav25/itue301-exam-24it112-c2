const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on(
  'appointment-booked',
  async ({ appointmentNo, doctorName, date, timeSlot }) => {
    try {
      const startTime = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTime} | Preparing SMS for ${appointmentNo} (Dr. ${doctorName}, ${date} at ${timeSlot})`
      );

      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTime = new Date().toISOString();
      console.log(
        `[REMINDER] done  | ${doneTime} | SMS reminder dispatched for ${appointmentNo}`
      );
    } catch (err) {
      console.error(`[REMINDER] error | Failed to process reminder: ${err.message}`);
    }
  }
);
