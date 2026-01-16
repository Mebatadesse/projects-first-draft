export const INTERNAL_AUDIT_REPORT = {
    id: 'FORM_18',
    sections: [
      {
        sectionId: "audit_report_main",
        rows: [
          { type: "audit-details-row", name: "auditee", label: "1. Auditee:" },
          { type: "audit-details-row", name: "auditProcess", label: "2 Audit process :" },
          { type: "audit-details-row", name: "shortDescription", label: "3. Short Description of the audit:", isTextarea: true },
          { type: "audit-details-row", name: "dateConducted", label: "4. Date Audit conducted:", inputType: "date" },
          { type: "audit-details-row", name: "objectives", label: "5. Objective(s) of the audit:", isTextarea: true },
          { type: "audit-details-row", name: "scope", label: "6 Scope of the audit:", isTextarea: true },
          { type: "audit-details-row", name: "documentsUsed", label: "7. Documents used:", isTextarea: true },
          { type: "audit-details-row", name: "auditPlanRef", label: "8. Audit Plan:" },
          { type: "audit-details-row", label: "9 Findings:" },
          { type: "audit-details-row", name: "strength", label: "9.1 Strength:", isTextarea: true },
          { type: "audit-details-row", name: "improvements", label: "9.2 Potential for Improvements:", isTextarea: true },
          { type: "audit-details-row", name: "nonConformities", label: "9.3 Agreed non-conformities:", isTextarea: true },
          { type: "audit-details-row", name: "isoRequirements", label: "10. Excluded requirements of ISO 9001:2008:" },
          { type: "audit-details-row", name: "conclusion", label: "11. Conclusion:", isTextarea: true }
        ]
      },
      {
        sectionId: "audit_report_footer",
        rows: [
          {
            type: "footer-row",
            cells: [
              { label: "Lead Auditor Name:", name: "leadAuditorName", type: "text" },
              { label: "Signature:", name: "leadSignature", type: "text" },
              { label: "Date:", name: "reportDate", type: "date" }
            ]
          }
        ]
      }
    ]
  };