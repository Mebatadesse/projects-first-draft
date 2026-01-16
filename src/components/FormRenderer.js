import React from 'react';
import './FormRenderer.css';

const FormRenderer = ({ formDefinition, formData = {}, setFormData }) => {
  if (!formDefinition || !formDefinition.sections) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggleMark = (name, label) => {
    setFormData(prev => ({
      ...prev,
      new_doc: "", 
      doc_change: "", 
      ext_doc: "",
      [name]: "✓",
      activeGridLabel: `For ${label.replace(':', '')}:`
    }));
  };

  const addRow = (tableName) => {
    const currentRows = formData[tableName] || [];
    setFormData(prev => ({
      ...prev,
      [tableName]: [...currentRows, { docTitle: "", docNo: "" }]
    }));
  };

  const updateDynamicRow = (tableName, index, field, value) => {
    const updatedRows = [...(formData[tableName] || [])];
    if (updatedRows[index]) {
      updatedRows[index][field] = value;
      setFormData(prev => ({ ...prev, [tableName]: updatedRows }));
    }
  };

  const updateScheduleCell = (tableName, timeLabel, field, value) => {
    setFormData(prev => ({
      ...prev,
      [tableName]: {
        ...(prev[tableName] || {}),
        [`${timeLabel}_${field}`]: value
      }
    }));
  };

  const addLogRow = (tableName) => {
    const currentRows = formData[tableName] || Array.from({ length: 5 }, () => ({}));
    setFormData(prev => ({
      ...prev,
      [tableName]: [...currentRows, {}]
    }));
  };

  const updateLogRow = (tableName, index, field, value) => {
    const currentRows = [...(formData[tableName] || Array.from({ length: 5 }, () => ({})))];
    currentRows[index] = { ...currentRows[index], [field]: value };
    setFormData(prev => ({ ...prev, [tableName]: currentRows }));
  };

  const removeLogRow = (tableName, index) => {
    const currentRows = formData[tableName] || Array.from({ length: 5 }, () => ({}));
    if (currentRows.length <= 1) return; 
    const updatedRows = currentRows.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, [tableName]: updatedRows }));
  };

  return (
    <div className="insa-document-body">
      {formDefinition.sections.map((section, sIdx) => (
        <div key={sIdx} className="insa-section-container">
          {section.sectionTitle && <div className="insa-section-header">{section.sectionTitle}</div>}
          
          {section.rows.map((row, rIdx) => {
            // --- NEW: Form 08 Closed File Layout ---
            if (row.type === 'closed-file-layout') {
              return (
                <div key={rIdx} className="insa-closed-file-container">
                  <div className="insa-closed-main-title">{row.titleAmharic}</div>
                  <div className="insa-closed-sub-title">{row.titleEnglish}</div>
                  
                  <div className="insa-closed-file-no-box">
                    <label>የፋይል ቁጥር / File Number</label>
                    <input type="text" name="fileNumber" value={formData.fileNumber || ""} onChange={handleChange} className="insa-dotted-input-centered" />
                  </div>

                  <div className="insa-closed-warning">
                    <div className="insa-warn-am">{row.warningAmharic}</div>
                    <div className="insa-warn-en">{row.warningEnglish}</div>
                  </div>

                  {row.fields.map((f, fIdx) => (
                    <React.Fragment key={fIdx}>
                      <div className="insa-closed-field-row">
                        <label className="insa-closed-field-label">{f.label}</label>
                        {f.type === 'textarea' ? (
                          <textarea name={f.name} value={formData[f.name] || ""} onChange={handleChange} className="insa-dotted-textarea" rows="4" />
                        ) : (
                          <input type={f.type} name={f.name} value={formData[f.name] || ""} onChange={handleChange} className="insa-dotted-input" />
                        )}
                      </div>
                      {fIdx < row.fields.length - 1 && <div className="blank-line"></div>}
                    </React.Fragment>
                  ))}

                  <div className="insa-closed-footer">
                    {row.footer.map((ft, ftIdx) => (
                      <div key={ftIdx} className="insa-footer-sig-block">
                        <label>{ft.label}</label>
                        <input type="text" name={ft.name} value={formData[ft.name] || ""} onChange={handleChange} className="insa-line-input-footer" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            if (row.type === 'instruction') {
              return <div key={rIdx} className="insa-instruction-row">{row.label}</div>;
            }

            if (row.type === 'instruction-inline') {
              return (
                <div key={rIdx} className="insa-instruction-inline">
                  <span>{row.label}</span>
                  <input type="text" className="insa-inline-input" name={row.name} value={formData[row.name] || ""} onChange={handleChange} />
                  <span>{row.suffix}</span>
                </div>
              );
            }

            if (row.type === 'marker-group') {
              return (
                <div key={rIdx} className="insa-marker-row">
                  {row.options.map((opt, oIdx) => (
                    <div key={oIdx} className="insa-marker-item" onClick={() => handleToggleMark(opt.name, opt.label)}>
                      <span>{opt.label}</span>
                      <div className="insa-checkbox-box">{formData[opt.name] === "✓" ? "✓" : ""}</div>
                    </div>
                  ))}
                </div>
              );
            }

            if (row.type === 'dynamic-table') {
              const tableData = formData[row.name] || row.rows || [];
              return (
                <div key={rIdx} className="insa-dynamic-table-container">
                  <table className="insa-dynamic-table">
                    <thead>
                      <tr>{row.headers.map((h, i) => (<th key={i} className={i === 0 ? "col-title" : i === 1 ? "col-no" : "col-del"}>{h}</th>))}</tr>
                    </thead>
                    <tbody>
                      {tableData.map((dRow, dIdx) => (
                        <tr key={dIdx}>
                          <td><input value={formData[row.name]?.[dIdx]?.docTitle || ""} onChange={(e) => updateDynamicRow(row.name, dIdx, 'docTitle', e.target.value)} /></td>
                          <td><input value={formData[row.name]?.[dIdx]?.docNo || ""} onChange={(e) => updateDynamicRow(row.name, dIdx, 'docNo', e.target.value)} /></td>
                          <td className="insa-delete-btn" onClick={() => {
                            const updatedRows = tableData.filter((_, i) => i !== dIdx);
                            setFormData(prev => ({ ...prev, [row.name]: updatedRows }));
                          }}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="insa-add-button" onClick={() => addRow(row.name)}>{row.addButtonLabel}</button>
                </div>
              );
            }

            if (row.type === 'schedule-table') {
              return (
                <div key={rIdx} className="insa-schedule-wrapper">
                  <table className="insa-schedule-table">
                    <thead>
                      <tr>{row.headers.map((h, i) => (<th key={i}><div className="insa-header-amharic">{h.primary}</div><div className="insa-header-english">{h.secondary}</div></th>))}</tr>
                    </thead>
                    <tbody>
                      {row.blocks.map((block, bIdx) => (
                        <tr key={bIdx} className={block.isStatic ? "insa-row-static" : "insa-row-input"}>
                          <td className="insa-col-schedule-title">
                            {block.isStatic ? <div>{block.label}</div> : <input type="text" value={formData[row.name]?.[`${block.time}_title`] || ""} onChange={(e) => updateScheduleCell(row.name, block.time, 'title', e.target.value)} />}
                          </td>
                          <td className="insa-col-schedule-time">
                            {block.dayLabel && <div className="insa-day-header">{block.dayLabel}</div>}
                            <div dangerouslySetInnerHTML={{ __html: block.time }} />
                          </td>
                          <td className="insa-col-schedule-facilitator">
                            {block.isStatic ? <div>{block.label.split(' / ')[1]}</div> : <input type="text" value={formData[row.name]?.[`${block.time}_fac`] || ""} onChange={(e) => updateScheduleCell(row.name, block.time, 'fac', e.target.value)} />}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }

            if (row.type === 'log-table') {
              const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));
              return (
                <div key={rIdx} className="insa-log-table-wrapper">
                  <table className="insa-log-table">
                    <thead>
                      <tr>
                        {row.headers.map((h, i) => (<th key={i}><div className="insa-header-amharic">{h.primary}</div><div className="insa-header-english">{h.secondary}</div></th>))}
                        <th style={{width: '40px'}}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td><input type="text" value={rowData.fileNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'fileNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.deliveredTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'deliveredTo', e.target.value)} /></td>
                          <td><input type="date" value={rowData.date || ""} onChange={(e) => updateLogRow(row.name, idx, 'date', e.target.value)} /></td>
                          <td><input type="text" value={rowData.signature || ""} onChange={(e) => updateLogRow(row.name, idx, 'signature', e.target.value)} /></td>
                          <td><input type="text" value={rowData.issuedBy || ""} onChange={(e) => updateLogRow(row.name, idx, 'issuedBy', e.target.value)} /></td>
                          <td><input type="date" value={rowData.returnedDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'returnedDate', e.target.value)} /></td>
                          <td><input type="text" value={rowData.remarks || ""} onChange={(e) => updateLogRow(row.name, idx, 'remarks', e.target.value)} /></td>
                          <td className="insa-delete-btn" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="insa-add-button" onClick={() => addLogRow(row.name)}>+ Add New Row</button>
                </div>
              );
            }

            if (row.type === 'records-table') {
              const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));
              return (
                <div key={rIdx} className="insa-records-table-wrapper">
                  <table className="insa-records-table">
                    <thead><tr>{row.headers.map((h, i) => (<th key={i}>{h}</th>))}</tr></thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><input type="text" value={rowData.regNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'regNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.encl || ""} onChange={(e) => updateLogRow(row.name, idx, 'encl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.source || ""} onChange={(e) => updateLogRow(row.name, idx, 'source', e.target.value)} /></td>
                          <td><input type="text" value={rowData.title || ""} onChange={(e) => updateLogRow(row.name, idx, 'title', e.target.value)} /></td>
                          <td><input type="date" value={rowData.dateRec || ""} onChange={(e) => updateLogRow(row.name, idx, 'dateRec', e.target.value)} /></td>
                          <td><input type="text" value={rowData.refTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'refTo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.fileNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'fileNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.regBy || ""} onChange={(e) => updateLogRow(row.name, idx, 'regBy', e.target.value)} /></td>
                          <td><input type="text" value={rowData.impl || ""} onChange={(e) => updateLogRow(row.name, idx, 'impl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.sign || ""} onChange={(e) => updateLogRow(row.name, idx, 'sign', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">Update rows</span>
                  </div>
                </div>
              );
            }

            if (row.type === 'auth-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-auth-table-wrapper">
                  <table className="insa-auth-table">
                    <thead><tr>{row.headers.map((h, i) => (<th key={i} className={`auth-col-${i}`}>{h}</th>))}</tr></thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td className="auth-sn">{idx + 1}</td>
                          <td><input type="text" value={rowData.records || ""} onChange={(e) => updateLogRow(row.name, idx, 'records', e.target.value)} /></td>
                          <td><input type="text" value={rowData.reasons || ""} onChange={(e) => updateLogRow(row.name, idx, 'reasons', e.target.value)} /></td>
                          <td><input type="text" value={rowData.location || ""} onChange={(e) => updateLogRow(row.name, idx, 'location', e.target.value)} /></td>
                          <td><input type="text" value={rowData.persons || ""} onChange={(e) => updateLogRow(row.name, idx, 'persons', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">UPDATE ROWS</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 12 - Approved Document Register Table --- */
            if (row.type === 'doc-register-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-doc-register-wrapper">
                  <table className="insa-doc-register-table">
                    <thead>
                      <tr>
                        {row.headers.map((h, i) => (<th key={i}>{h}</th>))}
                        <th className="insa-no-print" style={{width: '30px'}}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td style={{width: '50px'}}><input type="text" value={rowData.sn || ""} onChange={(e) => updateLogRow(row.name, idx, 'sn', e.target.value)} /></td>
                          <td><input type="text" value={rowData.docTitle || ""} onChange={(e) => updateLogRow(row.name, idx, 'docTitle', e.target.value)} /></td>
                          <td><input type="text" value={rowData.docNumber || ""} onChange={(e) => updateLogRow(row.name, idx, 'docNumber', e.target.value)} /></td>
                          <td><input type="text" value={rowData.issueNumber || ""} onChange={(e) => updateLogRow(row.name, idx, 'issueNumber', e.target.value)} /></td>
                          <td><input type="text" value={rowData.directorate || ""} onChange={(e) => updateLogRow(row.name, idx, 'directorate', e.target.value)} /></td>
                          <td><input type="text" value={rowData.type || ""} onChange={(e) => updateLogRow(row.name, idx, 'type', e.target.value)} /></td>
                          <td><input type="text" value={rowData.remark || ""} onChange={(e) => updateLogRow(row.name, idx, 'remark', e.target.value)} /></td>
                          <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <span className="insa-control-label">Add Row</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 15 - Planner Table --- */
            if (row.type === 'planner-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-planner-wrapper">
                  <table className="insa-planner-table">
                    <thead>
                      <tr>
                        <th rowSpan="2">Actual/Potential Non-conformities</th>
                        <th rowSpan="2">NCR No. (if applicable)</th>
                        <th rowSpan="2">Root Causes</th>
                        <th rowSpan="2">Actions to be taken</th>
                        <th rowSpan="2">Specific Date of Realization</th>
                        <th rowSpan="2">Follow-up Date(s)</th>
                        <th rowSpan="2">Responsibility</th>
                        <th colSpan="2">Corrective Action Status</th>
                        <th className="insa-no-print" rowSpan="2" style={{width: '30px'}}></th>
                      </tr>
                      <tr>
                        <th>Closed</th>
                        <th>Not Closed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><textarea value={rowData.nonConformity || ""} onChange={(e) => updateLogRow(row.name, idx, 'nonConformity', e.target.value)} rows="2" /></td>
                          <td><input type="text" value={rowData.ncrNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'ncrNo', e.target.value)} /></td>
                          <td><textarea value={rowData.rootCauses || ""} onChange={(e) => updateLogRow(row.name, idx, 'rootCauses', e.target.value)} rows="2" /></td>
                          <td><textarea value={rowData.actions || ""} onChange={(e) => updateLogRow(row.name, idx, 'actions', e.target.value)} rows="2" /></td>
                          <td><input type="date" value={rowData.realizationDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'realizationDate', e.target.value)} /></td>
                          <td><input type="text" value={rowData.followUp || ""} onChange={(e) => updateLogRow(row.name, idx, 'followUp', e.target.value)} /></td>
                          <td><input type="text" value={rowData.responsibility || ""} onChange={(e) => updateLogRow(row.name, idx, 'responsibility', e.target.value)} /></td>
                          <td className="insa-col-check"><input type="checkbox" checked={rowData.isClosed || false} onChange={(e) => updateLogRow(row.name, idx, 'isClosed', e.target.checked)} /></td>
                          <td className="insa-col-check"><input type="checkbox" checked={rowData.isNotClosed || false} onChange={(e) => updateLogRow(row.name, idx, 'isNotClosed', e.target.checked)} /></td>
                          <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <span className="insa-control-label">Add Row</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 16 - Annual Plan Table --- */
            if (row.type === 'annual-plan-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
              return (
                <div key={rIdx} className="insa-annual-plan-wrapper">
                  <table className="insa-annual-plan-table">
                    <thead>
                      <tr>
                        <th colSpan="2" rowSpan="2" className="insa-plan-corner-header">
                          <div className="insa-plan-sn-header">S.N.</div>
                          <div className="insa-plan-service-header">Directorate/Service</div>
                        </th>
                        <th colSpan="12" className="insa-plan-year-header">
                          Year: <input type="text" name="planYear" value={formData.planYear || ""} onChange={handleChange} className="insa-plan-year-input" />
                        </th>
                      </tr>
                      <tr>
                        {months.map(m => <th key={m} className="insa-month-col">{m}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td className="insa-sn-cell">{idx + 1}</td>
                          <td><input type="text" value={rowData.service || ""} onChange={(e) => updateLogRow(row.name, idx, 'service', e.target.value)} /></td>
                          {months.map(m => (
                            <td key={m}><input type="text" value={rowData[m.toLowerCase()] || ""} onChange={(e) => updateLogRow(row.name, idx, m.toLowerCase(), e.target.value)} /></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">Update rows</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 17 - Audit Details Row --- */
            if (row.type === 'audit-details-row') {
              return (
                <div key={rIdx} className="insa-table-row">
                  <div className="insa-side-label" style={{ width: '250px', borderRight: '1.5px solid black' }}>{row.label}</div>
                  <div className="insa-table-cell" style={{ padding: '0' }}>
                    {row.isTextarea ? (
                      <textarea name={row.name} value={formData[row.name] || ""} onChange={handleChange} style={{ height: '60px', padding: '10px' }} />
                    ) : (
                      <input type={row.inputType || "text"} name={row.name} value={formData[row.name] || ""} onChange={handleChange} style={{ height: '100%', padding: '0 10px' }} />
                    )}
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 17 - Audit Plan Table with Footer --- */
            if (row.type === 'audit-plan-table') {
              const tableData = formData[row.name] || Array.from({ length: 4 }, () => ({}));
              return (
                <div key={rIdx} style={{ marginTop: '20px' }}>
                  <div className="insa-instruction-row" style={{ fontWeight: 'bold', padding: '10px 0' }}>8. AUDIT PLAN</div>
                  <table className="insa-dynamic-table">
                    <thead>
                      <tr>{row.headers.map((h, i) => (<th key={i} style={{ width: '25%' }}>{h}</th>))}</tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><input type="text" value={rowData.place || ""} onChange={(e) => updateLogRow(row.name, idx, 'place', e.target.value)} style={{ height: '60px' }} /></td>
                          <td><input type="text" value={rowData.contact || ""} onChange={(e) => updateLogRow(row.name, idx, 'contact', e.target.value)} /></td>
                          <td><input type="text" value={rowData.dateTime || ""} onChange={(e) => updateLogRow(row.name, idx, 'dateTime', e.target.value)} /></td>
                          <td><input type="text" value={rowData.auditors || ""} onChange={(e) => updateLogRow(row.name, idx, 'auditors', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls insa-no-print">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">Update Audit Rows</span>
                  </div>

                  {/* Footer Logic integrated within the table block for Form 17 */}
                  <div className="insa-table-row" style={{ marginTop: '30px', border: '1.5px solid black' }}>
                    <div className="insa-table-cell" style={{ flex: 2, borderRight: '1.5px solid black' }}>
                      <label className="insa-cell-label">Lead Auditor's Name:</label>
                      <input type="text" name="leadAuditor" value={formData.leadAuditor || ""} onChange={handleChange} style={{ borderBottom: '1px solid black !important', width: '90%', marginTop: '10px' }} />
                    </div>
                    <div className="insa-table-cell" style={{ flex: 1.5, borderRight: '1.5px solid black' }}>
                      <label className="insa-cell-label">Signature:</label>
                      <input type="text" name="leadSig" value={formData.leadSig || ""} onChange={handleChange} style={{ borderBottom: '1px solid black !important', width: '90%', marginTop: '10px' }} />
                    </div>
                    <div className="insa-table-cell" style={{ flex: 1 }}>
                      <label className="insa-cell-label">Date:</label>
                      <input type="date" name="leadDate" value={formData.leadDate || ""} onChange={handleChange} style={{ marginTop: '10px' }} />
                    </div>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 19 - NCR Header Split (Items 1, 2, 3) --- */
if (row.type === 'ncr-header-split') {
  return (
    <div key={rIdx} className="insa-ncr-header-container">
      <div className="insa-ncr-left">
        <label className="insa-cell-label">{row.left.label}</label>
        <input type="date" name={row.left.name} value={formData[row.left.name] || ""} onChange={handleChange} className="insa-ncr-input" />
      </div>
      <div className="insa-ncr-right">
        <div className="insa-ncr-right-top">
          <label className="insa-cell-label">{row.rightTop.label}</label>
          <input type="text" name={row.rightTop.name} value={formData[row.rightTop.name] || ""} onChange={handleChange} className="insa-ncr-input" />
        </div>
        <div className="insa-ncr-right-bottom">
          <label className="insa-cell-label">{row.rightBottom.label}</label>
          <input type="text" name={row.rightBottom.name} value={formData[row.rightBottom.name] || ""} onChange={handleChange} className="insa-ncr-input" />
        </div>
      </div>
    </div>
  );
}

/* --- ADDED: Form 19 - NCR Auditor Table (Item 4) --- */
if (row.type === 'ncr-auditor-table') {
  const tableData = formData[row.name] || Array.from({ length: 3 }, () => ({}));
  return (
    <div key={rIdx} className="insa-ncr-auditor-wrapper">
      <div className="insa-ncr-auditor-label-bar">{row.label}</div>
      <div className="insa-ncr-auditor-grid">
        <table className="insa-auditor-table-main">
          <thead>
            <tr>
              <th>Name</th>
              <th>Signature</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((d, i) => (
              <tr key={i}>
                <td><input type="text" value={d.name || ""} onChange={(e) => updateLogRow(row.name, i, 'name', e.target.value)} /></td>
                <td><input type="text" value={d.sig || ""} onChange={(e) => updateLogRow(row.name, i, 'sig', e.target.value)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="insa-ncr-date-sidebox">
          <label>{row.sideField.label}</label>
          <input type="date" name={row.sideField.name} value={formData[row.sideField.name] || ""} onChange={handleChange} />
        </div>
      </div>
    </div>
  );
}

/* --- ADDED: Form 19 - Corrective Actions Table (Item 11) --- */
if (row.type === 'ncr-actions-table') {
  const tableData = formData[row.name] || Array.from({ length: 4 }, () => ({}));
  return (
    <div key={rIdx} className="insa-ncr-actions-container">
      <div className="insa-actions-header">{row.label}</div>
      <table className="insa-ncr-table">
        <thead>
          <tr>
            <th style={{ width: '65%' }}>Corrective action(s)</th>
            <th style={{ width: '30%' }}>Date of realization</th>
            <th className="insa-no-print" style={{ width: '5%' }}></th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((d, i) => (
            <tr key={i}>
              <td><input type="text" value={d.action || ""} onChange={(e) => updateLogRow(row.name, i, 'action', e.target.value)} /></td>
              <td><input type="date" value={d.date || ""} onChange={(e) => updateLogRow(row.name, i, 'date', e.target.value)} /></td>
              <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, i)}>✕</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <span className="insa-control-label">Add Corrective Action</span>
      </div>
    </div>
  );
}
            
            /* --- ADDED: Form 20 - Instruction Block (Grey Box) --- */
if (row.type === 'instruction-block') {
  return (
    <div key={rIdx} className="insa-form20-instruction-container">
      <h4 className="insa-form20-instruction-title">{row.title}</h4>
      <div className="insa-form20-instruction-list">
        {row.content.map((line, lIdx) => (
          <div 
            key={lIdx} 
            className={`insa-form20-instruction-line ${line.startsWith('   ◦') ? 'insa-indent' : ''}`}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- ADDED: Form 20 - Why-Because Pair --- */
if (row.type === 'why-because-pair') {
  return (
    <div key={rIdx} className="insa-form20-pair-wrapper">
      {/* Why Line */}
      <div className="insa-form20-row">
        <span className="insa-form20-label">{row.number}. Why:</span>
        <input 
          type="text" 
          name={row.whyName} 
          className="insa-form20-underline-input"
          value={formData[row.whyName] || ""} 
          onChange={handleChange}
        />
        <span className="insa-form20-question-mark">?</span>
      </div>

      {/* Because Line */}
      <div className="insa-form20-row">
        <span className="insa-form20-label">Because:</span>
        <input 
          type="text" 
          name={row.becauseName} 
          className="insa-form20-underline-input"
          value={formData[row.becauseName] || ""} 
          onChange={handleChange}
        />
      </div>
    </div>
  );
}

/* --- Form 21: NC Clearance Tracking Table Renderer --- */
if (row.type === 'dynamic-table-row' && row.name === 'nc_clearance_items') {
  // Ensure we have at least 1 row to start with if formData is empty
  const tableData = formData[row.name] || [{ sn: 1 }];

  return (
    <div key={rIdx} className="insa-f21-container">
      <table className="insa-f21-table">
        <thead>
          {/* Top Level Header with Grouping */}
          <tr>
            <th rowSpan="2" className="insa-f21-sn-col">S/N</th>
            <th rowSpan="2">Date</th>
            <th rowSpan="2">NC No.</th>
            <th rowSpan="2">Dept/ Service</th>
            <th rowSpan="2">NC Description</th>
            <th colSpan="2" className="insa-f21-grouped-header">Root Cause Investigation</th>
            <th rowSpan="2">Management Decision</th>
            <th rowSpan="2">Result</th>
            <th rowSpan="2">Date Closed</th>
            {/* Remove Button Column (Hidden in Print) */}
            <th rowSpan="2" className="insa-no-print insa-f21-action-col">Action</th>
          </tr>
          <tr>
            <th className="insa-f21-sub-header">Start Date</th>
            <th className="insa-f21-sub-header">Finish Date</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((d, i) => (
            <tr key={i}>
              <td><input type="text" value={d.sn || i + 1} onChange={(e) => updateLogRow(row.name, i, 'sn', e.target.value)} /></td>
              <td><input type="date" value={d.date || ""} onChange={(e) => updateLogRow(row.name, i, 'date', e.target.value)} /></td>
              <td><input type="text" value={d.ncNo || ""} onChange={(e) => updateLogRow(row.name, i, 'ncNo', e.target.value)} /></td>
              <td><input type="text" value={d.deptService || ""} onChange={(e) => updateLogRow(row.name, i, 'deptService', e.target.value)} /></td>
              <td><textarea value={d.ncDescription || ""} onChange={(e) => updateLogRow(row.name, i, 'ncDescription', e.target.value)} /></td>
              <td><input type="date" value={d.rootCauseStart || ""} onChange={(e) => updateLogRow(row.name, i, 'rootCauseStart', e.target.value)} /></td>
              <td><input type="date" value={d.rootCauseFinish || ""} onChange={(e) => updateLogRow(row.name, i, 'rootCauseFinish', e.target.value)} /></td>
              <td><textarea value={d.mgmtDecision || ""} onChange={(e) => updateLogRow(row.name, i, 'mgmtDecision', e.target.value)} /></td>
              <td><input type="text" value={d.result || ""} onChange={(e) => updateLogRow(row.name, i, 'result', e.target.value)} /></td>
              <td><input type="date" value={d.dateClosed || ""} onChange={(e) => updateLogRow(row.name, i, 'dateClosed', e.target.value)} /></td>
              <td className="insa-no-print">
                <button 
                  type="button" 
                  className="insa-remove-row-btn" 
                  onClick={() => removeLogRow(row.name, i)}
                  title="Remove row"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Add Row Button (Hidden in Print) */}
      <div className="insa-table-controls insa-no-print">
        <button 
          type="button" 
          className="insa-add-row-btn" 
          onClick={() => addLogRow(row.name)}
        >
          + Add
        </button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 23 - Complaint Log Table --- */
if (row.type === 'complaint-log-table') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  return (
    <div key={rIdx} className="insa-complaint-wrapper">
      <table className="insa-complaint-table">
        <thead>
          <tr>
            <th rowSpan="2">ተ.ቁ</th>
            <th rowSpan="2">የቅሬታ አቅራቢው ተቋም</th>
            <th rowSpan="2">ቅሬታውን ያቀረበው ሰው ስም</th>
            <th colSpan="3">አድራሻ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት አገልግሎት/ምርት</th>
            <th rowSpan="2">የቀረበው ቅሬታ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት ቀን</th>
            <th rowSpan="2">መግለጫ</th>
            <th className="insa-no-print" rowSpan="2" style={{width: '40px'}}></th>
          </tr>
          <tr>
            <th>ከተማ</th>
            <th>ስልክ ቁጥር</th>
            <th>ኢሜይል</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.institution || ""} onChange={(e) => updateLogRow(row.name, idx, 'institution', e.target.value)} /></td>
              <td><input type="text" value={rowData.personName || ""} onChange={(e) => updateLogRow(row.name, idx, 'personName', e.target.value)} /></td>
              <td><input type="text" value={rowData.city || ""} onChange={(e) => updateLogRow(row.name, idx, 'city', e.target.value)} /></td>
              <td><input type="text" value={rowData.phone || ""} onChange={(e) => updateLogRow(row.name, idx, 'phone', e.target.value)} /></td>
              <td><input type="text" value={rowData.email || ""} onChange={(e) => updateLogRow(row.name, idx, 'email', e.target.value)} /></td>
              <td><input type="text" value={rowData.serviceProduct || ""} onChange={(e) => updateLogRow(row.name, idx, 'serviceProduct', e.target.value)} /></td>
              <td><textarea value={rowData.complaint || ""} onChange={(e) => updateLogRow(row.name, idx, 'complaint', e.target.value)} rows="1" /></td>
              <td><input type="date" value={rowData.date || ""} onChange={(e) => updateLogRow(row.name, idx, 'date', e.target.value)} /></td>
              <td><textarea value={rowData.remark || ""} onChange={(e) => updateLogRow(row.name, idx, 'remark', e.target.value)} rows="1" /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls">
      <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 24 - Standard Dotted Row (Items 1, 2, 4, 5, 6, 7) --- */
if (row.type === 'complaint-form-row') {
  return (
    <div key={rIdx} className="insa-complaint-form-row">
      <div className="insa-row-label-container">
        <span className="insa-row-num">{row.number}</span>
        <div className="insa-row-labels">
          <div className="insa-label-am">{row.labelAm}</div>
          <div className="insa-label-en">{row.labelEn}</div>
        </div>
      </div>
      <div className="insa-input-container">
        {row.isTextarea ? (
          <textarea 
            name={row.name} 
            value={formData[row.name] || ""} 
            onChange={handleChange} 
            className="insa-dotted-input"
            rows="2"
          />
        ) : (
          <input 
            type={row.inputType || "text"} 
            name={row.name} 
            value={formData[row.name] || ""} 
            onChange={handleChange} 
            className="insa-dotted-input" 
          />
        )}
      </div>
    </div>
  );
}

/* --- ADDED: Form 24 - Address Split Row (Item 3) --- */
if (row.type === 'complaint-address-row') {
  return (
    <div key={rIdx} className="insa-complaint-form-row">
      <div className="insa-row-label-container">
        <span className="insa-row-num">{row.number}</span>
      </div>
      <div className="insa-address-grid">
        {row.fields.map((field, fIdx) => (
          <div key={fIdx} className="insa-address-field">
            <div className="insa-address-labels">
              <span>{field.labelAm}</span>
              <input 
                type="text" 
                name={field.name} 
                value={formData[field.name] || ""} 
                onChange={handleChange} 
                className="insa-dotted-input" 
              />
            </div>
            <div className="insa-address-sublabel-en">{field.labelEn}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- ADDED: Form 25 - Complaint Handling Table --- */
if (row.type === 'complaint-handling-table') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  return (
    <div key={rIdx} className="insa-handling-log-wrapper">
      <table className="insa-handling-table">
        <thead>
          <tr>
            <th rowSpan="2">ተ.ቁ</th>
            <th rowSpan="2">ተቋም/የስራ ክፍል</th>
            <th rowSpan="2">የቅሬታ አቅራቢው ስም</th>
            <th colSpan="2">አድራሻ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት አገልግሎት/ምርት</th>
            <th rowSpan="2">የቀረበው ቅሬታ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት ቀን</th>
            <th rowSpan="2">ቅሬታውን በማጣራት የተሰጠ ውሳኔ</th>
            <th rowSpan="2">ውሳኔ የተሰጠበት ቀን</th>
            <th rowSpan="2">ምርመራ</th>
          </tr>
          <tr>
            <th>ከተማ</th>
            <th>ስልክ ቁጥር</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.dept || ""} onChange={(e) => updateLogRow(row.name, idx, 'dept', e.target.value)} /></td>
              <td><input type="text" value={rowData.name || ""} onChange={(e) => updateLogRow(row.name, idx, 'name', e.target.value)} /></td>
              <td><input type="text" value={rowData.city || ""} onChange={(e) => updateLogRow(row.name, idx, 'city', e.target.value)} /></td>
              <td><input type="text" value={rowData.phone || ""} onChange={(e) => updateLogRow(row.name, idx, 'phone', e.target.value)} /></td>
              <td><input type="text" value={rowData.service || ""} onChange={(e) => updateLogRow(row.name, idx, 'service', e.target.value)} /></td>
              <td><textarea value={rowData.complaint || ""} onChange={(e) => updateLogRow(row.name, idx, 'complaint', e.target.value)} rows="1" /></td>
              <td><input type="date" value={rowData.complaintDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'complaintDate', e.target.value)} /></td>
              <td><textarea value={rowData.decision || ""} onChange={(e) => updateLogRow(row.name, idx, 'decision', e.target.value)} rows="1" /></td>
              <td><input type="date" value={rowData.decisionDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'decisionDate', e.target.value)} /></td>
              <td><input type="text" value={rowData.investigation || ""} onChange={(e) => updateLogRow(row.name, idx, 'investigation', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 25 - Footer Verification --- */
if (row.type === 'footer-verification') {
  return (
    <div key={rIdx} className="insa-footer-verification">
      {row.fields.map((f, fi) => (
        <div key={fi} className="insa-footer-field">
          <label>{f.label}</label>
          <input 
            type={f.isDate ? "date" : "text"} 
            name={f.name} 
            value={formData[f.name] || ""} 
            onChange={handleChange} 
            className="insa-dotted-input-footer" 
          />
        </div>
      ))}
    </div>
  );
}

/* --- ADDED: Form 26 - Meeting Meta Row --- */
if (row.type === 'meeting-meta-row') {
  return (
    <div key={rIdx} className="insa-meeting-meta-container">
      {row.fields.map((f, i) => (
        <div key={i} className="insa-meta-field">
          <div className="insa-meta-labels">
            <span className="am">{f.labelAm}</span>
            <input type="text" name={f.name} value={formData[f.name] || ""} onChange={handleChange} className="insa-meta-input" />
          </div>
          <div className="insa-meta-sublabel-en">{f.labelEn}</div>
        </div>
      ))}
    </div>
  );
}

/* --- ADDED: Form 26 - Meeting Time Row (Inline Date/Time) --- */
if (row.type === 'meeting-time-row') {
  return (
    <div key={rIdx} className="insa-meeting-time-container">
      <div className="insa-time-block">
        <span className="am">{row.dateField.labelAm}</span>
        <input type="date" name={row.dateField.name} value={formData[row.dateField.name] || ""} onChange={handleChange} className="insa-meta-input" />
        <div className="insa-meta-sublabel-en">{row.dateField.labelEn}</div>
      </div>
      <div className="insa-time-block">
        <span className="am">{row.timeField.labelAm}</span>
        <input type="time" name={row.timeField.name} value={formData[row.timeField.name] || ""} onChange={handleChange} className="insa-meta-input" />
        <div className="insa-meta-sublabel-en">{row.timeField.labelEn}</div>
      </div>
    </div>
  );
}
/* --- ADDED: Form 26 - Participants Table --- */
if (row.type === 'participants-table') {
  const tableData = formData[row.name] || Array.from({ length: 8 }, () => ({}));
  return (
    <div key={rIdx} className="insa-participants-wrapper">
      <table className="insa-participants-table">
        <thead>
          <tr>
            {row.headers.map((h, i) => (
              <th key={i}>
                <div className="am">{h.am}</div>
                <div className="en">{h.en}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.name || ""} onChange={(e) => updateLogRow(row.name, idx, 'name', e.target.value)} /></td>
              <td><input type="text" value={rowData.gender || ""} onChange={(e) => updateLogRow(row.name, idx, 'gender', e.target.value)} /></td>
              <td><input type="text" value={rowData.dept || ""} onChange={(e) => updateLogRow(row.name, idx, 'dept', e.target.value)} /></td>
              <td><input type="text" value={rowData.position || ""} onChange={(e) => updateLogRow(row.name, idx, 'position', e.target.value)} /></td>
              <td><input type="text" value={rowData.phone || ""} onChange={(e) => updateLogRow(row.name, idx, 'phone', e.target.value)} /></td>
              <td><input type="text" value={rowData.email || ""} onChange={(e) => updateLogRow(row.name, idx, 'email', e.target.value)} /></td>
              <td><input type="text" value={rowData.sig || ""} onChange={(e) => updateLogRow(row.name, idx, 'sig', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 27 - Document Issuance/Return Log Table --- */
if (row.type === 'issuance-log-table') {
  const tableData = formData[row.name] || Array.from({ length: 6 }, () => ({}));
  return (
    <div key={rIdx} className="insa-issuance-log-wrapper">
      <table className="insa-issuance-table">
        <thead>
          <tr>
            {row.headers.map((h, i) => (
              <th key={i} className={`insa-col-${h.toLowerCase().replace(/[^a-z]/g, '')}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.docTitle || ""} onChange={(e) => updateLogRow(row.name, idx, 'docTitle', e.target.value)} /></td>
              <td><input type="text" value={rowData.docNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'docNo', e.target.value)} /></td>
              <td><input type="text" value={rowData.copyNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'copyNo', e.target.value)} /></td>
              <td><input type="text" value={rowData.issuedTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'issuedTo', e.target.value)} /></td>
              <td><input type="date" value={rowData.issuedDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'issuedDate', e.target.value)} /></td>
              <td><input type="text" value={rowData.sign || ""} onChange={(e) => updateLogRow(row.name, idx, 'sign', e.target.value)} /></td>
              <td><input type="date" value={rowData.returnedDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'returnedDate', e.target.value)} /></td>
              <td><input type="text" value={rowData.remark || ""} onChange={(e) => updateLogRow(row.name, idx, 'remark', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 28 - File Spine Renderer --- */
if (row.type === 'file-spine-layout') {
  return (
    <div key={rIdx} className="insa-spine-wrapper">
      <div className="insa-spine-visual-container">
        {row.segments.map((segment, sIdx) => (
          <div key={sIdx} className="insa-spine-box">
            <div className="insa-spine-content-area">
              <input
                type="text"
                className="insa-spine-main-input"
                style={{ fontSize: segment.fontSize }}
                placeholder={segment.placeholder}
                value={formData[`${row.name}_${segment.id}`] || ""}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  [`${row.name}_${segment.id}`]: e.target.value 
                }))}
              />
            </div>
            
            {/* Explanatory side labels with arrows as seen in the diagram */}
            <div className="insa-spine-explanation">
              <div className="insa-spine-dashed-arrow">┄┄▶</div>
              <div className="insa-spine-instruction-box">
                <div className="insa-instruction-title">{segment.label}</div>
                <div className="insa-instruction-subtitle">{segment.subLabel}</div>
                <div className="insa-instruction-meta">Font size {segment.fontSize.replace('px', '')}</div>
              </div>
            </div>
          </div>
        ))}
        {/* The finger pull hole found at the bottom of the spine */}
        <div className="insa-spine-finger-hole"></div>
      </div>
    </div>
  );
}

/* --- ADDED: Form 29 - Instruction Box --- */
if (row.type === 'instruction-box') {
  return (
    <div key={rIdx} className="insa-f29-instruction-box">
      <div className="insa-f29-to-line"><strong>{row.label}</strong> ________________________________</div>
      <div className="insa-f29-instruction-text"><strong>{row.text}</strong></div>
    </div>
  );
}

/* --- ADDED: Form 29 - Bold Header Row --- */
if (row.type === 'instruction-row-bold') {
  return <div key={rIdx} className="insa-f29-bold-header">{row.label}</div>;
}

/* --- ADDED: Form 29 - Transmittal Table --- */
if (row.type === 'transmittal-table') {
  const tableData = formData[row.name] || Array.from({ length: 4 }, () => ({}));
  const colKeys = row.headers.map(h => h.toLowerCase().replace(/\s+/g, ''));
  
  return (
    <div key={rIdx} className="insa-f29-table-wrapper">
      <table className="insa-f29-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              {colKeys.map((key, kIdx) => (
                <td key={kIdx}>
                  <input 
                    type="text" 
                    value={rowData[key] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, key, e.target.value)} 
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 29 - Tripartite Footer --- */
if (row.type === 'tripartite-footer') {
  return (
    <div key={rIdx} className="insa-f29-footer">
      {row.fields.map((f, i) => (
        <div key={i} className="insa-f29-footer-cell">
          <label>{f.label}</label>
          <input 
            type={f.isDate ? "date" : "text"} 
            name={f.name} 
            value={formData[f.name] || ""} 
            onChange={handleChange} 
          />
        </div>
      ))}
    </div>
  );
}

/* --- ADDED: Form 30 - Disposal Request Table --- */
if (row.type === 'disposal-request-table') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  return (
    <div key={rIdx} className="insa-f30-table-container">
      <table className="insa-f30-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.title || ""} onChange={(e) => updateLogRow(row.name, idx, 'title', e.target.value)} /></td>
              <td><input type="text" value={rowData.id || ""} onChange={(e) => updateLogRow(row.name, idx, 'id', e.target.value)} /></td>
              <td><input type="text" value={rowData.volume || ""} onChange={(e) => updateLogRow(row.name, idx, 'volume', e.target.value)} /></td>
              <td><input type="text" value={rowData.pages || ""} onChange={(e) => updateLogRow(row.name, idx, 'pages', e.target.value)} /></td>
              <td><input type="text" value={rowData.method || ""} onChange={(e) => updateLogRow(row.name, idx, 'method', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 30 - Justification Box --- */
if (row.type === 'large-justification-box') {
  return (
    <div key={rIdx} className="insa-f30-justification">
      <div className="insa-f30-justification-label">{row.label}</div>
      <textarea 
        name={row.name} 
        value={formData[row.name] || ""} 
        onChange={handleChange} 
        rows="6"
      />
    </div>
  );
}

/* --- ADDED: Form 30 - Complex Footer --- */
if (row.type === 'requester-complex-footer') {
  return (
    <div key={rIdx} className="insa-f30-footer-grid">
      <div className="insa-f30-footer-title">{row.title}</div>
      <div className="insa-f30-footer-inputs">
        <div className="insa-footer-column-main">
          <div className="insa-footer-input-row"><label>Name:</label><input type="text" name="reqName" value={formData.reqName || ""} onChange={handleChange} /></div>
          <div className="insa-footer-input-row"><label>Designation:</label><input type="text" name="reqDesignation" value={formData.reqDesignation || ""} onChange={handleChange} /></div>
        </div>
        <div className="insa-footer-column">
          <label>Signature:</label>
          <input type="text" name="reqSignature" value={formData.reqSignature || ""} onChange={handleChange} />
        </div>
        <div className="insa-footer-column">
          <label>Date:</label>
          <input type="date" name="reqDate" value={formData.reqDate || ""} onChange={handleChange} />
        </div>
      </div>
    </div>
  );
}

/* --- CONDENSED: Form 31 Renderer --- */
if (row.type === 'communication-plan-table') {
  const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));
  
  return (
    <div key={rIdx} className="insa-f31-wrapper">
      <table className="insa-f31-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              {row.fields.map((field) => (
                <td key={field}>
                  <textarea 
                    value={rowData[field] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, field, e.target.value)} 
                    rows="1"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- FIXED: Form 32 Inline Header Renderer --- */
if (row.type === 'centered-inline-header') {
  return (
    <div key={rIdx} className="insa-f32-inline-header">
      <input 
        type="text" 
        className="insa-f32-inline-input"
        value={formData[row.name] || ""}
        onChange={(e) => handleChange(e)}
        name={row.name}
        placeholder="____"
      />
      <span className="insa-f32-inline-label">{row.label}</span>
    </div>
  );
}
/* --- CONDENSED: Form 32 Renderer --- */
if (row.type === 'decision-followup-table') {
  const tableData = formData[row.name] || Array.from({ length: 6 }, () => ({}));
  return (
    <div key={rIdx} className="insa-f32-wrapper">
      <table className="insa-f32-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td style={{ textAlign: 'center', width: '40px' }}>{idx + 1}</td>
              {row.fields.map((field) => (
                <td key={field}>
                  <textarea 
                    value={rowData[field] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, field, e.target.value)} 
                    rows="1" 
                    className="insa-f32-textarea" 
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- CONDENSED: Form 33 Renderer --- */
if (row.type === 'qms-analysis-table') {
  const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));

  return (
    <div key={rIdx} className="insa-f33-wrapper">
      <table className="insa-f33-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              {row.fields.map((field) => (
                <td key={field}>
                  <textarea 
                    value={rowData[field] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, field, e.target.value)} 
                    rows="1"
                    className="insa-f33-input"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 34: Risk Evaluation Renderer --- */
if (row.type === 'risk-evaluation-block') {
  return (
    <div key={rIdx} className="insa-f34-container">
      {/* This renders the PART A / PART B title text */}
      <div className="insa-f34-part-title">{row.title}</div>
      
      <table className="insa-f34-table">
        <tbody>
          {row.rows.map((r, i) => (
            <tr key={i}>
              <td className="insa-f34-label-cell">{r.label}</td>
              <td className="insa-f34-content-cell">
                {r.type === 'matrix' && (
                  <div className="insa-f34-matrix-grid">
                    {r.columns.map(col => (
                      <div key={col} className="insa-matrix-item">
                        <div className="insa-matrix-header">{col}</div>
                        <input type="text" className="insa-matrix-input" />
                      </div>
                    ))}
                  </div>
                )}
                
                {r.type === 'options' && (
                  <div className="insa-f34-options-layout">
                    <div className="insa-checkbox-group">
                      {r.options.map((opt, oIdx) => (
                        <label key={oIdx} className="insa-f34-check-label">
                          <input type="checkbox" className="insa-f34-checkbox" />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    <div className="insa-f34-reasons-area">
                      <div className="insa-reasons-header">Reasons:</div>
                      <textarea className="insa-f34-reasons-text" />
                    </div>
                  </div>
                )}

                {r.type === 'text' && <textarea className="insa-f34-full-textarea" rows="4" />}
                
                {r.type === 'split-text' && (
                  <div className="insa-f34-split-container">
                    {r.subLabels.map(sub => (
                      <div key={sub} className="insa-split-item">
                        <div className="insa-split-header">{sub}:</div>
                        <textarea className="insa-split-textarea" />
                      </div>
                    ))}
                  </div>
                )}

                {r.type === 'single-line' && <input type="text" className="insa-f34-line-input" />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/* --- Footer Renderer (Fillable Inputs) --- */
if (row.type === 'risk-footer-fillable') {
  return (
    <div key={rIdx} className="insa-f34-footer">
      {row.fields.map(f => (
        <div key={f.name} className="insa-footer-row">
          <span className="insa-footer-label">{f.label}</span>
          <input 
            type="text" 
            name={f.name} 
            className="insa-footer-input" 
            value={formData[f.name] || ""}
            placeholder={`Enter ${f.label}...`}
            onChange={handleChange}
          />
        </div>
      ))}
    </div>
  );
}

/* --- Form 35: Header (Department & Date with Suffix Lines) --- */
if (row.type === 'f35-header-group') {
  return (
    <div key={rIdx} className="insa-f35-header-layout">
      <div className="insa-f35-header-inputs">
        {row.fields.map((f) => (
          <div key={f.name} className="insa-f35-header-line">
            <span className="insa-f35-header-label">{f.label}</span>
            <input 
              type="text" 
              name={f.name} 
              value={formData[f.name] || ""} 
              onChange={handleChange} 
              className="insa-f35-header-input" 
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- Form 35: Risk Identification Table (Bottom Controls Only) --- */
if (row.type === 'f35-identification-grid') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  
  return (
    <div key={rIdx} className="insa-f35-wrapper">
      <table className="insa-f35-table">
        <thead>
          <tr>
            <th style={{ width: '60px' }}>{row.columns[0]}</th>
            <th>{row.columns[1]}</th>
            <th>{row.columns[2]}</th>
            <th style={{ width: '30%' }}>{row.columns[3]}</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td className="insa-f35-sn">{idx + 1}</td>
              <td>
                <textarea 
                  value={rowData.objectives || ""} 
                  onChange={(e) => updateLogRow(row.name, idx, 'objectives', e.target.value)} 
                />
              </td>
              <td>
                <textarea 
                  value={rowData.risk || ""} 
                  onChange={(e) => updateLogRow(row.name, idx, 'risk', e.target.value)} 
                />
              </td>
              <td>
                <textarea 
                  value={rowData.category || ""} 
                  onChange={(e) => updateLogRow(row.name, idx, 'category', e.target.value)} 
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Buttons at the bottom - No internal delete buttons */}
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 36: Final Renderer (No Top Row + Fillable Footer) --- */
if (row.type === 'f36-main-grid') {
  return (
    <div key={rIdx} className="f36-wrapper">
      <table className="f36-table-final">
        <tbody>
          {/* Row 1: The absolute first row of the table */}
          <tr>
            <td className="f36-num">1</td>
            <td className="f36-label">Dates</td>
            <td colSpan="2" className="f36-cell-no-padding">
              <div className="f36-inner-row">
                <span className="f36-bold">Risk identified or modified</span>
                <input 
                  type="text" 
                  className="f36-date-fillable" 
                  placeholder="DD/MM/YY"
                  name="riskIdentifiedDate"
                  value={formData.riskIdentifiedDate || ""}
                  onChange={handleChange}
                />
              </div>
              <div className="f36-inner-row border-top-black">
                <span className="f36-bold">Target and completion</span>
                <input 
                  type="text" 
                  className="f36-date-fillable" 
                  placeholder="DD/MM/YY"
                  name="targetCompletionDate"
                  value={formData.targetCompletionDate || ""}
                  onChange={handleChange}
                />
              </div>
            </td>
          </tr>

          {/* Rows 2 - 7 Content with Background Lines */}
          {[
            { n: "2", label: "Description of the risk", key: "riskDescription" },
            { n: "3", label: "Risk type", key: "riskType" },
            { n: "4", label: "Likelihood of occurrence", key: "likelihood" },
            { n: "5", label: "Severity of the effect", key: "severity" },
            { n: "6", label: "Countermeasures", key: "countermeasures" },
            { n: "7", label: "Owner", key: "owner" }
          ].map((item) => (
            <tr key={item.n}>
              <td className="f36-num">{item.n}</td>
              <td className="f36-label">{item.label}</td>
              <td colSpan="2" className="f36-lines-cell">
                <textarea 
                  className="f36-textarea-field" 
                  name={item.key}
                  value={formData[item.key] || ""}
                  onChange={handleChange}
                />
                <div className="f36-background-lines">
                  {[...Array(4)].map((_, i) => <div key={i} className="f36-line-bg"></div>)}
                </div>
              </td>
            </tr>
          ))}

          {/* Row 8: Vertically Stacked Risk Status */}
          <tr>
            <td className="f36-num">8</td>
            <td className="f36-label">Risk Status</td>
            <td className="f36-mitigation-col">
              <div className="f36-mit-label">Before existing mitigation</div>
              <div className="f36-mit-label border-top-black">After existing mitigatin</div>
              <div className="f36-mit-label border-top-black">After future mitigation</div>
            </td>
            <td className="f36-mitigation-inputs-col">
              <input type="text" className="f36-status-box" name="statusBefore" value={formData.statusBefore || ""} onChange={handleChange} />
              <input type="text" className="f36-status-box border-top-black" name="statusAfterExisting" value={formData.statusAfterExisting || ""} onChange={handleChange} />
              <input type="text" className="f36-status-box border-top-black" name="statusAfterFuture" value={formData.statusAfterFuture || ""} onChange={handleChange} />
            </td>
          </tr>
        </tbody>
      </table>

      {/* Signature Area (Bottom Right) with long trailing blank lines */}
      <div className="f36-footer-area">
        <div className="f36-signature">
          <span className="f36-sig-label">Compiled by:</span>
          <input 
            type="text" 
            className="f36-sig-input-line" 
            name="compiledBy" 
            value={formData.compiledBy || ""} 
            onChange={handleChange} 
          />
        </div>
        <div className="f36-signature">
          <span className="f36-sig-label">Signature: </span>
          <input 
            type="text" 
            className="f36-sig-input-line" 
            name="signatureName" 
            value={formData.signatureName || ""} 
            onChange={handleChange} 
          />
        </div>
      </div>
    </div>
  );
}

/* -/* --- Form 37: Risk Summary Renderer (External Controls) --- */
if (row.type === 'f37-summary-grid') {
  const rowCount = formData.f37Rows || 4;

  const addRow = () => {
    setFormData({ ...formData, f37Rows: rowCount + 1 });
  };

  const removeRow = () => {
    if (rowCount > 1) {
      setFormData({ ...formData, f37Rows: rowCount - 1 });
    }
  };

  return (
    <div key={rIdx} className="f37-wrapper">
      <table className="f37-table-summary">
        <thead>
          <tr>
            <th rowSpan="2" className="f37-th main-col">Current Risks (Summary)</th>
            <th colSpan="3" className="f37-th status-header">Status</th>
            <th rowSpan="2" className="f37-th trend-col">Trend</th>
          </tr>
          <tr>
            <th className="f37-th sub-col">Before existing mitigation</th>
            <th className="f37-th sub-col">After existing mitigation</th>
            <th className="f37-th sub-col">After future mitigation actions</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, index) => (
            <tr key={index}>
              <td className="f37-td">
                <textarea 
                  className="f37-grid-input" 
                  name={`riskSummary_${index}`} 
                  value={formData[`riskSummary_${index}`] || ""}
                  onChange={handleChange} 
                />
              </td>
              <td className="f37-td">
                <input type="text" name={`before_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`before_${index}`] || ""} />
              </td>
              <td className="f37-td">
                <input type="text" name={`afterEx_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`afterEx_${index}`] || ""} />
              </td>
              <td className="f37-td">
                <input type="text" name={`afterFut_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`afterFut_${index}`] || ""} />
              </td>
              <td className="f37-td">
                <input type="text" name={`trend_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`trend_${index}`] || ""} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Row Controls: Located Below the Table */}
      <div className="f37-external-controls no-print">
        <button type="button" onClick={addRow} className="f37-control-btn add" title="Add Row">+</button>
        {rowCount > 1 && (
          <button type="button" onClick={removeRow} className="f37-control-btn remove" title="Remove Row">-</button>
        )}
      </div>

      {/* Signature Area */}
      <div className="f37-footer-block">
        <div className="f37-sig-wrapper">
          <span className="f37-sig-label">Compiled by:</span>
          <input 
            type="text" 
            className="f37-sig-input-line" 
            name="compiledBy" 
            value={formData.compiledBy || ""} 
            onChange={handleChange} 
          />
        </div>
        <div className="f37-sig-wrapper">
          <span className="f37-sig-label">Signature:</span>
          <input 
            type="text" 
            className="f37-sig-input-line" 
            name="signatureName" 
            value={formData.signatureName || ""} 
            onChange={handleChange} 
          />
        </div>
      </div>
    </div>
  );
}

/* --- Form 38: Concise Service Request Log Renderer --- */
if (row.type === 'f38-service-grid') {
  const rowCount = formData.f38Rows || 8;
  const { columns } = row; // Pull columns from the definition above

  const updateRows = (newCount) => setFormData({ ...formData, f38Rows: newCount });

  return (
    <div key={rIdx} className="f38-wrapper">
      {/* Top Header with Blank Space Line */}
<div className="f38-dept-header">
  <span className="f38-bold">Department/Service:</span>
  <input 
    type="text" 
    className="f38-dept-input" 
    name="deptService" 
    value={formData.deptService || ""} 
    onChange={handleChange} 
  />
</div>

      <table className="f38-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f38-th double-border" style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="f38-td">
                  {col.key === 'sn' ? (
                    <div className="center-text">{rowIndex + 1}</div>
                  ) : col.isTextArea ? (
                    <textarea 
                      className="f38-grid-textarea" 
                      name={`${col.key}_${rowIndex}`} 
                      onChange={handleChange} 
                      value={formData[`${col.key}_${rowIndex}`] || ""}
                    />
                  ) : (
                    <input 
                      type="text" 
                      className="f38-grid-input" 
                      name={`${col.key}_${rowIndex}`} 
                      onChange={handleChange} 
                      value={formData[`${col.key}_${rowIndex}`] || ""}
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* External Controls */}
      <div className="f38-controls no-print">
        <button type="button" onClick={() => updateRows(rowCount + 1)} className="f38-btn">+</button>
        <button type="button" onClick={() => rowCount > 1 && updateRows(rowCount - 1)} className="f38-btn">-</button>
      </div>
    </div>
  );
}

/* --- Form 39: Acceptance Notification Renderer --- */

// 1. TOP HEADER: TO & DATE
if (row.type === 'f39-header-area') {
  return (
    <div key={rIdx} className="f39-header-wrapper">
      <div className="f39-top-row">
        <div className="f39-date-block">
          <span className="f39-label">Date</span>
          <input 
            type="text" 
            className="f39-header-input" 
            name="topDate" 
            value={formData.topDate || ""} 
            onChange={handleChange} 
          />
        </div>
      </div>
      <div className="f39-to-block">
        <span className="f39-label">To</span>
        <input 
          type="text" 
          className="f39-header-input" 
          name="recipientTo" 
          value={formData.recipientTo || ""} 
          onChange={handleChange} 
        />
      </div>
    </div>
  );
}

// 2. MAIN GRID: DYNAMIC TABLE
if (row.type === 'f39-main-grid') {
  const rowCount = formData.f39Rows || 6; 
  const { columns } = row;

  const updateRows = (newCount) => setFormData({ ...formData, f39Rows: newCount });

  return (
    <div key={rIdx} className="f39-grid-wrapper">
      <table className="f39-main-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="f39-th" style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="f39-td">
                  {col.key === 'sn' ? (
                    <div className="f39-sn-cell">{rowIndex + 1}</div>
                  ) : (
                    <input 
                      type="text" 
                      className="f39-cell-input" 
                      name={`${col.key}_${rowIndex}`} 
                      value={formData[`${col.key}_${rowIndex}`] || ""} 
                      onChange={handleChange} 
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Dynamic Controls Below Table */}
      <div className="f39-controls no-print">
        <button type="button" onClick={() => updateRows(rowCount + 1)} className="f39-ctrl-btn">+</button>
        <button type="button" onClick={() => rowCount > 1 && updateRows(rowCount - 1)} className="f39-ctrl-btn">-</button>
      </div>
    </div>
  );
}

// 3. FOOTER: NOTE & FINAL SIGNATURE LINE
if (row.type === 'f39-footer-note') {
  return (
    <div key={rIdx} className="f39-footer-wrapper">
      <div className="f39-footer-text">
        According to your Order No 
        <input 
          type="text" 
          className="f39-inline-blank" 
          name="orderNo" 
          value={formData.orderNo || ""} 
          onChange={handleChange} 
        />
        date 
        <input 
          type="text" 
          className="f39-inline-blank" 
          name="orderDate" 
          value={formData.orderDate || ""} 
          onChange={handleChange} 
        />
        we are happy to notify you that we have accepted your requirements and can provide the service mentioned above.
      </div>

      {/* Final Long Signature Line Bottom Right */}
      <div className="f39-sig-area">
        <input 
          type="text" 
          className="f39-final-line" 
          name="bottomSignatureLine" 
          value={formData.bottomSignatureLine || ""} 
          onChange={handleChange} 
        />
      </div>
    </div>
  );
}

/* --- Form 40: Amendment Notification Renderer --- */

// 1. TOP HEADER (To / Date)
if (row.type === 'f40-header-area') {
  return (
    <div key={rIdx} className="f40-header-wrapper">
      <div className="f40-header-row f40-flex-end">
        <div className="f40-line-wrapper date-width">
          <span className="f40-label">Date</span>
          <input type="text" className="f40-blank-line" name="topDate" onChange={handleChange} value={formData.topDate || ""} />
        </div>
      </div>
      <div className="f40-header-row">
        <div className="f40-line-wrapper to-width">
          <span className="f40-label">To</span>
          <input type="text" className="f40-blank-line" name="recipientTo" onChange={handleChange} value={formData.recipientTo || ""} />
        </div>
      </div>
    </div>
  );
}

// 2. AMENDMENT GRID
if (row.type === 'f40-main-grid') {
  const rowCount = formData.f40Rows || 10;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f40Rows: newCount });

  return (
    <div key={rIdx} className="f40-grid-container">
      <table className="f40-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f40-th" style={{ width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="f40-td">
                  {col.key === 'sn' ? (
                    <div className="f40-sn-cell">{rowIndex + 1}</div>
                  ) : (
                    <input type="text" className="f40-cell-input" name={`${col.key}_${rowIndex}`} onChange={handleChange} value={formData[`${col.key}_${rowIndex}`] || ""} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="f40-controls no-print">
        <button type="button" onClick={() => updateRows(rowCount + 1)} className="f40-btn">+</button>
        <button type="button" onClick={() => rowCount > 1 && updateRows(rowCount - 1)} className="f40-btn">-</button>
      </div>
    </div>
  );
}

// 3. FOOTER (Notification Text & Director Signature)
if (row.type === 'f40-footer-note') {
  return (
    <div key={rIdx} className="f40-footer-container">
      <div className="f40-note-text">
        According to your order 
        <input type="text" className="f40-inline-blank" name="orderNo" onChange={handleChange} value={formData.orderNo || ""} />
        date 
        <input type="text" className="f40-inline-blank" name="orderDate" onChange={handleChange} value={formData.orderDate || ""} />
        we regret that we are unable to provide the above-mentioned items according to your requirement, 
        but we can provide the same item with the above amended/changed/revised requirement if there is still a need.
      </div>
      
      {/* Specific Directorate Director Signature Line */}
      <div className="f40-sig-area">
        <div className="f40-sig-block">
          <input type="text" className="f40-blank-line sig-line" name="directorSig" onChange={handleChange} value={formData.directorSig || ""} />
          <div className="f40-sig-label-bottom">Directorate Director</div>
        </div>
      </div>
    </div>
  );
}

/* --- Form 41: Order Rejection Renderer --- */

// 1. TOP HEADER (To / Date)
if (row.type === 'f41-header-area') {
  return (
    <div key={rIdx} className="f41-header-section">
      <div className="f41-date-row">
        <span>Date</span>
        <input type="text" className="f41-underline-input date-width" name="topDate" onChange={handleChange} value={formData.topDate || ""} />
      </div>
      <div className="f41-to-row">
        <span>To</span>
        <input type="text" className="f41-underline-input to-width" name="recipientTo" onChange={handleChange} value={formData.recipientTo || ""} />
      </div>
    </div>
  );
}

// 2. REJECTION GRID
if (row.type === 'f41-rejection-grid') {
  const rowCount = formData.f41Rows || 10;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f41Rows: newCount });

  return (
    <div key={rIdx} className="f41-grid-container">
      <table className="f41-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f41-th" style={{ width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f41-td center-text">{rowIndex + 1}</td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`type_${rowIndex}`} onChange={handleChange} value={formData[`type_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`comp_${rowIndex}`} onChange={handleChange} value={formData[`comp_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`cust_${rowIndex}`} onChange={handleChange} value={formData[`cust_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`reason_${rowIndex}`} onChange={handleChange} value={formData[`reason_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`remark_${rowIndex}`} onChange={handleChange} value={formData[`remark_${rowIndex}`] || ""} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="f41-controls no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 3. FOOTER (Notification & Signature)
if (row.type === 'f41-footer-note') {
  return (
    <div key={rIdx} className="f41-footer-section">
      <div className="f41-note-paragraph">
        According to your order No 
        <input type="text" className="f41-inline-underline" name="orderNo" onChange={handleChange} value={formData.orderNo || ""} />
        date 
        <input type="text" className="f41-inline-underline" name="orderDate" onChange={handleChange} value={formData.orderDate || ""} />
      </div>
      <div className="f41-note-paragraph">
        we kindly notify you that we are unable to provide the service due to the reasons mentioned above.
      </div>
      
      <div className="f41-signature-block">
        <div className="f41-sig-line-container">
          <input type="text" className="f41-underline-input sig-width" name="directorSig" onChange={handleChange} value={formData.directorSig || ""} />
          <div className="f41-sig-label">Directorate/Centre Director</div>
        </div>
      </div>
    </div>
  );
}

/* --- Form 42: Customer Requirement Registration Renderer --- */

// 1. TOP HEADER (No / Date)
if (row.type === 'f42-header-area') {
  return (
    <div key={rIdx} className="f42-header-section">
      <div className="f42-top-right-block">
        <div className="f42-header-line">
          <span>No</span>
          <input type="text" className="f42-underline-input" name="formNo" onChange={handleChange} value={formData.formNo || ""} />
        </div>
        <div className="f42-header-line">
          <span>Date</span>
          <input type="text" className="f42-underline-input" name="formDate" onChange={handleChange} value={formData.formDate || ""} />
        </div>
      </div>
    </div>
  );
}

// 2. REGISTRATION GRID
if (row.type === 'f42-registration-grid') {
  const rowCount = formData.f42Rows || 6;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f42Rows: newCount });

  return (
    <div key={rIdx} className="f42-grid-container">
      <table className="f42-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f42-th" style={{ width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f42-td center-text">{rowIndex + 1}</td>
              {columns.slice(1).map((col, colIdx) => (
                <td key={colIdx} className="f42-td">
                  <input 
                    type="text" 
                    className="f42-cell-input" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange} 
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="no-print" style={{ marginTop: '10px' }}>
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 3. FOOTER (Registered By)
if (row.type === 'f42-footer-area') {
  return (
    <div key={rIdx} className="f42-footer-section">
      <div className="f42-registered-by-wrapper">
        <span className="f42-label">Registered by</span>
        <input type="text" className="f42-underline-input long-blank" name="registeredBy" onChange={handleChange} value={formData.registeredBy || ""} />
      </div>
    </div>
  );
}

/* --- Form 43: Customer Satisfaction Report Renderer --- */

// 1. TOP HEADER (Report No / Survey Period / Total Sent)
if (row.type === 'f43-top-header') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <table className="f43-main-table">
        <tbody>
          <tr>
            <td className="f43-label" style={{ width: '15%' }}>Report No.</td>
            <td className="f43-val" style={{ width: '15%' }}>
              <input type="text" name="reportNo" onChange={handleChange} value={formData.reportNo || ""} />
            </td>
            <td className="f43-label" style={{ width: '30%' }}>Survey conducting period:</td>
            <td className="f43-val">
              From <input type="text" className="f43-dot-line" name="periodFrom" onChange={handleChange} value={formData.periodFrom || ""} /> 
              to <input type="text" className="f43-dot-line" name="periodTo" onChange={handleChange} value={formData.periodTo || ""} />
            </td>
          </tr>
          <tr>
            <td className="f43-label" colSpan={2}>Total number of questionnaires sent:</td>
            <td className="f43-val" colSpan={2}>
              <div className="f43-flex-inputs">
                <input type="text" className="border-right" name="sentCount" onChange={handleChange} value={formData.sentCount || ""} />
                <input type="text" className="border-right" name="sentField2" onChange={handleChange} value={formData.sentField2 || ""} />
                <input type="text" name="sentField3" onChange={handleChange} value={formData.sentField3 || ""} />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// 2. CHARACTERISTICS RATED LOWER BOX
if (row.type === 'f43-characteristics-box') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <table className="f43-main-table border-top-0">
        <tbody>
          <tr>
            <td className="f43-label" style={{ width: '30%', height: '100px' }}>
              Characteristics rated lower than the aimed value
            </td>
            <td className="f43-val p-0">
              <textarea className="f43-area" name="characteristics" onChange={handleChange} value={formData.characteristics || ""} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// 3. CUSTOMER COMPLAINTS BOX
if (row.type === 'f43-complaints-box') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <div className="f43-section-title">Customer Complaints</div>
      <table className="f43-main-table">
        <tbody>
          <tr>
            <td className="f43-label" style={{ width: '20%' }}>The number of reasonable complaints:</td>
            <td className="f43-val"><input type="text" name="complaintCount" onChange={handleChange} value={formData.complaintCount || ""} /></td>
            <td className="f43-val"><input type="text" name="compCol2" onChange={handleChange} value={formData.compCol2 || ""} /></td>
            <td className="f43-val"><input type="text" name="compCol3" onChange={handleChange} value={formData.compCol3 || ""} /></td>
            <td className="f43-val"><input type="text" name="compCol4" onChange={handleChange} value={formData.compCol4 || ""} /></td>
          </tr>
        </tbody>
      </table>
      <div className="f43-section-title border-top-0">Most common complaints</div>
      <textarea className="f43-area border-all" name="commonComplaints" onChange={handleChange} value={formData.commonComplaints || ""} rows={2} />
    </div>
  );
}

// 4. CONCLUSION BOX
if (row.type === 'f43-conclusion-box') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <div className="f43-section-title">Conclusion about customer satisfaction:</div>
      <div className="f43-note">Note: If the number of complaints exceeds the targeted value, ....</div>
      <textarea className="f43-area border-all" name="conclusion" onChange={handleChange} value={formData.conclusion || ""} rows={3} />
    </div>
  );
}

// 5. DUAL SIGNATURE AREA
if (row.type === 'f43-dual-signature') {
  const fields = ['Name', 'Sig.', 'Date'];
  return (
    <div key={rIdx} className="f43-sig-container">
      <div className="f43-sig-side">
        <div className="f43-sig-head">Task force team leader</div>
        {fields.map(f => (
          <div key={f} className="f43-sig-row">
            <span>{f}:</span>
            <input type="text" className="f43-sig-line" name={`leader${f}`} onChange={handleChange} value={formData[`leader${f}`] || ""} />
          </div>
        ))}
      </div>
      <div className="f43-sig-side">
        <div className="f43-sig-head">Process Owner</div>
        {fields.map(f => (
          <div key={f} className="f43-sig-row">
            <span>{f}:</span>
            <input type="text" className="f43-sig-line" name={`owner${f}`} onChange={handleChange} value={formData[`owner${f}`] || ""} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- Form 44: Customer Satisfaction Survey Plan Renderer --- */

// 1. TOP FISCAL YEAR HEADER
if (row.type === 'f44-fiscal-header') {
  return (
    <div key={rIdx} className="f44-fiscal-container">
      <div className="f44-fiscal-row">
        <span>Ethiopian Fiscal Year (EFY):</span>
        <input type="text" className="f44-dot-line" name="fiscalYear" onChange={handleChange} value={formData.fiscalYear || ""} />
      </div>
    </div>
  );
}

// 2. SURVEY PLAN COMPLEX GRID
if (row.type === 'f44-survey-grid') {
  const rowCount = formData.f44Rows || 6;
  const updateRows = (newCount) => setFormData({ ...formData, f44Rows: newCount });

  return (
    <div key={rIdx} className="f44-grid-container">
      <table className="f44-plan-table">
        <thead>
          {/* Top Level Headers */}
          <tr>
            <th rowSpan={3} className="f44-th" style={{ width: '50px' }}>S.Nº</th>
            <th rowSpan={3} className="f44-th">Activity</th>
            <th rowSpan={3} className="f44-th">Input</th>
            <th colSpan={12} className="f44-th">Duration</th>
            <th rowSpan={3} className="f44-th">Output</th>
          </tr>
          {/* Quarter Level Headers */}
          <tr>
            <th colSpan={3} className="f44-th">1<sup>st</sup> Quarter</th>
            <th colSpan={3} className="f44-th">2<sup>nd</sup> Quarter</th>
            <th colSpan={3} className="f44-th">3<sup>rd</sup> Quarter</th>
            <th colSpan={3} className="f44-th">4<sup>th</sup> Quarter</th>
          </tr>
          {/* Month Level (1,2,3) Headers */}
          <tr>
            {[...Array(4)].map((_, q) => (
              <React.Fragment key={q}>
                <th className="f44-th-small">1</th>
                <th className="f44-th-small">2</th>
                <th className="f44-th-small">3</th>
              </React.Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f44-td center-text">{rowIndex + 1}</td>
              <td className="f44-td"><input type="text" className="f44-cell-input" name={`activity_${rowIndex}`} onChange={handleChange} value={formData[`activity_${rowIndex}`] || ""} /></td>
              <td className="f44-td"><input type="text" className="f44-cell-input" name={`input_${rowIndex}`} onChange={handleChange} value={formData[`input_${rowIndex}`] || ""} /></td>
              {/* 12 Checkbox/Small inputs for months */}
              {[...Array(12)].map((_, mIndex) => (
                <td key={mIndex} className="f44-td-small">
                  <input type="text" className="f44-cell-input center-text" name={`dur_${rowIndex}_${mIndex}`} onChange={handleChange} value={formData[`dur_${rowIndex}_${mIndex}`] || ""} />
                </td>
              ))}
              <td className="f44-td"><input type="text" className="f44-cell-input" name={`output_${rowIndex}`} onChange={handleChange} value={formData[`output_${rowIndex}`] || ""} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="f44-controls no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 45: Service Realization Measuring Monitoring Renderer --- */

// 1. MONITORING GRID
if (row.type === 'f45-monitoring-grid') {
  const rowCount = formData.f45Rows || 6;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f45Rows: newCount });

  return (
    <div key={rIdx} className="f45-grid-container">
      <table className="f45-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f45-th">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="f45-td">
                  <input 
                    type="text" 
                    className="f45-cell-input" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange} 
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Dynamic Row Controls */}
      <div className="f45-controls no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 2. INSTRUCTIONAL FOOTER NOTE
if (row.type === 'f45-instruction-note') {
  return (
    <div key={rIdx} className="f45-footer-note">
      <p>
        *You can divide this table into sections, for different work areas. 
        Each work area can refer to its table to determine measuring and 
        monitoring requirements and acceptance criteria.
      </p>
    </div>
  );
}

/* --- Form 46: Quality Objective and Planning Renderer --- */

// 1. DEPARTMENT NAME HEADER
if (row.type === 'f46-dept-header') {
  return (
    <div key={rIdx} className="f46-header">
      <span className="f46-label-gray">Department Name:</span>
      <input type="text" className="f46-dashed-input" name="deptName" onChange={handleChange} value={formData.deptName || ""} />
    </div>
  );
}

// 2. OBJECTIVES LIST (Objective -1, Objective -2...)
if (row.type === 'f46-objectives-list') {
  return (
    <div key={rIdx} className="f46-list-container">
      {[...Array(row.count)].map((_, i) => (
        <div key={i} className="f46-obj-item">
          <div className="f46-obj-title">Objective -{i + 1}</div>
          <div className="f46-obj-input-row">
            <span className="f46-arrow">➤</span>
            <input 
              type="text" 
              className="f46-full-underline" 
              name={`obj_text_${i}`} 
              onChange={handleChange} 
              value={formData[`obj_text_${i}`] || ""}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// 3. PLANNING GRID (The Table)
if (row.type === 'f46-planning-grid') {
  const rowCount = formData.f46Rows || row.initialRows;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f46Rows: newCount });

  return (
    <div key={rIdx} className="f46-table-wrapper">
      <table className="f46-plan-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f46-th">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="f46-td">
                  <textarea 
                    className="f46-cell-area" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange}
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                    rows={3}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="no-print" style={{ marginTop: '10px' }}>
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 47: Quality Objectives Evaluation Renderer --- */

if (row.type === 'f47-evaluation-grid') {
  const rowCount = formData.f47Rows || 6;
  const { columns } = row;
  
  const updateRows = (newCount) => setFormData({ 
    ...formData, 
    f47Rows: newCount 
  });

  return (
    <div key={rIdx} className="f47-grid-container">
      <table className="f47-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f47-th" style={{ width: col.width }}>
                {/* Splits the label by space to handle the Amharic/English stack */}
                {col.label.split(' ').map((word, index) => (
                  <div key={index}>{word}</div>
                ))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f47-td center-text">{rowIndex + 1}</td>
              {columns.slice(1).map((col, colIdx) => (
                <td key={colIdx} className="f47-td">
                  <textarea 
                    className="f47-cell-input" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange}
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                    rows={2}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="insa-mini-btn-container no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 48: Trainee Attendance Renderer --- */

// 1. TOP METADATA (Bilingual Labels)
if (row.type === 'f48-header-metadata') {
  const fields = [
    { am: "የኮርሱ ርዕስ", en: "Course Title", key: "courseTitle" },
    { am: "ኮርሱ የሚወስደው ጊዜ", en: "Course Duration", key: "courseDuration" },
    { am: "ኮርሱ የሚወስደው ቡድን", en: "Target Group", key: "targetGroup" }
  ];
  return (
    <div key={rIdx} className="f48-meta-container">
      {fields.map((f, i) => (
        <div key={i} className="f48-meta-row">
          <span className="f48-meta-label"><strong>{f.am}</strong> / {f.en}</span>
          <input type="text" className="f48-meta-input" name={f.key} onChange={handleChange} value={formData[f.key] || ""} />
        </div>
      ))}
    </div>
  );
}

// 2. COMPLEX ATTENDANCE GRID
if (row.type === 'f48-attendance-grid') {
  const rowCount = formData.f48Rows || 12;
  const updateRows = (newCount) => setFormData({ ...formData, f48Rows: newCount });

  return (
    <div key={rIdx} className="f48-grid-wrapper">
      <table className="f48-table">
        <thead>
          <tr>
            <th rowSpan={3} className="f48-th-small">ተ.ቁ</th>
            <th rowSpan={3} className="f48-th-name">ሙሉ ስም</th>
            <th rowSpan={3} className="f48-th-name">Full Name</th>
            <th rowSpan={3} className="f48-th-small">ፆታ<br/>sex</th>
            <th colSpan={10} className="f48-th-sig">ፊርማ</th>
          </tr>
          <tr>
            {[1, 2, 3, 4, 5].map(day => (
              <th key={day} colSpan={2} className="f48-th-day">ቀን {day}</th>
            ))}
          </tr>
          <tr>
            {[...Array(5)].map((_, i) => (
              <React.Fragment key={i}>
                <th className="f48-th-sub">ጠዋት<br/>/ MR</th>
                <th className="f48-th-sub">ከሰዓት<br/>/ AN</th>
              </React.Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, r) => (
            <tr key={r}>
              <td className="f48-td center">{r + 1}</td>
              <td className="f48-td"><input type="text" className="f48-cell" name={`nameAm_${r}`} onChange={handleChange} value={formData[`nameAm_${r}`] || ""} /></td>
              <td className="f48-td"><input type="text" className="f48-cell" name={`nameEn_${r}`} onChange={handleChange} value={formData[`nameEn_${r}`] || ""} /></td>
              <td className="f48-td"><input type="text" className="f48-cell center" name={`sex_${r}`} onChange={handleChange} value={formData[`sex_${r}`] || ""} /></td>
              {[...Array(10)].map((_, m) => (
                <td key={m} className="f48-td"><input type="text" className="f48-cell" name={`day_${r}_v_${m}`} onChange={handleChange} value={formData[`day_${r}_v_${m}`] || ""} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-mini-btn-container no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 3. FOOTER SIGNATURE & NOTES
if (row.type === 'f48-footer-signature') {
  return (
    <div key={rIdx} className="f48-footer">
      <div className="f48-sig-row">
        <div className="f48-sig-block">
          <span>Training Coordinator's Signature:</span>
          <input type="text" className="f48-sig-line" name="coordSig" onChange={handleChange} value={formData.coordSig || ""} />
        </div>
        <div className="f48-sig-block">
          <span>Date:</span>
          <input type="text" className="f48-sig-line" name="sigDate" placeholder="(YY/MM/DD)" onChange={handleChange} value={formData.sigDate || ""} />
        </div>
      </div>
      <div className="f48-notes">
        <strong>Note:</strong> &nbsp;&nbsp; MR: Morning <br/>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; AN: Afternoon
      </div>
    </div>
  );
}

/* form49 --- Master Record Index Renderer --- */

// 1. FILLABLE HEADER
if (row.type === 'record-header') {
  return (
    <div key={rIdx} className="mri-header-container">
      {row.fields.map((f, i) => (
        <div key={i} className="mri-header-row">
          <span className="mri-header-label">
            <strong>{f.am}</strong>/{f.en}:
          </span>
          <input type="text" className="mri-fill-line" name={f.key} onChange={handleChange} value={formData[f.key] || ""} />
        </div>
      ))}
    </div>
  );
}

// 2. MASTER RECORD GRID WITH BUTTONS
if (row.type === 'record-grid') {
  const rowCount = formData.mriRows || row.initialRows;
  const updateRows = (newCount) => setFormData({ ...formData, mriRows: newCount });

  return (
    <div key={rIdx} className="mri-grid-wrapper">
      <table className="mri-table">
        <thead>
          <tr>
            <th rowSpan={2} className="mri-th w-drc">መለያ ኮድ<br/>DRC</th>
            <th rowSpan={2} className="mri-th">የሪከርድ ርዕስ<br/>Record Title</th>
            <th colSpan={2} className="mri-th">የአቀማመጥ ሁኔታ<br/>Storage Media</th>
            <th colSpan={2} className="mri-th">የሚገኝበት ስፍራ<br/>Location</th>
          </tr>
          <tr>
            <th className="mri-th-sub">በወረቀት<br/>Hard</th>
            <th className="mri-th-sub">በኤሌክትሮኒክስ<br/>Electronics</th>
            <th className="mri-th-sub">የክፍል ቁጥር<br/>Room No.</th>
            <th className="mri-th-sub">መደርደሪያ ቁጥር<br/>Shelf No.</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, r) => (
            <tr key={r}>
              <td className="mri-td"><input type="text" className="mri-input center" name={`drc_${r}`} onChange={handleChange} value={formData[`drc_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input" name={`title_${r}`} onChange={handleChange} value={formData[`title_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`hard_${r}`} onChange={handleChange} value={formData[`hard_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`elec_${r}`} onChange={handleChange} value={formData[`elec_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`room_${r}`} onChange={handleChange} value={formData[`room_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`shelf_${r}`} onChange={handleChange} value={formData[`shelf_${r}`] || ""} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Dynamic Action Buttons */}
      <div className="insa-mini-btn-container no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 50: Disposal Request (Complete Line Version) --- */

// 1. PART A TITLE
if (row.type === 'f50-part-a-header') {
  return (
    <div key={rIdx} className="f50-part-title-box">
      PART A: TO BE COMPLETED BY THE APPLICANT
    </div>
  );
}

// 2. DATE AND REFERENCE (Top Right)
if (row.type === 'f50-meta-top') {
  return (
    <div key={rIdx} className="f50-meta-container">
      <div className="f50-meta-item">
        <span className="f50-txt">Date</span>
        <div className="f50-line-container">
          <input 
            type="text" 
            className="f50-input-line" 
            name="date" 
            value={formData.date || ""} 
            onChange={handleChange} 
          />
          <small className="f50-sub-text">(YY /MM / DD)</small>
        </div>
      </div>
      
      <div className="blank-line"></div>
      
      <div className="f50-meta-item">
        <span className="f50-txt">Reference</span>
        <input 
          type="text" 
          className="f50-input-line" 
          name="reference" 
          value={formData.reference || ""} 
          onChange={handleChange} 
        />
      </div>
    </div>
  );
}

// 3. TO AND FROM (With descriptive labels underneath lines)
if (row.type === 'f50-addressing') {
  return (
    <div key={rIdx} className="f50-section-gap">
      <div className="f50-full-row">
        <span className="f50-txt">To:</span>
        <div className="f50-line-container flex-1">
          <input 
            type="text" 
            className="f50-input-line" 
            name="to_approval" 
            value={formData.to_approval || ""} 
            onChange={handleChange} 
          />
          <div className="f50-centered-label">(Approval)</div>
        </div>
      </div>
      
      <div className="blank-line"></div>
      
      <div className="f50-full-row">
        <span className="f50-txt">From:</span>
        <div className="f50-line-container flex-1">
          <input 
            type="text" 
            className="f50-input-line" 
            name="from_requester" 
            value={formData.from_requester || ""} 
            onChange={handleChange} 
          />
          <div className="f50-centered-label">(Disposal Requester)</div>
        </div>
      </div>
    </div>
  );
}

// 4. DOCUMENT DETAILS
if (row.type === 'f50-doc-info') {
  return (
    <div key={rIdx} className="f50-section-gap">
      <div className="f50-full-row">
        <span className="f50-txt">1. Document Title</span>
        <input 
          type="text" 
          className="f50-input-line" 
          name="docTitle" 
          value={formData.docTitle || ""} 
          onChange={handleChange} 
        />
      </div>
      
      <div className="blank-line"></div>
      
      <div className="f50-full-row">
        <span className="f50-txt">2. Document No.</span>
        <input 
          type="text" 
          className="f50-input-line" 
          name="docNo" 
          value={formData.docNo || ""} 
          onChange={handleChange} 
        />
      </div>
      
      <div className="blank-line"></div>
      
      <div className="f50-full-row">
        <span className="f50-txt">3. Issue No.</span>
        <input 
          type="text" 
          className="f50-input-line" 
          name="issueNo" 
          value={formData.issueNo || ""} 
          onChange={handleChange} 
        />
      </div>
    </div>
  );
}

// 5. REASONS FOR DISPOSAL (The 4 blank lines)
if (row.type === 'f50-reasons-block') {
  return (
    <div key={rIdx} className="f50-section-gap">
      <div className="f50-bold-txt">4. Reasons for Disposal:</div>
      
      <div className="blank-line"></div>
      
      <div className="f50-multiline-input">
        <textarea 
          className="f50-lined-textarea" 
          rows="4" 
          name="reasons" 
          value={formData.reasons || ""} 
          onChange={handleChange}
        ></textarea>
      </div>
    </div>
  );
}

// 6. BOTTOM SIGNATURE
if (row.type === 'f50-signature-bottom') {
  return (
    <div key={rIdx} className="f50-footer-row">
      <div className="f50-footer-item">
        <span className="f50-txt">Name</span>
        <input 
          type="text" 
          className="f50-input-line w-200" 
          name="applicantName" 
          value={formData.applicantName || ""} 
          onChange={handleChange} 
        />
      </div>
      
      <div className="blank-line"></div>
      
      <div className="f50-footer-item">
        <span className="f50-txt">Signature</span>
        <input 
          type="text" 
          className="f50-input-line w-250" 
          name="applicantSig" 
          value={formData.applicantSig || ""} 
          onChange={handleChange} 
        />
      </div>
    </div>
  );
}

/* --- Form 51: Disciplinary Summons (Direct Image Match) --- */

// 1. Recipient "To" Line
if (row.type === 'f51-header-to') {
  return (
    <div key={rIdx} className="f51-row">
      <span className="f51-txt">ለ</span>
      <input type="text" className="f51-input-dotted flex-1" name="to" value={formData.to || ""} onChange={handleChange} />
    </div>
  );
}

// 2. Department Location (Indented and Underlined)
if (row.type === 'f51-header-loc') {
  return (
    <div key={rIdx} className="f51-row">
      <input type="text" className="f51-input-bold-under w-150" name="location" value={formData.location || "አመላከ"} onChange={handleChange} />
    </div>
  );
}

// 3. Subject (Centered and Bold)
if (row.type === 'f51-subject') {
  return (
    <div key={rIdx} className="f51-subject-box">
      <strong>ጉዳዩ: -ያቀረቡትን የዲሲፕሊን ክስ ማመልከቻ በአካል ቀርበው እንዲያስረዱ ስለመጠየቅ</strong>
    </div>
  );
}

// 4. Body Text with Inline Date
if (row.type === 'f51-body-paragraph') {
  return (
    <div key={rIdx} className="f51-body-paragraph">
      በቀን <input type="text" className="f51-input-line w-100" name="date_filed" value={formData.date_filed || ""} onChange={handleChange} /> 
      ዓ.ም ጽፈው ባቀረቡት የዲሲፕሊን ክስ ማመልከቻ ላይ ተጨማሪ ነጥቦችን ለማግኘት ይቻል ዘንድ በታች በተጠቀሰው ቀን ቦታ በአካል ቀርበው እንዲያስረዱ እንጠይቃለን።
    </div>
  );
}

// 5. Appointment Details (Date, Time, Place)
if (row.type === 'f51-appointment-line') {
  return (
    <div key={rIdx} className="f51-row f51-mt-40">
      <strong>የቀጠሮ ቀን፣ ሰዓት እና ቦታ: - </strong>
      <span> ........... በቀን </span>
      <input type="text" className="f51-input-line w-100" name="appt_date" value={formData.appt_date || ""} onChange={handleChange} />
      <span> ሰዓት </span>
      <input type="text" className="f51-input-line w-80" name="appt_time" value={formData.appt_time || ""} onChange={handleChange} />
      <span> ቦታ </span>
      <input type="text" className="f51-input-line w-150" name="appt_place" value={formData.appt_place || ""} onChange={handleChange} />
    </div>
  );
}

// 6. Right-aligned Closing
if (row.type === 'f51-closing') {
  return (
    <div key={rIdx} className="f51-right-align f51-mt-40">
      <div className="f51-txt">ከሰላምታ ጋር</div>
    </div>
  );
}

// 7. Signature with Title and Chairperson Label
if (row.type === 'f51-signature-row') {
  return (
    <div key={rIdx} className="f51-footer-container">
       <div className="f51-row">
          <span className="f51-txt">አቶ/ወ/ሮ/ወ/ሪት</span>
          <input type="text" className="f51-input-dotted w-150" name="signer_name" value={formData.signer_name || ""} onChange={handleChange} />
       </div>
       <div className="f51-txt-bold">የዲሲፕሊን ኮሚቴ ሰብሳቢ</div>
    </div>
  );
}

            if (row.type === 'incoming-reg-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-incoming-wrapper">
                  <table className="insa-incoming-table">
                    <thead>
                      <tr>
                        {row.headers.map((h, i) => (
                          <th key={i}>
                            <div className="insa-th-am">{h.am}</div>
                            <div className="insa-th-en">{h.en}</div>
                          </th>
                        ))}
                        <th className="insa-no-print" style={{width: '30px'}}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><input type="text" value={rowData.regNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'regNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.dateReg || ""} onChange={(e) => updateLogRow(row.name, idx, 'dateReg', e.target.value)} /></td>
                          <td><textarea value={rowData.subject || ""} onChange={(e) => updateLogRow(row.name, idx, 'subject', e.target.value)} rows="2" /></td>
                          <td><input type="text" value={rowData.encl || ""} onChange={(e) => updateLogRow(row.name, idx, 'encl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.sentTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'sentTo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.fileNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'fileNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.regBy || ""} onChange={(e) => updateLogRow(row.name, idx, 'regBy', e.target.value)} /></td>
                          <td><input type="text" value={rowData.impl || ""} onChange={(e) => updateLogRow(row.name, idx, 'impl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.sign || ""} onChange={(e) => updateLogRow(row.name, idx, 'sign', e.target.value)} /></td>
                          <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <span className="insa-control-label">Add Row</span>
                  </div>
                </div>
              );
            }

            if (row.type === 'grid-row' || row.type === 'footer-row') {
              return (
                <div key={rIdx} className={`insa-table-row ${row.type}`}>
                  {row.cells.map((cell, cIdx) => (
                    <div key={cIdx} className="insa-table-cell">
                      <label className="insa-cell-label">{cell.type === 'label-only' ? (formData.activeGridLabel || cell.label) : cell.label}</label>
                      {cell.type !== 'label-only' && (cell.type === 'textarea' ? <textarea name={cell.name} value={formData[cell.name] || ""} onChange={handleChange} rows="3" /> : <input type={cell.type} name={cell.name} value={formData[cell.name] || ""} onChange={handleChange} />)}
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div key={rIdx} className="insa-table-row insa-standard-row">
                <div className="insa-side-label">{row.label}</div>
                <div className="insa-input-content">
                  {row.type === 'textarea' ? <textarea name={row.name} value={formData[row.name] || ""} onChange={handleChange} rows="2" /> : <input type={row.type} name={row.name} value={formData[row.name] || ""} onChange={handleChange} />}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default FormRenderer;