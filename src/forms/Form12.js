export const MASTER_LIST_DOC = {
    id: 'FORM_12',
    title: 'APPROVED DOCUMENT REGISTER',
    sections: [
      {
        rows: [
          {
            type: "doc-register-table",
            name: "approvedDocs", // This is the key used in formData
            headers: [
              "S. N", 
              "Document Title", 
              "Document Number", 
              "Issue Number", 
              "Directorate", 
              "Type", 
              "Remark"
            ]
          }
        ]
      }
    ]
  };