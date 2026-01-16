export const FILE_DELIVERY_FORM = {
    sections: [
      {
        rows: [
          {
            type: "log-table",
            name: "deliveryLog",
            headers: [
              { primary: "ተ.ቁ", secondary: "S.N." },
              { primary: "የፋይል ቁጥር", secondary: "File No." },
              { primary: "የፋይሉን ተረካቢ", secondary: "File Delivered to" },
              { primary: "ቀን", secondary: "Date" },
              { primary: "ፊርማ", secondary: "Signature" },
              { primary: "የፋይሉን አስረካቢ", secondary: "Issued By" },
              { primary: "የተመለሰበት ቀን", secondary: "Returned" },
              { primary: "ምልክታ", secondary: "Remarks" },
              { primary: "", secondary: "" } // Column for delete button
            ],
            initialRowCount: 10,
            addButtonLabel: "+ Add New Row"
          }
        ]
      }
    ]
  };