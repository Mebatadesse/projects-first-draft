export const COMPLAINT_RESOLUTION = {
    formId: "form25",
    sections: [
      {
        rows: [
          {
            type: "instruction-inline",
            label: "የስራ ክፍል / Department",
            name: "department",
          },
          {
            type: "complaint-handling-table",
            name: "handlingLog",
            headers: [
              "ተ.ቁ",
              "ተቋም/የስራ ክፍል",
              "የቅሬታ አቅራቢው ስም",
              "አድራሻ", // Parent for City and Phone
              "ቅሬታ የቀረበበት አገልግሎት/ምርት",
              "የቀረበው ቅሬታ",
              "ቅሬታ የቀረበበት ቀን",
              "ቅሬታውን በማጣራት የተሰጠ ውሳኔ",
              "ውሳኔ የተሰጠበት ቀን",
              "ምርመራ"
            ]
          },
          {
            type: "footer-verification",
            fields: [
              { label: "ያረጋገጠው ሃላፊ ስም / Verified by Name", name: "verifiedBy"},
              { label: "ፊርማ / Signature", name: "verifiedSig",},
              { label: "ቀን / Date", name: "verifiedDate", isDate: true }
            ]
          }
        ]
      }
    ]
  };