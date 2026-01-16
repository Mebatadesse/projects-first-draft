export const DOC_RECORDS_INDEX = {
    formId: "masterRecordIndex",
    sections: [
      {
        rows: [
          {
            type: "record-header",
            fields: [
              { am: "የስራ ክፍል ስም", en: "Name of Department", key: "departmentName" }
            ]
          },
          {
            type: "record-grid",
            name: "recordTable",
            initialRows: 6
          }
        ]
      }
    ]
  };