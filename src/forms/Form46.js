export const QUALITY_OBJECTIVE_PLANNING = {
    formId: "form46",
    sections: [
      {
        rows: [
          {
            type: "f46-dept-header",
            name: "departmentInfo"
          },
          {
            type: "f46-objectives-list",
            name: "objectivesList",
            count: 5 // Default to 5 objectives as per screenshot
          },
          {
            type: "f46-planning-grid",
            name: "planningData",
            initialRows: 6,
            columns: [
              { label: "Quality Objectives", key: "qObj" },
              { label: "Activity", key: "activity" },
              { label: "Resource needed", key: "resource" },
              { label: "Date Of realization", key: "realizationDate" },
              { label: "Monitoring & Evaluation", key: "monEval" },
              { label: "Responsibility", key: "responsibility" }
            ]
          }
        ]
      }
    ]
  };