import React, { useState, useEffect } from 'react';

const TaskForm = ({ onSubmit, defaultValues = null }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('pending');
    const [priority, setPriority] = useState('medium');

    useEffect(() => {
        if (defaultValues) {
            setTitle(defaultValues.title || '');
            setDescription(defaultValues.description || '');
            setStatus(defaultValues.status || 'pending');
            setPriority(defaultValues.priority || 'medium');
        } else {
            setTitle('');
            setDescription('');
            setStatus('pending');
            setPriority('medium');
        }
    }, [defaultValues]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ title, description, status, priority });
        if (!defaultValues) {
            // Reset if it's a new task creation
            setTitle('');
            setDescription('');
            setStatus('pending');
            setPriority('medium');
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem' }}>
            <h3>{defaultValues ? 'Edit Task' : 'Create New Task'}</h3>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Title:</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    style={{ width: '100%', padding: '5px' }}
                />
            </div>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Description:</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ width: '100%', padding: '5px' }}
                />
            </div>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Status:</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: '5px' }}>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
            </div>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Priority:</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: '5px' }}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>
            <button type="submit" style={{ padding: '8px 16px' }}>
                {defaultValues ? 'Update Task' : 'Submit Task'}
            </button>
        </form>
    );
};

export default TaskForm;
