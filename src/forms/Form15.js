export const CORRECTIVE_ACTION = {
    id: 'FORM_15',
    sections: [
      {
        rows: [
          {
            type: "grid-row",
            cells: [
              { label: "Name of the Function: (Planner)", name: "functionName", type: "text" },
              { label: "Date:", name: "plannerDate", type: "date" }
            ]
          },
          {
            type: "planner-table",
            name: "plannerEntries",
            headers: [
              "Actual/Potential Non-conformities",
              "NCR No. (if applicable)",
              "Root Causes",
              "Actions to be taken",
              "Specific Date of Realization",
              "Follow-up Date(s)",
              "Responsibility",
              "Corrective Action Status" // Parent header for Closed/Not Closed
            ],
            subHeaders: ["Closed", "Not Closed"]
          }
        ]
      }
    ]
  };