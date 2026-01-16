export const DOC_APPROVAL = {
  sections: [
    {
      rows: [
        { 
          type: "instruction-inline", 
          label: "In accordance with the previous assignment dated",
          name: "assignmentDate",
          placeholder: "e.g., 15/01/2024",
          suffix: ", I am submitting the following documents for your approval."
        },
        {
          type: "dynamic-table",
          name: "approvalDocs",
          headers: ["Document Title", "Document Number", ""],
          // These are now objects defining the placeholders for the initial rows
          rows: [
            { docTitlePlaceholder: "Document title 1", docNoPlaceholder: "DOC-001" },
            { docTitlePlaceholder: "Document title 2", docNoPlaceholder: "DOC-001" },
            { docTitlePlaceholder: "Document title 3", docNoPlaceholder: "DOC-001" }
          ],
          addButtonLabel: "+ Add Another Document"
        },
        {
          type: "footer-row",
            cells: [
              { label: "Name:", name: "reqName", type: "text", placeholder: "your name" },
              { label: "Signature:", name: "reqSignature", type: "text", placeholder: "Your signature/initials" }, 
              { label: "Date:", name: "reqDate", type: "date", placeholder: "" } 
          ]
        }
      ]
    }
  ]
};