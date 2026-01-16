export const ORDER_REJECTION = {
    formId: "form41",
    sections: [
      {
        rows: [
          {
            type: "f41-header-area",
            name: "headerData"
          },
          {
            type: "f41-rejection-grid",
            name: "rejectionTable",
            initialRows: 10,
            columns: [
              { label: "S.No", key: "sn", width: "60px" },
              { label: "Product Service/type", key: "prodType" },
              { label: "Company's requirement", key: "compReq" },
              { label: "Customers' Requirement", key: "custReq" },
              { label: "Reasons for rejection", key: "reasons" },
              { label: "Remark", key: "remark" }
            ]
          },
          {
            type: "f41-footer-note",
            name: "footerData"
          }
        ]
      }
    ]
  };