import React, { useState, useEffect, useRef } from 'react';
import { Save } from 'lucide-react';

function SalesEstimator() {
  // Predefined employees with locked rates
  const [employeeList, setEmployeeList] = useState([
    { name: 'John Smith', rate: 25.00, overtimeRate: 37.50, dayRate: 200.00 },
    { name: 'Jane Doe', rate: 30.00, overtimeRate: 45.00, dayRate: 240.00 },
    { name: 'Mike Johnson', rate: 22.00, overtimeRate: 33.00, dayRate: 176.00 },
  ]);

  // Predefined equipment
  const [equipmentList, setEquipmentList] = useState([
    { name: 'Excavator', dayRate: 500.00 },
    { name: 'Bulldozer', dayRate: 600.00 },
    { name: 'Crane', dayRate: 800.00 },
    { name: 'Dump Truck', dayRate: 400.00 },
  ]);

  const [showEmployeeManager, setShowEmployeeManager] = useState(false);
  const [showEquipmentManager, setShowEquipmentManager] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ name: '', rate: 0, overtimeRate: 0, dayRate: 0 });
  const [newEquipment, setNewEquipment] = useState({ name: '', dayRate: 0 });

  // Create 4 rows for employees initially (will expand as needed)
  const [employeeRows, setEmployeeRows] = useState(
    Array(4).fill(null).map((_, i) => ({
      id: i,
      employee: '',
      dayRate: 0,
      overtimeHours: 0,
      numDays: 0,
      cost: 0
    }))
  );

  // Create 4 rows for equipment initially (will expand as needed)
  const [equipmentRows, setEquipmentRows] = useState(
    Array(4).fill(null).map((_, i) => ({
      id: i,
      equipment: '',
      dayRate: 0,
      numDays: 0,
      cost: 0
    }))
  );

  const [material, setMaterial] = useState(0);
  const [managementFeePercent, setManagementFeePercent] = useState(10);
  const [markupPercent, setMarkupPercent] = useState(0);
  const [saveMessage, setSaveMessage] = useState('');

  // Use refs for export
  const employeeListRef = useRef(employeeList);
  const equipmentListRef = useRef(equipmentList);
  const employeeRowsRef = useRef(employeeRows);
  const equipmentRowsRef = useRef(equipmentRows);
  const materialRef = useRef(material);
  const managementFeePercentRef = useRef(managementFeePercent);
  const markupPercentRef = useRef(markupPercent);

  // Update refs
  useEffect(() => { employeeListRef.current = employeeList; }, [employeeList]);
  useEffect(() => { equipmentListRef.current = equipmentList; }, [equipmentList]);
  useEffect(() => { employeeRowsRef.current = employeeRows; }, [employeeRows]);
  useEffect(() => { equipmentRowsRef.current = equipmentRows; }, [equipmentRows]);
  useEffect(() => { materialRef.current = material; }, [material]);
  useEffect(() => { managementFeePercentRef.current = managementFeePercent; }, [managementFeePercent]);
  useEffect(() => { markupPercentRef.current = markupPercent; }, [markupPercent]);

  // Load data on startup
  useEffect(() => {
    loadData();
  }, []);

  // Auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      saveData();
    }, 500);
    return () => clearTimeout(timer);
  }, [employeeList, equipmentList, employeeRows, equipmentRows, material, managementFeePercent, markupPercent]);

  const saveData = () => {
    try {
      const dataToSave = {
        employeeList,
        equipmentList,
        employeeRows,
        equipmentRows,
        material,
        managementFeePercent,
        markupPercent
      };
      localStorage.setItem('sales-estimator-data', JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  const loadData = () => {
    try {
      const savedData = localStorage.getItem('sales-estimator-data');
      if (savedData) {
        const data = JSON.parse(savedData);
        if (data.employeeList) setEmployeeList(data.employeeList);
        if (data.equipmentList) setEquipmentList(data.equipmentList);
        
        // Only load first 4 employee rows (in case old data has more)
        if (data.employeeRows) {
          const limitedEmployeeRows = data.employeeRows.slice(0, 4);
          setEmployeeRows(limitedEmployeeRows);
        }
        
        // Only load first 4 equipment rows (in case old data has more)
        if (data.equipmentRows) {
          const limitedEquipmentRows = data.equipmentRows.slice(0, 4);
          setEquipmentRows(limitedEquipmentRows);
        }
        
        if (data.material !== undefined) setMaterial(data.material);
        if (data.managementFeePercent !== undefined) setManagementFeePercent(data.managementFeePercent);
        if (data.markupPercent !== undefined) setMarkupPercent(data.markupPercent);
      }
    } catch (error) {
      console.log('No saved data found');
    }
  };

  // Update employee row
  const updateEmployeeRow = (id, field, value) => {
    setEmployeeRows(employeeRows.map(row => {
      if (row.id === id) {
        const updated = { ...row, [field]: value };
        
        // If employee is selected, auto-fill day rate
        if (field === 'employee' && value) {
          const emp = employeeList.find(e => e.name === value);
          if (emp) {
            updated.dayRate = emp.dayRate;
          }
        }
        
        // Calculate cost
        updated.cost = (updated.dayRate * updated.numDays) + (updated.overtimeHours * (updated.dayRate / 8) * 1.5);
        return updated;
      }
      return row;
    }));
  };

  // Update equipment row
  const updateEquipmentRow = (id, field, value) => {
    setEquipmentRows(equipmentRows.map(row => {
      if (row.id === id) {
        const updated = { ...row, [field]: value };
        
        // If equipment is selected, auto-fill day rate
        if (field === 'equipment' && value) {
          const eq = equipmentList.find(e => e.name === value);
          if (eq) {
            updated.dayRate = eq.dayRate;
          }
        }
        
        // Calculate cost
        updated.cost = updated.dayRate * updated.numDays;
        return updated;
      }
      return row;
    }));
  };

  // Calculations
  const totalWages = employeeRows.reduce((sum, row) => sum + row.cost, 0);
  const totalEquipment = equipmentRows.reduce((sum, row) => sum + row.cost, 0);
  const managementFee = totalWages * (managementFeePercent / 100);
  const subtotal = totalWages + totalEquipment + material + managementFee;
  const markupAmount = subtotal * (markupPercent / 100);
  const totalEstimate = subtotal + markupAmount;

  const formatCurrency = (num) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(num);
  };

  // Simple export
  const simpleExport = () => {
    try {
      const currentData = {
        employeeList: employeeListRef.current,
        equipmentList: equipmentListRef.current,
        employeeRows: employeeRowsRef.current,
        equipmentRows: equipmentRowsRef.current,
        material: materialRef.current,
        managementFeePercent: managementFeePercentRef.current,
        markupPercent: markupPercentRef.current
      };
      
      const jsonString = JSON.stringify(currentData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-data-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setSaveMessage('Exported!');
      setTimeout(() => setSaveMessage(''), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  // Simple import
  const simpleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          
          if (data.employeeList) setEmployeeList(data.employeeList);
          if (data.equipmentList) setEquipmentList(data.equipmentList);
          if (data.employeeRows) setEmployeeRows(data.employeeRows);
          if (data.equipmentRows) setEquipmentRows(data.equipmentRows);
          if (data.material !== undefined) setMaterial(data.material);
          if (data.managementFeePercent !== undefined) setManagementFeePercent(data.managementFeePercent);
          if (data.markupPercent !== undefined) setMarkupPercent(data.markupPercent);
          
          localStorage.setItem('sales-estimator-data', JSON.stringify(data));
          
          setSaveMessage('Imported!');
          setTimeout(() => setSaveMessage(''), 2000);
        } catch (err) {
          alert('Import error: ' + err.message);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const clearForm = () => {
    if (confirm('Clear all data?')) {
      setEmployeeRows(Array(4).fill(null).map((_, i) => ({
        id: i,
        employee: '',
        dayRate: 0,
        overtimeHours: 0,
        numDays: 0,
        cost: 0
      })));
      setEquipmentRows(Array(4).fill(null).map((_, i) => ({
        id: i,
        equipment: '',
        dayRate: 0,
        numDays: 0,
        cost: 0
      })));
      setMaterial(0);
      setMarkupPercent(0);
    }
  };

  // Employee management functions
  const addEmployeeToList = () => {
    if (newEmployee.name.trim() !== '') {
      setEmployeeList([...employeeList, newEmployee]);
      employeeListRef.current = [...employeeList, newEmployee];
      setNewEmployee({ name: '', rate: 0, overtimeRate: 0, dayRate: 0 });
      setSaveMessage('Employee added!');
      setTimeout(() => setSaveMessage(''), 1500);
    }
  };

  const removeEmployeeFromList = (employeeName) => {
    const updatedList = employeeList.filter(e => e.name !== employeeName);
    setEmployeeList(updatedList);
    employeeListRef.current = updatedList;
  };

  const updateEmployeeInList = (oldName, field, value) => {
    const updatedList = employeeList.map(e => e.name === oldName ? { ...e, [field]: value } : e);
    setEmployeeList(updatedList);
    employeeListRef.current = updatedList;
  };

  const updateNewEmployeeDayRate = (dayRate) => {
    const hourlyRate = dayRate / 8;
    const otRate = hourlyRate * 1.5;
    setNewEmployee({
      ...newEmployee,
      dayRate: dayRate,
      rate: hourlyRate,
      overtimeRate: otRate
    });
  };

  const updateExistingEmployeeDayRate = (employeeName, dayRate) => {
    const hourlyRate = dayRate / 8;
    const otRate = hourlyRate * 1.5;
    const updatedList = employeeList.map(e => 
      e.name === employeeName 
        ? { ...e, dayRate: dayRate, rate: hourlyRate, overtimeRate: otRate }
        : e
    );
    setEmployeeList(updatedList);
    employeeListRef.current = updatedList;
  };

  // Equipment management functions
  const addEquipmentToList = () => {
    if (newEquipment.name.trim() !== '') {
      setEquipmentList([...equipmentList, newEquipment]);
      equipmentListRef.current = [...equipmentList, newEquipment];
      setNewEquipment({ name: '', dayRate: 0 });
      setSaveMessage('Equipment added!');
      setTimeout(() => setSaveMessage(''), 1500);
    }
  };

  const removeEquipmentFromList = (equipmentName) => {
    const updatedList = equipmentList.filter(e => e.name !== equipmentName);
    setEquipmentList(updatedList);
    equipmentListRef.current = updatedList;
  };

  const updateEquipmentInList = (oldName, field, value) => {
    const updatedList = equipmentList.map(e => e.name === oldName ? { ...e, [field]: value } : e);
    setEquipmentList(updatedList);
    equipmentListRef.current = updatedList;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '1rem' }}>
      {/* Header */}
      <div style={{ background: 'white', padding: '1rem', marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>Sales Estimator</h1>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {saveMessage && <span style={{ fontSize: '0.875rem', color: '#10b981' }}>{saveMessage}</span>}
          <button onClick={simpleImport} style={{ padding: '0.5rem 1rem', background: '#8b5cf6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
            📤 Import
          </button>
          <button onClick={simpleExport} style={{ padding: '0.5rem 1rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
            📥 Export
          </button>
          <button onClick={saveData} style={{ padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Save size={16} /> Save
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        
        {/* Employee Manager Modal */}
        {showEmployeeManager && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', maxWidth: '42rem', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ background: 'linear-gradient(to right, #2563eb, #4f46e5)', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>Manage Employees</h2>
                <button onClick={() => setShowEmployeeManager(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '0.25rem', fontSize: '1.5rem' }}>
                  ×
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', background: '#f9fafb' }}>
                <h3 style={{ fontWeight: 'bold', color: '#1f2937', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                  Current Employees ({employeeList.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {employeeList.map((employee, idx) => (
                    <div key={idx} style={{ background: 'white', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                          type="text"
                          value={employee.name}
                          onChange={(e) => updateEmployeeInList(employee.name, 'name', e.target.value)}
                          style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}
                        />
                        <input
                          type="number"
                          value={employee.dayRate || ''}
                          onChange={(e) => updateExistingEmployeeDayRate(employee.name, parseFloat(e.target.value) || 0)}
                          style={{ width: '5rem', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                          placeholder="Day"
                        />
                        <button
                          onClick={() => removeEmployeeFromList(employee.name)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem', fontSize: '1.25rem' }}
                        >
                          🗑️
                        </button>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem', display: 'flex', gap: '0.75rem' }}>
                        <span>Hr: ${employee.rate.toFixed(2)}</span>
                        <span>OT: ${employee.overtimeRate.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: '#dbeafe', padding: '1rem', borderTop: '2px solid #93c5fd', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}>
                <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem', fontSize: '0.875rem' }}>➕ Add New Employee</h3>
                
                <div style={{ background: '#fef3c7', padding: '0.5rem', borderRadius: '0.25rem', marginBottom: '0.5rem', fontSize: '0.75rem' }}>
                  <strong>Ready to add:</strong> {newEmployee.name || '(no name)'} - ${newEmployee.dayRate || 0}/day
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Employee Name"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                  />
                  <input
                    type="number"
                    placeholder="Day Rate"
                    value={newEmployee.dayRate || ''}
                    onChange={(e) => updateNewEmployeeDayRate(parseFloat(e.target.value) || 0)}
                    style={{ width: '6rem', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                  />
                  <button
                    onClick={addEmployeeToList}
                    style={{ background: '#2563eb', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600', whiteSpace: 'nowrap' }}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.375rem', fontSize: '0.75rem', color: '#374151' }}>
                  <span>Hourly: ${newEmployee.rate.toFixed(2)}</span>
                  <span>OT: ${newEmployee.overtimeRate.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Equipment Manager Modal */}
        {showEquipmentManager && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', maxWidth: '42rem', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ background: 'linear-gradient(to right, #059669, #10b981)', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>Manage Equipment</h2>
                <button onClick={() => setShowEquipmentManager(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '0.25rem', fontSize: '1.5rem' }}>
                  ×
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', background: '#f9fafb' }}>
                <h3 style={{ fontWeight: 'bold', color: '#1f2937', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                  Current Equipment ({equipmentList.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {equipmentList.map((equip, idx) => (
                    <div key={idx} style={{ background: 'white', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                          type="text"
                          value={equip.name}
                          onChange={(e) => updateEquipmentInList(equip.name, 'name', e.target.value)}
                          style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}
                        />
                        <input
                          type="number"
                          value={equip.dayRate || ''}
                          onChange={(e) => updateEquipmentInList(equip.name, 'dayRate', parseFloat(e.target.value) || 0)}
                          style={{ width: '6rem', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                          placeholder="Day Rate"
                        />
                        <button
                          onClick={() => removeEquipmentFromList(equip.name)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem', fontSize: '1.25rem' }}
                        >
                          🗑️
                        </button>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                        <span>Day Rate: ${equip.dayRate.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: '#d1fae5', padding: '1rem', borderTop: '2px solid #6ee7b7', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}>
                <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem', fontSize: '0.875rem' }}>➕ Add New Equipment</h3>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Equipment Name"
                    value={newEquipment.name}
                    onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                    style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                  />
                  <input
                    type="number"
                    placeholder="Day Rate"
                    value={newEquipment.dayRate || ''}
                    onChange={(e) => setNewEquipment({ ...newEquipment, dayRate: parseFloat(e.target.value) || 0 })}
                    style={{ width: '7rem', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.25rem', fontSize: '0.875rem' }}
                  />
                  <button
                    onClick={addEquipmentToList}
                    style={{ background: '#059669', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600', whiteSpace: 'nowrap' }}
                  >
                    Add
                  </button>
                </div>
                <div style={{ marginTop: '0.375rem', fontSize: '0.75rem', color: '#374151' }}>
                  <span>Day Rate: ${newEquipment.dayRate.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Employees Section */}
        <div style={{ padding: '1rem', borderBottom: '2px solid #e5e7eb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>Team/Employee</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => {
                  const newId = Math.max(...employeeRows.map(r => r.id), -1) + 1;
                  setEmployeeRows([...employeeRows, {
                    id: newId,
                    employee: '',
                    dayRate: 0,
                    overtimeHours: 0,
                    numDays: 0,
                    cost: 0
                  }]);
                }}
                style={{ padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600' }}
              >
                + Add Employee
              </button>
              <button 
                onClick={() => setShowEmployeeManager(true)}
                style={{ padding: '0.5rem 1rem', background: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
                Manage Employees
              </button>
              <button onClick={clearForm} style={{ padding: '0.5rem 1rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
                Clear Form
              </button>
            </div>
          </div>
          
          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '30% 15% 15% 15% 20%', gap: '1px', background: '#e5e7eb', border: '1px solid #d1d5db', marginTop: '0.5rem' }}>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Team/Employee</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Day Rate</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Overtime Hours</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Number Days</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Cost</div>
          </div>

          {/* Employee Rows */}
          <div style={{ display: 'grid', gridTemplateColumns: '30% 15% 15% 15% 20%', gap: '1px', background: '#e5e7eb', border: '1px solid #d1d5db', borderTop: 'none' }}>
            {employeeRows.map((row) => (
              <React.Fragment key={row.id}>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <select
                    value={row.employee}
                    onChange={(e) => updateEmployeeRow(row.id, 'employee', e.target.value)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', background: 'white' }}
                  >
                    <option value=""></option>
                    {employeeList.map((emp, i) => (
                      <option key={i} value={emp.name}>{emp.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <input
                    type="number"
                    value={row.dayRate || ''}
                    onChange={(e) => updateEmployeeRow(row.id, 'dayRate', parseFloat(e.target.value) || 0)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', textAlign: 'right' }}
                  />
                </div>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <input
                    type="number"
                    value={row.overtimeHours || ''}
                    onChange={(e) => updateEmployeeRow(row.id, 'overtimeHours', parseFloat(e.target.value) || 0)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', textAlign: 'right' }}
                  />
                </div>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <input
                    type="number"
                    value={row.numDays || ''}
                    onChange={(e) => updateEmployeeRow(row.id, 'numDays', parseFloat(e.target.value) || 0)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', textAlign: 'right' }}
                  />
                </div>
                <div style={{ background: 'white', padding: '0.25rem', display: 'flex', alignItems: 'center', fontSize: '0.875rem' }}>
                  {formatCurrency(row.cost)}
                </div>
              </React.Fragment>
            ))}
          </div>

          {/* Total Wages */}
          <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f3f4f6', border: '1px solid #d1d5db', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
            <span>Total Wages</span>
            <span>{formatCurrency(totalWages)}</span>
          </div>
        </div>

        {/* Equipment Section */}
        <div style={{ padding: '1rem', borderBottom: '2px solid #e5e7eb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>Equipment</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => {
                  const newId = Math.max(...equipmentRows.map(r => r.id), -1) + 1;
                  setEquipmentRows([...equipmentRows, {
                    id: newId,
                    equipment: '',
                    dayRate: 0,
                    numDays: 0,
                    cost: 0
                  }]);
                }}
                style={{ padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600' }}
              >
                + Add Equipment
              </button>
              <button 
                onClick={() => setShowEquipmentManager(true)}
                style={{ padding: '0.5rem 1rem', background: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}>
                Manage Equipment
              </button>
            </div>
          </div>
          
          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '40% 20% 20% 20%', gap: '1px', background: '#e5e7eb', border: '1px solid #d1d5db', marginTop: '0.5rem' }}>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Equipment</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Day Rate</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Number Days</div>
            <div style={{ background: '#f3f4f6', padding: '0.5rem', fontWeight: '600', fontSize: '0.875rem' }}>Cost</div>
          </div>

          {/* Equipment Rows */}
          <div style={{ display: 'grid', gridTemplateColumns: '40% 20% 20% 20%', gap: '1px', background: '#e5e7eb', border: '1px solid #d1d5db', borderTop: 'none' }}>
            {equipmentRows.map((row) => (
              <React.Fragment key={row.id}>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <select
                    value={row.equipment}
                    onChange={(e) => updateEquipmentRow(row.id, 'equipment', e.target.value)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', background: 'white' }}
                  >
                    <option value=""></option>
                    {equipmentList.map((eq, i) => (
                      <option key={i} value={eq.name}>{eq.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <input
                    type="number"
                    value={row.dayRate || ''}
                    onChange={(e) => updateEquipmentRow(row.id, 'dayRate', parseFloat(e.target.value) || 0)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', textAlign: 'right' }}
                  />
                </div>
                <div style={{ background: 'white', padding: '0.25rem' }}>
                  <input
                    type="number"
                    value={row.numDays || ''}
                    onChange={(e) => updateEquipmentRow(row.id, 'numDays', parseFloat(e.target.value) || 0)}
                    style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', fontSize: '0.875rem', textAlign: 'right' }}
                  />
                </div>
                <div style={{ background: 'white', padding: '0.25rem', display: 'flex', alignItems: 'center', fontSize: '0.875rem' }}>
                  {formatCurrency(row.cost)}
                </div>
              </React.Fragment>
            ))}
          </div>

          {/* Total Equipment */}
          <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f3f4f6', border: '1px solid #d1d5db', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
            <span>Total Equipment</span>
            <span>{formatCurrency(totalEquipment)}</span>
          </div>
        </div>

        {/* Summary Section */}
        <div style={{ padding: '1rem' }}>
          <div style={{ maxWidth: '600px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '60% 40%', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ padding: '0.5rem', background: '#f3f4f6', fontWeight: '600' }}>Wages</div>
              <div style={{ padding: '0.5rem', background: 'white', border: '1px solid #d1d5db', textAlign: 'right' }}>{formatCurrency(totalWages)}</div>
              
              <div style={{ padding: '0.5rem', background: '#f3f4f6', fontWeight: '600' }}>Equipment</div>
              <div style={{ padding: '0.5rem', background: 'white', border: '1px solid #d1d5db', textAlign: 'right' }}>{formatCurrency(totalEquipment)}</div>
              
              <div style={{ padding: '0.5rem', background: '#f3f4f6', fontWeight: '600' }}>Material</div>
              <div style={{ padding: '0.25rem', background: 'white' }}>
                <input
                  type="number"
                  value={material || ''}
                  onChange={(e) => setMaterial(parseFloat(e.target.value) || 0)}
                  style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', textAlign: 'right' }}
                />
              </div>
              
              <div style={{ padding: '0.5rem', background: '#f3f4f6', fontWeight: '600' }}>Management Fee</div>
              <div style={{ padding: '0.5rem', background: 'white', border: '1px solid #d1d5db', textAlign: 'right' }}>{formatCurrency(managementFee)}</div>
              
              <div style={{ padding: '0.5rem', background: '#f3f4f6', fontWeight: '600' }}>% Markup</div>
              <div style={{ padding: '0.25rem', background: 'white' }}>
                <input
                  type="number"
                  value={markupPercent || ''}
                  onChange={(e) => setMarkupPercent(parseFloat(e.target.value) || 0)}
                  style={{ width: '100%', padding: '0.25rem', border: '1px solid #d1d5db', textAlign: 'right' }}
                />
              </div>
            </div>

            <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#2563eb', color: 'white', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.25rem' }}>
              <span>Total Estimate</span>
              <span>{formatCurrency(totalEstimate)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SalesEstimator;



