export const QMS_MONITORING = {
    formId: "form33",
    sections: [
      {
        sectionTitle: "QMS MEASURING MONITORING AND ANALYSIS TABLE",
        rows: [
          {
            type: "qms-analysis-table",
            name: "qmsMetrics",
            fields: [
              "processPoint", 
              "plannedMeasurement", 
              "frequency", 
              "performedBy", 
              "analyzedBy", 
              "methodology", 
              "documentation", 
              "objectives"
            ],
            headers: [
              "Process Point", 
              "Planned Measurement", 
              "Frequency", 
              "Performed by", 
              "Analyzed by", 
              "Analysis Methodology", 
              "Documentation", 
              "Quality Objectives"
            ]
          }
        ]
      }
    ]
  };