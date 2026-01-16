export const  FILE_CLOSING = {
    sections: [
      {
        rows: [
          {
            type: "closed-file-layout",
            titleAmharic: "የተዘጋ ፋይል",
            titleEnglish: "Closed File",
            warningAmharic: "ከዚህ ፋይል ጋር ሰነድ ማያያዝ ወይም መጨመር ክልክል ነው",
            warningEnglish: "Records or Documents shall not be added to this File",
            fields: [
              { label: "1. የፋይሉ መዝጊያ ምክንያት / Reason(s) for closing this File", name: "closingReason", type: "textarea" },
              { label: "2. የዘጋው አካል ስልጣን / Closure is authorized by", name: "authorizedBy", type: "text" },
              { label: "3. የተዘጋበት ቀን / Date closed", name: "dateClosed", type: "date" },
              { label: "4. ተከታይ የፋይል ቁጥር / The successive File Number", name: "successiveFileNo", type: "text" }
            ],
            footer: [
              { label: "5. የፋይል ደህንነት ጠባቂ ስም / Name of the Custodian", name: "custodianName", type: "text" },
              { label: "ፊርማ / Signature", name: "custodianSignature", type: "text" }
            ]
          }
        ]
      }
    ]
  };