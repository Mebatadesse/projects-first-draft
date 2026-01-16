export const INTERNAL_QUALITY_AUDIT = {
    id: 'FORM_17',
    sections: [
      {
        // Section 1: Top Audit Details (Items 1-7)
        sectionId: "audit_details_top",
        rows: [
          { type: "audit-details-row", name: "auditee", label: "1. AUDITEE:" },
          { type: "audit-details-row", name: "auditNumber", label: "2. AUDIT NUMBER:" },
          { type: "audit-details-row", name: "dateOfAudit", label: "3. DATE OF AUDIT:", inputType: "date" },
          { type: "audit-details-row", name: "auditors", label: "4. AUDITORS:" },
          { type: "audit-details-row", name: "standard", label: "5. STANDARD:" },
          { type: "audit-details-row", name: "objectives", label: "6. OBJECTIVES:", isTextarea: true },
          { type: "audit-details-row", name: "scope", label: "7. SCOPE:", isTextarea: true }
        ]
      },
      {
        // Section 2: The Audit Plan Table (Item 8)
        sectionId: "audit_plan_main",
        rows: [
          {
            type: "audit-plan-table",
            name: "auditPlanEntries",
            // This ensures "8. AUDIT PLAN" is rendered as the header for this block
            label: "8. AUDIT PLAN", 
            headers: [
              "Place",
              "Person to be contacted",
              "Date and Time",
              "Auditor(s)"
            ]
          }
        ]
      }
    ]
  };