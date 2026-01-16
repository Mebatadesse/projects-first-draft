export const MANAGEMENT_DECISION_FOLLOWUP = {
    formId: "form32",
    sections: [
      {
        rows: [
          {
            type: "centered-inline-header",
            label: "ኛው የአመራር ስብሰባ", 
            name: "meetingIteration",
            prefix: "________" // This represents the input area
          },
          {
            type: "decision-followup-table",
            name: "decisionTable",
            fields: ["minuteNo", "decisions", "responsibility", "status"],
            headers: ["ተ.ቁ", "የስብሰባው ቃለ ጉባኤ ቁጥር", "በስብሰባው ወቅት የተላለፉ ውሳኔዎች", "ሃላፊነት", "አፈጻጸም"]
          }
        ]
      }
    ]
  };