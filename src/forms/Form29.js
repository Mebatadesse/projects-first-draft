export const DOC_RELEASE = {
    formId: "form29",
    sections: [
      {
        sectionTitle: "PART 1: TO BE COMPLETED BY THE QUALITY REPRESENTATIVE",
        rows: [
          {
            type: "instruction-box",
            label: "To:",
            text: "Please acknowledge the receipt of the following document(s) and return these Forms together with the obsolete documents listed below to the Quality Manager."
          },
          {
            type: "transmittal-table",
            name: "acknowledgedDocs",
            headers: ["Document Title", "Document Number", "Issue Number", "Number of copies"]
          },
          {
            type: "instruction-row-bold",
            label: "OBSOLETE DOCUMENTS TO BE RETURNED TO THE QUALITY MANAGER"
          },
          {
            type: "transmittal-table",
            name: "obsoleteDocs",
            headers: ["Document Title", "Document Number", "Issue Number", "Number of copies", "Document Holder"]
          },
          {
            type: "tripartite-footer",
            fields: [
              { label: "Name:", name: "approverName" },
              { label: "Signature:", name: "approverSig" },
              { label: "Date:", name: "approverDate", isDate: true }
            ]
          }
        ]
      }
    ]
  };