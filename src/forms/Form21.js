export const NC_CLEARANCE = {
    id: 'FORM_21',
    sections: [
      {
        sectionId: "nc_clearance_log",
        rows: [
          {
            type: "dynamic-table-row",
            name: "nc_clearance_items",
            label: "Non-Conformity Clearance Tracking",
            headers: [
              "S/N", 
              "Date", 
              "NC No.", 
              "Dept/ Service", 
              "NC Description", 
              "Root Cause Start Date", 
              "Root Cause Finish Date", 
              "Management Decision", 
              "Result", 
              "Date Closed"
            ],
            columnConfigs: [
              { name: "sn", type: "text", width: "40px" },
              { name: "date", type: "date", width: "120px" },
              { name: "ncNo", type: "text", width: "80px" },
              { name: "deptService", type: "text", width: "120px" },
              { name: "ncDescription", type: "textarea", width: "200px" },
              { name: "rootCauseStart", type: "date", width: "120px" },
              { name: "rootCauseFinish", type: "date", width: "120px" },
              { name: "mgmtDecision", type: "textarea", width: "180px" },
              { name: "result", type: "text", width: "100px" },
              { name: "dateClosed", type: "date", width: "120px" }
            ]
          }
        ]
      }
    ]
  };