export const COMPLAINT_APP = {
    formId: "form24",
    sections: [
      {
        sectionTitle: "የቅሬታ ማቅረቢያ ቅጽ / Complaint Submission Form",
        rows: [
          {
            type: "complaint-form-row",
            number: "1.",
            labelAm: "ተቋም/የስራ ክፍል",
            labelEn: "Organization/Department",
            name: "orgDept"
          },
          {
            type: "complaint-form-row",
            number: "2.",
            labelAm: "ቅሬታውን ያቀረበው ሰው ስም",
            labelEn: "The name of the person who submitted the complaint",
            name: "submitterName"
          },
          {
            type: "complaint-address-row",
            number: "3.",
            fields: [
              { labelAm: "አድራሻ: ከተማ", labelEn: "Address: City", name: "city" },
              { labelAm: "ስልክ ቁጥር", labelEn: "Phone Number", name: "phone" },
              { labelAm: "ኢሜል", labelEn: "E-mail", name: "email" }
            ]
          },
          {
            type: "complaint-form-row",
            number: "4.",
            labelAm: "ቅሬታ የቀረበበት አገልግሎት/ምርት",
            labelEn: "Complained of Service/Product",
            name: "serviceProduct"
          },
          {
            type: "complaint-form-row",
            number: "5.",
            labelAm: "ቅሬታ",
            labelEn: "The complaint",
            name: "complaintText",
            isTextarea: true
          },
          {
            type: "complaint-form-row",
            number: "6.",
            labelAm: "ቅሬታ የቀረበበት ቀን",
            labelEn: "Date of Complaint",
            name: "complaintDate",
            inputType: "date"
          },
          {
            type: "complaint-form-row",
            number: "7.",
            labelAm: "ፊርማ",
            labelEn: "Signature",
            name: "signature"
          }
        ]
      }
    ]
  };