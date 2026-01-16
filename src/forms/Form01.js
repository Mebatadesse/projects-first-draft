export const DOC_CREATION = {
    sections: [
      {
        rows: [
          { type: "instruction", label: "Please identify the type of request by ☑ Mark" }, 
          {
            type: "marker-group",
            options: [
              { label: "New document:", name: "new_doc" }, 
              { label: "Document Change:", name: "doc_change" }, 
              { label: "External document:", name: "ext_doc" }
            ]
          },
          {
            type: "grid-row",
            cells: [
              { label: "For new document:", type: "label-only" },
              { label: "Doc. Title:", name: "docTitle", type: "text", placeholder: "Enter title for new document" },
              { label: "Doc. No.:", name: "docNo", type: "text", placeholder: "Enter document number for new document" },
              { label: "Issue No.:", name: "issueNo", type: "text", placeholder: "Enter issue number for new document" }
            ]
          },
          { 
            label: "1. Affected Process(es):", 
            name: "affectedProcesses", 
            type: "textarea", 
            placeholder:  "e.g., Quality Control, Manufacturing"
          },
          { 
            label: "2. Process owner:", 
            name: "processOwner", 
            type: "text", 
            placeholder:  "Enter process owner name" 
          },
          { 
            label: "3. Justification for the request:", 
            name: "justification", 
            type: "textarea", 
            placeholder: "Explain why this document is needed..." 
          },
          { 
            label: "4. Enclosure (Title and No. of pages):", 
            name: "enclosure", 
            type: "text", 
            placeholder: "e.g., Appendix A (5 pages)" 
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