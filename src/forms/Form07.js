export const ACCESS_AUTHORIZATION = {
    sections: [
      {
        rows: [
          {
            type: "grid-row",
            cells: [
              { label: "Company Name:", name: "companyName", type: "text", placeholder: "Enter company name" },
              { label: "Requester Name:", name: "requesterName", type: "text", placeholder: "Enter requester name" }
            ]
          },
          {
            type: "grid-row",
            cells: [
              { label: "Department:", name: "department", type: "text", placeholder: "Enter department" },
              { label: "Purpose of Access:", name: "purposeAccess", type: "textarea", placeholder: "Enter purpose" }
            ]
          },
          {
            type: "auth-table",
            name: "authorizationTable",
            headers: ["S. N", "Access Controlled Records", "Reasons for Access Controlled", "Location", "Authorized Persons"],
            rowCount: 5
          }
        ]
      }
    ]
  };