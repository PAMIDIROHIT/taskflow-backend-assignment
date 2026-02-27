import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const TaskList = ({ tasks, onEdit, onDelete }) => {
    const { user } = useContext(AuthContext);

    if (!tasks || tasks.length === 0) {
        return <p>No tasks found.</p>;
    }

    return (
        <div>
            {tasks.map((task) => (
                <div key={task._id} style={{ border: '1px solid #ddd', padding: '1rem', marginBottom: '1rem', borderRadius: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0 }}>{task.title}</h4>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <span style={{ padding: '2px 8px', background: '#eee', borderRadius: '4px', fontSize: '0.8rem' }}>
                                Status: {task.status}
                            </span>
                            <span style={{ padding: '2px 8px', background: '#eee', borderRadius: '4px', fontSize: '0.8rem' }}>
                                Priority: {task.priority}
                            </span>
                        </div>
                    </div>
                    <p style={{ margin: '10px 0' }}>{task.description || 'No description provided.'}</p>

                    {/* Admin owner view display */}
                    {user?.role === 'admin' && task.user && (
                        <p style={{ fontSize: '0.8rem', color: '#666' }}>
                            Owner: i{task.user.name} ({task.user.email})
                        </p>
                    )}

                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button onClick={() => onEdit(task)}>Edit</button>
                        <button onClick={() => onDelete(task._id)} style={{ color: 'red' }}>Delete</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TaskList;
