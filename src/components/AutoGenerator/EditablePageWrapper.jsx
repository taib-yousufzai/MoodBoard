import React from 'react';
import EditableText from './EditableText';
import useAutoGeneratorStore from '../../store/autoGeneratorStore';

// Higher-order component to make any text editable
export const withEditableText = (WrappedComponent) => {
    return function EditableComponent(props) {
        const { updateProposalText } = useAutoGeneratorStore();
        
        // Create editable text helper
        const createEditableText = (value, path, options = {}) => (
            <EditableText
                value={value}
                onChange={(newValue) => updateProposalText(path, newValue)}
                className={options.className || ''}
                multiline={options.multiline || false}
                placeholder={options.placeholder}
                maxLength={options.maxLength}
            />
        );
        
        return (
            <WrappedComponent 
                {...props} 
                createEditableText={createEditableText}
            />
        );
    };
};

// Utility function to make text editable in existing components
export const makeTextEditable = (text, path, options = {}) => {
    const { updateProposalText } = useAutoGeneratorStore();
    
    return (
        <EditableText
            value={text}
            onChange={(value) => updateProposalText(path, value)}
            className={options.className || ''}
            multiline={options.multiline || false}
            placeholder={options.placeholder}
            maxLength={options.maxLength}
        />
    );
};

export default EditableText;