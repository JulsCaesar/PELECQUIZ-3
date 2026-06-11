import React, { useState, useEffect } from 'react';
import './App.css';

// Define the API URL using environment variables
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  
  // Sorting states
  const [activeSortBy, setActiveSortBy] = useState('date'); // 'date' or 'name'
  const [activeSortOrder, setActiveSortOrder] = useState('desc'); // 'asc' or 'desc'
  const [completedSortBy, setCompletedSortBy] = useState('date'); // 'date' or 'name'
  const [completedSortOrder, setCompletedSortOrder] = useState('desc'); // 'asc' or 'desc'

  // Fetch Tasks
  useEffect(() => {
    fetch(`${API_URL}/api/tasks/`)
      .then((response) => response.json())
      .then((data) => setTasks(data))
      .catch((error) => console.error('Error fetching tasks:', error));
  }, []);

  // Add New Task
  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;

    fetch(`${API_URL}/api/tasks/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTaskTitle, is_completed: false }),
    })
      .then((response) => response.json())
      .then((data) => {
        setTasks([...tasks, data]);
        setNewTaskTitle('');
      })
      .catch((error) => console.error('Error adding task:', error));
  };

  // Toggle Task Selection (checkbox click)
  const handleTaskSelect = (taskId) => {
    setSelectedTaskIds(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
  };

  // Mark Multiple Tasks as Done
  const handleMarkAsDone = () => {
    if (selectedTaskIds.length === 0) return;

    const updatePromises = selectedTaskIds.map(taskId => {
      return fetch(`${API_URL}/api/tasks/${taskId}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed: true }),
      });
    });

    Promise.all(updatePromises)
      .then(responses => {
        return Promise.all(responses.map(response => response.json()));
      })
      .then(updatedTasks => {
        setTasks(tasks.map(task => {
          const updatedTask = updatedTasks.find(ut => ut.id === task.id);
          return updatedTask ? updatedTask : task;
        }));
        setSelectedTaskIds([]);
      })
      .catch((error) => console.error('Error updating tasks:', error));
  };

  // Sorting function
  const sortTasks = (tasksToSort, sortBy, sortOrder) => {
    return [...tasksToSort].sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'name') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'date') {
        // Use created date (id can be used as proxy for creation order) or completed_at
        const dateA = a.completed_at || a.id;
        const dateB = b.completed_at || b.id;
        
        if (dateA < dateB) {
          comparison = -1;
        } else if (dateA > dateB) {
          comparison = 1;
        } else {
          comparison = 0;
        }
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  };

  // Helper to format the date nicely
  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric', 
      hour: '2-digit', minute: '2-digit' 
    });
  };

  // Separate active and completed tasks
  const activeTasks = tasks.filter(task => !task.is_completed);
  const completedTasks = tasks.filter(task => task.is_completed);
  
  // Sort tasks
  const sortedActiveTasks = sortTasks(activeTasks, activeSortBy, activeSortOrder);
  const sortedCompletedTasks = sortTasks(completedTasks, completedSortBy, completedSortOrder);

  return (
    <div className="app-container">
      <h1 className="app-title">Task Manager</h1>
      
      <div className="input-group">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="What needs to be done?"
          onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
        />
        <button className="add-btn" onClick={handleAddTask}>Add Task</button>
        <button 
          className={`done-btn ${selectedTaskIds.length > 0 ? 'active' : ''}`} 
          onClick={handleMarkAsDone}
          disabled={selectedTaskIds.length === 0}
        >
          Done {selectedTaskIds.length > 0 && `(${selectedTaskIds.length})`}
        </button>
      </div>

      {/* Active Tasks List */}
      <div className="tasks-section">
        <div className="section-header">
          <h2 className="section-title">Active Tasks</h2>
          <div className="sort-controls">
            <select 
              value={activeSortBy} 
              onChange={(e) => setActiveSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="date">Sort by Date</option>
              <option value="name">Sort by Name</option>
            </select>
            <button 
              onClick={() => setActiveSortOrder(activeSortOrder === 'asc' ? 'desc' : 'asc')}
              className="sort-order-btn"
              title={`Sort ${activeSortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              {activeSortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>
        
        {selectedTaskIds.length > 0 && (
          <p className="selection-info">{selectedTaskIds.length} task(s) selected</p>
        )}
        
        <ul className="task-list">
          {activeTasks.length === 0 && <p className="empty-state">No active tasks. Add one above!</p>}
          
          {sortedActiveTasks.map((task) => (
            <li 
              key={task.id} 
              className={`task-item ${selectedTaskIds.includes(task.id) ? 'selected' : ''}`}
            >
              <div className="task-content">
                <label className="checkbox-container">
                  <input 
                    type="checkbox" 
                    checked={selectedTaskIds.includes(task.id)}
                    onChange={() => handleTaskSelect(task.id)}
                  />
                  <span className="checkmark"></span>
                </label>
                <span className="task-title">{task.title}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Completed Tasks List */}
      {completedTasks.length > 0 && (
        <div className="completed-section">
          <div className="section-header">
            <h2 className="section-title completed-title">✓ Completed Tasks</h2>
            <div className="sort-controls">
              <select 
                value={completedSortBy} 
                onChange={(e) => setCompletedSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
              </select>
              <button 
                onClick={() => setCompletedSortOrder(completedSortOrder === 'asc' ? 'desc' : 'asc')}
                className="sort-order-btn"
                title={`Sort ${completedSortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              >
                {completedSortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
          
          <ul className="completed-list">
            {sortedCompletedTasks.map((task) => (
              <li key={task.id} className="completed-item">
                <span className="completed-title-text">{task.title}</span>
                <span className="completed-time">
                  Finished at {formatDateTime(task.completed_at)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;