export const DISCIPLINARY_CHARGE = {
    id: 'DISCIPLINARY_CHARGE',
    title: 'የዲስፕሊን ክስ ማቅረቢያ ቅፅ / DISCIPLINARY CHARGE FORM',
    pages: [
      {
        pageNumber: 1,
        sectionTitle: "INFORMATION OF THE COMPLAINING BODY",
        fields: {
          casePresentedFor: "", // Radio: Yes/No
          applicantName: "",
          date: "",
          subjectOfComplaint: ""
        }
      },
      {
        pageNumber: 2, sectionTitle: "COMPLAINT DETAILS", fields: {
          accusedEmployee: {
            name: "",
            position: "",
            idNo: ""
          },
          disciplinaryOffenseDetails: "" // Textarea for date, location, and circumstances
        }
      },
      {
        pageNumber: 3,
        sectionTitle: "EVIDENCE AND WITNESSES",
        fields: {
          evidences: [""], // Dynamic list of evidence
          witnesses: [""]  // Dynamic list of witness names
        }
      },
      {
        pageNumber: 4,
        sectionTitle: "CONCLUDING REQUEST",
        fields: {
          concludingRequest: "", // Textarea for requested remedy
          complainantSignature: "",
          submissionDate: ""
        }
      }
    ]
  };