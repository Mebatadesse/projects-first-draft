export const RISK_EVALUATION = {
    formId: "form34",
    sections: [
      {
        rows: [
          {
            type: "risk-evaluation-block",
            title: "PART A",
            name: "partA",
            rows: [
              { 
                label: "Analysis of Risk Without Controls", 
                type: "matrix",
                columns: ["Likelihood", "Consequence", "Risk Level"] 
              },
              { label: "Description of Any Existing Controls", type: "text" },
              { 
                label: "Analysis of Risk with Existing Controls", 
                type: "matrix",
                columns: ["Likelihood", "Consequence", "Risk Level"] 
              },
              { 
                label: "Risk Acceptance", 
                type: "options", 
                options: [
                  "Accepted", 
                  "Accepted with Existing Controls", 
                  "Not Accepted", 
                  "Not Accepted – Explore Treatment Options (complete Part B – see over page)"
                ] 
              }
            ]
          },
          {
            type: "risk-evaluation-block",
            title: "PART B",
            name: "partB",
            rows: [
              { label: "Identify Possible Treatment Options", type: "text" },
              { 
                label: "Preferred Treatment Option", 
                type: "split-text", 
                subLabels: ["Description", "Reasons"] 
              },
              { 
                label: "Analysis of Risk with Preferred Treatment Option", 
                type: "matrix",
                columns: ["Likelihood", "Consequence", "Risk Level"] 
              },
              { label: "Risk Acceptance", type: "options", options: ["Accepted", "Not Accepted"] },
              { label: "Person to Implement Treatment", type: "single-line" },
              { label: "Time Frame for Implementation", type: "single-line" },
              { label: "Monitor Treatment", type: "single-line" },
              { label: "Time Frame for Review of Risk", type: "single-line" }
            ]
          },
          {
            type: "risk-footer-fillable",
            fields: [
              { label: "Name", name: "footerName" },
              { label: "Date", name: "footerDate" },
              { label: "Signature", name: "footerSignature" }
            ]
          }
        ]
      }
    ]
  };