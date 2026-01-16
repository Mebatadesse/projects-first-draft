export const COMPLAINT_LOG = {
    formId: "form23",
    sections: [
      {
        sectionTitle: "",
        rows: [
          {
            type: "instruction-inline",
            label: "የስራ ክፍል",
            name: "department",
          },
          {
            type: "complaint-log-table",
            name: "complaintLog",
            headers: [
              "ተ.ቁ", 
              "የቅሬታ አቅራቢው ተቋም", 
              "ቅሬታውን ያቀረበው ሰው ስም", 
              "አድራሻ", // Parent for City, Phone, Email
              "ቅሬታ የቀረበበት አገልግሎት/ምርት", 
              "የቀረበው ቅሬታ", 
              "ቅሬታ የቀረበበት ቀን", 
              "መግለጫ"
            ],
            subHeaders: ["ከተማ", "ስልክ ቁጥር", "ኢሜይል"],
            addButtonLabel: "+"
          }
        ]
      }
    ]
  };