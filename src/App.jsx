import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, Plus } from 'lucide-react';
import './index.css';

// Initial columns setup
const initialColumns = {
  now: {
    id: 'now',
    title: 'Now',
    taskIds: [],
  },
  soon: {
    id: 'soon',
    title: 'Soon',
    taskIds: [],
  },
  later: {
    id: 'later',
    title: 'Later',
    taskIds: [],
  },
};

const initialData = {
  tasks: {},
  columns: initialColumns,
  columnOrder: ['now', 'soon', 'later'],
};

function App() {
  const [data, setData] = useState(initialData);
  const [newTaskContent, setNewTaskContent] = useState({ now: '', soon: '', later: '' });

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const startColumn = data.columns[source.droppableId];
    const finishColumn = data.columns[destination.droppableId];

    // Moving within the same column
    if (startColumn === finishColumn) {
      const newTaskIds = Array.from(startColumn.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = {
        ...startColumn,
        taskIds: newTaskIds,
      };

      const newState = {
        ...data,
        columns: {
          ...data.columns,
          [newColumn.id]: newColumn,
        },
      };

      setData(newState);
      return;
    }

    // Moving from one column to another
    const startTaskIds = Array.from(startColumn.taskIds);
    startTaskIds.splice(source.index, 1);
    const newStart = {
      ...startColumn,
      taskIds: startTaskIds,
    };

    const finishTaskIds = Array.from(finishColumn.taskIds);
    finishTaskIds.splice(destination.index, 0, draggableId);
    const newFinish = {
      ...finishColumn,
      taskIds: finishTaskIds,
    };

    // Update the task's column reference (for display purposes)
    const updatedTask = {
      ...data.tasks[draggableId],
      columnId: destination.droppableId
    };

    const newState = {
      ...data,
      tasks: {
        ...data.tasks,
        [draggableId]: updatedTask
      },
      columns: {
        ...data.columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish,
      },
    };
    setData(newState);
  };

  const addTask = (columnId) => {
    const content = newTaskContent[columnId].trim();
    if (!content) return;

    const newTaskId = uuidv4();
    const now = new Date();
    
    // Format timestamp nicely
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateString = now.toLocaleDateString([], { month: 'short', day: 'numeric' });

    const newTask = {
      id: newTaskId,
      content: content,
      columnId: columnId,
      timestamp: `${dateString}, ${timeString}`
    };

    const column = data.columns[columnId];
    const newTaskIds = Array.from(column.taskIds);
    newTaskIds.push(newTaskId); // Add to end

    const newState = {
      ...data,
      tasks: {
        ...data.tasks,
        [newTaskId]: newTask,
      },
      columns: {
        ...data.columns,
        [columnId]: {
          ...column,
          taskIds: newTaskIds,
        },
      },
    };

    setData(newState);
    setNewTaskContent({ ...newTaskContent, [columnId]: '' });
  };

  const deleteTask = (taskId, columnId) => {
    // Remove from tasks
    const newTasks = { ...data.tasks };
    delete newTasks[taskId];

    // Remove from column
    const column = data.columns[columnId];
    const newTaskIds = column.taskIds.filter(id => id !== taskId);

    const newState = {
      ...data,
      tasks: newTasks,
      columns: {
        ...data.columns,
        [columnId]: {
          ...column,
          taskIds: newTaskIds,
        },
      },
    };

    setData(newState);
  };

  return (
    <>
      <header className="app-header">
        <img src="/logo.png" alt="Wahala Sorter Logo" className="logo-img" />
        <h1 className="app-title">Wahala Sorter</h1>
      </header>

      <div className="board-container">
        <DragDropContext onDragEnd={onDragEnd}>
          {data.columnOrder.map((columnId) => {
            const column = data.columns[columnId];
            const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

            return (
              <div key={column.id} className="column">
                <div className="column-header">
                  <h2 className="column-title">{column.title}</h2>
                  <span className="task-count">{tasks.length}</span>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      className={`task-list ${snapshot.isDraggingOver ? 'is-dragging-over' : ''}`}
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      {tasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              className={`task-card ${snapshot.isDragging ? 'is-dragging' : ''}`}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{ ...provided.draggableProps.style }}
                            >
                              <div className="task-header">
                                <span className="task-title">{task.content}</span>
                                <button 
                                  className="task-delete"
                                  onClick={() => deleteTask(task.id, column.id)}
                                  title="Delete task"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                              <div className="task-meta">
                                <span className="task-column-badge">{data.columns[task.columnId].title}</span>
                                <span className="task-time">{task.timestamp}</span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                <div className="add-task-form">
                  <input
                    type="text"
                    className="add-task-input"
                    placeholder="Add a new wahala..."
                    value={newTaskContent[column.id]}
                    onChange={(e) => setNewTaskContent({ ...newTaskContent, [column.id]: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && addTask(column.id)}
                  />
                  <button 
                    className="add-task-btn" 
                    onClick={() => addTask(column.id)}
                    disabled={!newTaskContent[column.id].trim()}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            );
          })}
        </DragDropContext>
      </div>
    </>
  );
}

export default App;
