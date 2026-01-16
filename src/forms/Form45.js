export const SERVICE_REALIZATION_MONITORING = {
    formId: "form45",
    sections: [
      {
        rows: [
          {
            type: "f45-monitoring-grid",
            name: "monitoringData",
            initialRows: 15,
            columns: [
              { label: "Process Point", key: "processPoint" },
              { label: "Planned Measurement", key: "measurement" },
              { label: "Frequency", key: "frequency" },
              { label: "Performed by", key: "performedBy" },
              { label: "Acceptance Criteria", key: "criteria" },
              { label: "Work Instruction", key: "instruction" },
              { label: "Record of Results", key: "results" },
              { label: "Quality Objectives", key: "objectives" }
            ]
          },
          {
            type: "f45-instruction-note",
            name: "footerNote"
          }
        ]
      }
    ]
  };