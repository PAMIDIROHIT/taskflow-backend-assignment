import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filters
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    // Edit state
    const [editingTask, setEditingTask] = useState(null);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            let url = '/tasks?';
            if (statusFilter) url += `status=${statusFilter}&`;
            if (priorityFilter) url += `priority=${priorityFilter}&`;

            const response = await api.get(url);
            if (response.data.success) {
                setTasks(response.data.data.tasks);
            }
        } catch (err) {
            setError('Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [statusFilter, priorityFilter]);

    const handleCreateTask = async (taskData) => {
        try {
            const response = await api.post('/tasks', taskData);
            if (response.data.success) {
                fetchTasks(); // Refresh list
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task');
        }
    };

    const handleUpdateTask = async (taskData) => {
        try {
            const response = await api.put(`/tasks/${editingTask._id}`, taskData);
            if (response.data.success) {
                setEditingTask(null);
                fetchTasks(); // Refresh list
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update task');
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;

        try {
            const response = await api.delete(`/tasks/${taskId}`);
            if (response.data.success) {
                fetchTasks(); // Refresh list
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete task');
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' }}>
            <h2>Dashboard</h2>
            {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

            <TaskForm
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                defaultValues={editingTask}
            />

            {editingTask && (
                <button
                    onClick={() => setEditingTask(null)}
                    style={{ marginBottom: '1rem', padding: '5px 10px' }}
                >
                    Cancel Edit
                </button>
            )}

            <div style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ccc', background: '#f9f9f9' }}>
                <h3>Filter Tasks</h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div>
                        <label>Status: </label>
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                            <option value="">All</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <div>
                        <label>Priority: </label>
                        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
                            <option value="">All</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <p>Loading tasks...</p>
            ) : (
                <TaskList
                    tasks={tasks}
                    onEdit={setEditingTask}
                    onDelete={handleDeleteTask}
                />
            )}
        </div>
    );
};

export default Dashboard;
