export const SERVICE_FOLLOWUP = {
    formId: "form38",
    sections: [
      {
        rows: [
          {
            type: "f38-service-grid",
            name: "serviceRequestData",
            initialRows: 8,
            // Column metadata to drive the renderer
            columns: [
              { label: "S.N.", key: "sn", width: "50px" },
              { label: "Service Request No", key: "reqNo" },
              { label: "Brief Description of the Requested Service", key: "desc", isTextArea: true },
              { label: "Service requests delivered to", key: "deliveredTo" },
              { label: "Date Delivered", key: "dateDel" },
              { label: "Signature of Recipient", key: "sigRecp" },
              { label: "Issued By", key: "issuedBy" },
              { label: "Service completed Date", key: "compDate" },
              { label: "Remarks", key: "remarks" }
            ]
          }
        ]
      }
    ]
  };