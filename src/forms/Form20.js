export const ROOT_CAUSE_ANALYSIS = {
    id: 'FORM_20',
    sections: [
      {
        sectionId: "five_whys_instruction",
        rows: [
          { 
            type: "instruction-block", 
            title: "Instruction:",
            content: [
              "1. Define the Non-conformity: Start by clearly stating the specific issue you're trying to solve.",
              "2. Ask \"Why\" Five Times (or less): Begin with the problem statement and ask \"Why\" this problem happened.",
              "   ◦ Write down the answer clearly below the problem statement.",
              "   ◦ Based on the answer to the first \"Why,\" ask another \"Why\" question about that answer.",
              "   ◦ Continue asking \"Why\" and recording the answers until you reach the root cause.",
              "3. Identify the Root Cause: The root cause should be the underlying reason for the problem, not just a symptom."
            ]
          }
        ]
      },
      {
        sectionId: "five_whys_main",
        rows: [
          { type: "instruction", label: "5 Whys Technique" },
          { type: "audit-details-row", name: "nonConformityDefinition", label: "Non-Conformity:", isTextarea: true },
          // Repeating pairs for the 5 Whys analysis
          { type: "why-because-pair", number: 1, whyName: "why1", becauseName: "because1" },
          { type: "why-because-pair", number: 2, whyName: "why2", becauseName: "because2" },
          { type: "why-because-pair", number: 3, whyName: "why3", becauseName: "because3" },
          { type: "why-because-pair", number: 4, whyName: "why4", becauseName: "because4" },
          { type: "why-because-pair", number: 5, whyName: "why5", becauseName: "because5" }
        ]
      }
    ]
  };