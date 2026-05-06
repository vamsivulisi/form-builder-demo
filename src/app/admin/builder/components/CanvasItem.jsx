import React from 'react';
import { useDrop } from 'react-dnd';
import * as C from "../../../../util/constants";
import { styles } from '@/util/styles';

export const CanvasItem = ({
  field,
  selectedFieldId,
  onSelect,
  onDelete,
  onDropItem,
  updateFieldValue
}) => {
  const isSelected = selectedFieldId === field.id;

  // Drag and Drop logic for nested fields (e.g., row, sections)
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: C.ITEM_TYPE,
    drop: (item) => onDropItem(item.type, field.id), // When a field is dropped, insert it
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop(),
    }),
  }), [field.id, onDropItem]);

  const renderField = (field) => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'number':
      case 'password':
        return <input type={field.type} placeholder={field.placeholder || ''} value={field.value || ''} onChange={(e) => updateFieldValue(field.id, e.target.value)} />;
      case 'textarea':
        return <textarea placeholder={field.placeholder || ''} value={field.value || ''} onChange={(e) => updateFieldValue(field.id, e.target.value)} />;
      case 'select':
        return (
          <select value={field.value || ''} onChange={(e) => updateFieldValue(field.id, e.target.value)}>
            {(field.props?.options || []).map((option, idx) => (
              <option key={idx} value={option.value}>{option.label}</option>
            ))}
          </select>
        );
      case 'checkbox':
        return <input type="checkbox" checked={field.value || false} onChange={(e) => updateFieldValue(field.id, e.target.checked)} />;
      case 'radio':
        return (field.props?.options || []).map((option, idx) => (
          <label key={idx}>
            <input
              type="radio"
              name={field.id}
              value={option.value}
              checked={field.value === option.value}
              onChange={() => updateFieldValue(field.id, option.value)}
            />
            {option.label}
          </label>
        ));
      default:
        return <div>{field.type}</div>;
    }
  };

  return (
    <div
      ref={drop}
      style={{
        ...styles.canvasItem,
        border: isSelected ? '2px solid #007bff' : '1px solid #ddd',
        backgroundColor: isOver && canDrop ? '#e8f4ff' : '#fff',
        gridColumn: `span ${field.width || 12}`,
      }}
      onClick={() => onSelect(field)}
    >
      <button 
        style={styles.deleteBtn}
        onClick={(e) => { e.stopPropagation(); onDelete(field.id); }}
      >
        ✕
      </button>
      <div>
        <strong>{field.label}</strong> {field.required && <span style={{ color: 'red' }}>*</span>}
        {renderField(field)}
      </div>

      {/* If this is a row, render nested fields */}
      {field.children && field.children.length > 0 && (
        <div style={styles.nestedGridLayer}>
          {field.children.map((child) => (
            <CanvasItem
              key={child.id}
              field={child}
              selectedFieldId={selectedFieldId}
              onSelect={onSelect}
              onDelete={onDelete}
              onDropItem={onDropItem}
              updateFieldValue={updateFieldValue}
            />
          ))}
        </div>
      )}
    </div>
  );
};