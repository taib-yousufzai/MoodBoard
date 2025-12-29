import React, { useState, useRef, useEffect } from 'react';

const EditableText = ({ 
    value, 
    onChange, 
    className = '', 
    placeholder = 'Click to edit...', 
    multiline = false,
    maxLength = null,
    disabled = false 
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value || '');
    const inputRef = useRef(null);

    useEffect(() => {
        setEditValue(value || '');
    }, [value]);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            if (multiline) {
                inputRef.current.select();
            } else {
                inputRef.current.setSelectionRange(0, inputRef.current.value.length);
            }
        }
    }, [isEditing, multiline]);

    const handleClick = () => {
        if (!disabled) {
            setIsEditing(true);
        }
    };

    const handleSave = () => {
        setIsEditing(false);
        if (onChange && editValue !== value) {
            onChange(editValue);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditValue(value || '');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !multiline) {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            handleCancel();
        } else if (e.key === 'Enter' && multiline && e.ctrlKey) {
            e.preventDefault();
            handleSave();
        }
    };

    const handleBlur = () => {
        handleSave();
    };

    if (isEditing) {
        const Component = multiline ? 'textarea' : 'input';
        return (
            <Component
                ref={inputRef}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                className={`${className} bg-white border-2 border-blue-300 rounded px-2 py-1 outline-none focus:border-blue-500 resize-none`}
                placeholder={placeholder}
                maxLength={maxLength}
                rows={multiline ? 3 : undefined}
                style={multiline ? { minHeight: '60px' } : {}}
            />
        );
    }

    return (
        <span
            onClick={handleClick}
            className={`${className} ${!disabled ? 'cursor-pointer hover:bg-blue-50 hover:bg-opacity-50 rounded px-1 transition-colors' : ''} ${!value ? 'text-gray-400' : ''}`}
            title={!disabled ? 'Click to edit' : ''}
        >
            {value || placeholder}
        </span>
    );
};

export default EditableText;