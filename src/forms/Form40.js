export const ORDER_MODIFICATION = {
    formId: "form40",
    sections: [
      {
        rows: [
          {
            type: "f40-header-area",
            name: "headerData"
          },
          {
            type: "f40-main-grid",
            name: "amendmentData",
            initialRows: 10, // Default row count from image
            columns: [
              { label: "S.No", key: "sn", width: "50px" },
              { label: "Product/Service type", key: "prodType" },
              { label: "Company's requirement", key: "compReq" },
              { label: "Customer's Requirement", key: "custReq" },
              { label: "Amendment/change/revised Requirement", key: "amendment" },
              { label: "Remark", key: "remark" }
            ]
          },
          {
            type: "f40-footer-note",
            name: "footerData"
          }
        ]
      }
    ]
  };