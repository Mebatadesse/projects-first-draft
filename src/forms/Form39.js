export const ORDER_ACCEPTANCE  = {
    formId: "form39",
    sections: [
      {
        rows: [
          {
            // Top Header (To / Date)
            type: "f39-header-area",
            name: "headerData"
          },
          {
            // Main Dynamic Grid
            type: "f39-main-grid",
            name: "acceptanceData",
            initialRows: 6,
            columns: [
              { label: "S. No", key: "sn", width: "60px" },
              { label: "Product/Service type", key: "prodType" },
              { label: "Company's requirement", key: "compReq" },
              { label: "Customer's Requirement", key: "custReq" },
              { label: "Reason for Acceptance", key: "reason" },
              { label: "Remark", key: "remark" }
            ]
          },
          {
            // Footer Note and Blanks
            type: "f39-footer-note",
            name: "footerData"
          }
        ]
      }
    ]
  };