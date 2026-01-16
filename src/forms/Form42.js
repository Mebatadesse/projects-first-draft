export const CUST_REQ_REGISTRATION = {
    formId: "form42",
    sections: [
      {
        rows: [
          {
            type: "f42-header-area",
            name: "headerData"
          },
          {
            type: "f42-registration-grid",
            name: "registrationTable",
            initialRows: 20, // Matches the high number of rows in the image
            columns: [
              { label: "S. No", key: "sn", width: "60px" },
              { label: "Service type", key: "serviceType" },
              { label: "Customers' Name", key: "customerName" },
              { label: "Company's Requirement", key: "companyReq" },
              { label: "Customer's Requirement", key: "customerReq" },
              { label: "Remark", key: "remark" }
            ]
          },
          {
            type: "f42-footer-area",
            name: "footerData"
          }
        ]
      }
    ]
  };