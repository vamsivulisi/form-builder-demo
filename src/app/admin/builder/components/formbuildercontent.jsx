import React, { useState } from 'react';
import { useDrop } from 'react-dnd';
import { PaletteItem } from './PaletteItem';
import { PropertiesPanel } from './PropertiesPanel';
import * as C from "../../../../util/constants";
import { styles } from '@/util/styles';
import { CanvasItem } from './CanvasItem';
import GridLayout, { useContainerWidth } from 'react-grid-layout';

// Main Form Builder Component
export function FormBuilderContent() {
  const [formFields, setFormFields] = useState([]);
  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {width, containerRef, mounted} = useContainerWidth();

  // Helper function to find a field by its ID in a potentially nested tree
  const findFieldById = (fields, id) => {
    for (const field of fields) {
      if (field.id === id) return field;
      if (field.children) {
        const found = findFieldById(field.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Drag-and-drop hook
  const [{ isOver }, drop] = useDrop(() => ({
    accept: C.ITEM_TYPE,
    drop: (item) => {
      addFieldToCanvas(item.type);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
    }),
  }));

  // Function to add a field to the canvas
  const addFieldToCanvas = (type, parentId = null) => {
    const template = C.ELEMENT_TYPES.find((el) => el.type === type);
    const newField = {
      id: `field_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: type,
      label: `New ${template.label}`,
      width: 12,
      ...(type === 'row' ? { children: [] } : { placeholder: '', required: false }),
    };

    setFormFields((prev) => [...prev, newField]);
    setSelectedFieldId(newField.id);
  };

  // Function to remove a field
  const handleRemoveField = (id) => {
    setFormFields((prev) => prev.filter((item) => item.id !== id));
    if (selectedFieldId === id) setSelectedFieldId(null);
  };

  // Function to save field properties
  const handleSaveProperties = (updatedField) => {
    setFormFields((prev) =>
      prev.map((item) => (item.id === updatedField.id ? updatedField : item))
    );
  };

  // Find the selected field's data
  const selectedFieldData = findFieldById(formFields, selectedFieldId);

  // Function to handle form publishing (simulated)
  const handlePublish = async () => {
    const formSchema = {
      formId: `form_${Date.now()}`,
      createdAt: new Date().toISOString(),
      fields: formFields,
    };

    try {
      const response = await fetch('/api/forms/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formSchema),
      });

      const result = await response.json();

      if (response.ok) {
        alert('Form successfully generated!');
      } else {
        alert(`Failed to publish form: ${result.error}`);
      }
    } catch (error) {
      console.error('Frontend Error:', error);
      alert('Network error while contacting the Node layer.');
    }
  };

  return (
    <>
      <div style={styles.header}>
        <h2 style={styles.h2}>Drag & Drop Form Builder (Nested)</h2>
        <button style={styles.publishBtn} onClick={handlePublish}>🚀 Publish</button>
      </div>

      <div style={styles.container}>
        {/* Left Section (Palette for fields) */}
        <div style={styles.sidebar}>
          <h3>Elements</h3>
          {C.ELEMENT_TYPES.map((element) => (
            <PaletteItem key={element.type} element={element} />
          ))}
        </div>

        {/* Center Section (Canvas to drop and arrange fields) */}
        <div
          ref={drop}
          style={{ ...styles.canvas, backgroundColor: isOver ? '#e8f4ff' : '#fafafa' }}
          onClick={() => setSelectedFieldId(null)}
        >
          <div ref={containerRef}>
          {formFields.length === 0 ? (
            <div style={styles.emptyState}>Drop elements here</div>
          ) : (
            <GridLayout
              className="layout"
              cols={12}
              rowHeight={100}
              gridConfig={{cols:12, rowHeight:60}}
              width={width}
              isDraggable={true}
              isResizable={true}
            >
              {formFields.map((field) => (
                <div
                  key={field.id}
                  data-grid={{ i: field.id, x: 0, y: 0, w: 12, h: 2 }}
                >
                  <CanvasItem
                    field={field}
                    selectedFieldId={selectedFieldId}
                    onSelect={(f) => setSelectedFieldId(f.id)}
                    onDelete={handleRemoveField}
                    onDropItem={addFieldToCanvas}
                    updateFieldValue={(id, value) => {
                      setFormFields((prev) =>
                        prev.map((item) =>
                          item.id === id ? { ...item, value } : item
                        )
                      );
                    }}
                  />
                </div>
              ))}
            </GridLayout>
          )}
          </div>
        </div>

        {/* Right Section (Properties panel for selected field) */}
        <PropertiesPanel
          selectedField={selectedFieldData}
          onSave={handleSaveProperties}
        />
      </div>

      {/* JSON Publish Modal */}
      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3>Published Form JSON</h3>
            <pre style={styles.jsonBox}>
              {JSON.stringify({ formId: `form_${Date.now()}`, fields: formFields }, null, 2)}
            </pre>
            <button style={styles.closeBtn} onClick={() => setIsModalOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}