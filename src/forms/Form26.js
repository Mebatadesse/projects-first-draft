export const MEETING_ATTENDANCE = {
    formId: "form26",
    sections: [
      {
        sectionTitle: "የስብሰባው ተሳታፊዎች / Meeting Participants List",
        rows: [
          {
            type: "meeting-meta-row",
            fields: [
              { labelAm: "የስብሰባው ተሳታፊዎች", labelEn: "The participants of the meeting", name: "meetingParticipants"},
              { labelAm: "ቦታ", labelEn: "Place", name: "meetingPlace" }
            ]
          },
          {
            type: "meeting-time-row",
            dateField: { labelAm: "የስብሰባው ቀን", labelEn: "Date of meeting", name: "meetingDate" },
            timeField: { labelAm: "ሰዓት", labelEn: "Time", name: "meetingTime" },
          },
          {
            type: "participants-table",
            name: "participantsList",
            headers: [
              { am: "ተ.ቁ.", en: "S.N" },
              { am: "ስም", en: "Name" },
              { am: "ጾታ", en: "Gender" },
              { am: "የስራ ክፍል", en: "Department" },
              { am: "ሃላፊነት", en: "Position" },
              { am: "ስልክ ቁጥር", en: "Phone No" },
              { am: "ኢሜል", en: "Email" },
              { am: "ፊርማ", en: "Signature" }
            ]
          }
        ]
      }
    ]
  };