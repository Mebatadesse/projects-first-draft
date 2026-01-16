export const SERVICE_REQUEST = {
    id: 'FORM_14',
    sections: [
      {
        rows: [
          {
            type: "grid-row",
            cells: [
              { label: "Request No.:", name: "requestNo", type: "text" },
              { label: "Registration No.:", name: "registrationNo", type: "text" }
            ]
          },
          {
            label: "1. To:",
            name: "recipient",
            type: "text"
          },
          {
            label: "2. Requested by:",
            name: "requestedBy",
            type: "text"
          },
          {
            label: "3. Service requested:",
            name: "serviceRequested",
            type: "textarea"
          },
          {
            label: "4. Attached documents (Title and No. of pages):",
            name: "attachedDocuments",
            type: "text"
          },
          {
            label: "5. Additional information (if any):",
            name: "additionalInfo",
            type: "text"
          },
          {
            label: "Date of request (YY/MM/DD/TIME):",
            name: "requestDate",
            type: "text" 
          }
        ]
      }
    ]
  };