export const NON_CONFORMANCE_REPORT = {
    id: 'FORM_19',
    sections: [
      {
        sectionId: "ncr_header_top",
        rows: [
          {
            // Handles the split top box (1. Date on left, 2 & 3 on right)
            type: "ncr-header-split",
            left: { label: "1. Date audit conducted:", name: "dateConducted", type: "date" },
            rightTop: { label: "2. Audit Ref. No.:", name: "auditRefNo", type: "text" },
            rightBottom: { label: "3. NCR No.:", name: "ncrNo", type: "text" }
          }
        ]
      },
      {
        sectionId: "ncr_auditors_section",
        rows: [
          {
            // Section 4: Auditor Table
            type: "ncr-auditor-table",
            label: "4. Auditor(s)",
            name: "auditorsList",
            headers: ["Name", "Signature"],
            // The date on the right is a single field spanning the height of the auditor table
            sideField: { label: "Date the NCR issued to the Auditee:", name: "dateIssuedToAuditee", type: "date" }
          }
        ]
      },
      {
        sectionId: "ncr_details",
        rows: [
          { type: "audit-details-row", name: "auditee", label: "5. Auditee:" },
          { type: "audit-details-row", name: "location", label: "6. Location:" },
          { type: "audit-details-row", name: "ncrDescription", label: "7. Description of the non-conformity:", isTextarea: true },
          { type: "audit-details-row", name: "objectiveEvidence", label: "8. Objective evidence for the non-conformity:", isTextarea: true },
          { type: "audit-details-row", name: "isoRequirement", label: "9. The relevant ISO 9001 standard requirement/Quality Manual/Procedure/Work Instruction:", isTextarea: true }
        ]
      },
      {
        sectionId: "ncr_agreement",
        rows: [
          { type: "instruction", label: "10. The Auditee has understood and agreed on this NCR." },
          {
            type: "footer-row",
            cells: [
              { label: "Name:", name: "auditeeAgreeName", type: "text" },
              { label: "Signature:", name: "auditeeAgreeSig", type: "text" },
              { label: "Date:", name: "auditeeAgreeDate", type: "date" }
            ]
          }
        ]
      },
      {
        sectionId: "ncr_corrective_actions",
        rows: [
          {
            // Section 11: Action Plan Table
            type: "ncr-actions-table",
            label: "11. Corrective action(s) recommended by the Auditee and date of realization",
            name: "correctiveActions",
            headers: ["Corrective action(s)", "Date of realization"]
          }
        ]
      }
    ]
  };