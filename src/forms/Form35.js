export const RISK_IDENTIFICATION = {
    formId: "form35",
    sections: [
      {
        rows: [
          {
            type: "f35-header-group",
            fields: [
              { label: "Department:", name: "department" },
              { label: "Date:", name: "identificationDate" }
            ]
          },
          {
            type: "f35-identification-grid",
            name: "riskEntries",
            // The headers match your table image exactly
            columns: ["S. N.", "Objectives", "Risk", "Risk Category"]
          }
        ]
      }
    ]
  };