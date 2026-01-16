export const RECORD_DISPOSAL = {
    formId: "form30",
    sections: [
      {
        sectionTitle: "Part 1: To be Completed by the Requester",
        rows: [
          {
            type: "disposal-request-table",
            name: "disposalItems",
            headers: [
              "S/N", 
              "Title of the Document/Record", 
              "Document/Records ID", 
              "File Volume No.", 
              "No. of Pages", 
              "Method of Disposal"
            ]
          },
          {
            type: "large-justification-box",
            label: "Disposal Justification",
            name: "disposalJustification"
          },
          {
            type: "requester-complex-footer",
            title: "Requested by",
            fields: [
              { label: "Name:", name: "reqName" },
              { label: "Designation:", name: "reqDesignation" },
              { label: "Signature:", name: "reqSignature" },
              { label: "Date:", name: "reqDate", isDate: true }
            ]
          }
        ]
      }
    ]
  };