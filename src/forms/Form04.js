export const TRAINING_SCHEDULE = {
  sections: [
    {
      rows: [
        {
          type: "schedule-table",
          headers: [
            { primary: "ልጠናው ርዕስ", secondary: "TRAINING TITLE" },
            { primary: "ቀን እና ሰዓት", secondary: "DATE & TIME" },
            { primary: "አመቻቾች", secondary: "FACILITATOR" }
          ],
          blocks: [
            { time: "8:30 – 9:00", isStatic: false, dayLabel: "ቀን / Day" },
            { time: "9:00 – 10:30 AM", isStatic: false },
            { time: "10:30 – 11:00", isStatic: true, label: "የሻይ እረፍት / Break" },
            { time: "11:00 – 12:30", isStatic: false },
            { time: "12:30 – 2:00 PM", isStatic: true, label: "ምሳ / Lunch" },
            { time: "2:00 – 3:30", isStatic: false },
            { time: "3:30 – 4:00", isStatic: true, label: "የሻይ እረፍት / Break" },
            { time: "4:00 – 5:00", isStatic: false }
          ]
        }
      ]
    }
  ]
};