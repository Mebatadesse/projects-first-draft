export const FILE_CODING = {
    formId: "form28",
    sections: [
      {
        sectionTitle: "File Spine Label / የፋይል ጀርባ መለያ",
        rows: [
          {
            type: "file-spine-layout",
            name: "fileSpine",
            segments: [
              { 
                id: "category", 
                label: "The First Level Category", 
                subLabel: "Directorates/Centre/Service", 
                placeholder: "INSA",
                fontSize: "28px" 
              },
              { 
                id: "classification", 
                label: "The Second Level Category", 
                subLabel: "Records Classification Code", 
                placeholder: "01",
                fontSize: "28px" 
              },
              { 
                id: "serial", 
                label: "File Serial Number", 
                subLabel: "Unique Number for Each File", 
                placeholder: "001",
                fontSize: "28px" 
              },
              { 
                id: "year", 
                label: "Calendar Year the File Created", 
                subLabel: "", 
                placeholder: "Year",
                fontSize: "20px" 
              }
            ]
          }
        ]
      }
    ]
  };