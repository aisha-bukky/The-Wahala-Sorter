import { useState, useEffect, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { v4 as uuidv4 } from "uuid";
import { Trash2, Plus } from "lucide-react";
import "./index.css";

const STORAGE_KEY = "wahala-sorter-data";

// Initial columns setup
const initialColumns = {
  now: {
    id: "now",
    title: "Now",
    taskIds: [],
  },
  soon: {
    id: "soon",
    title: "Soon",
    taskIds: [],
  },
  later: {
    id: "later",
    title: "Later",
    taskIds: [],
  },
};

const initialData = {
  tasks: {},
  columns: initialColumns,
  columnOrder: ["now", "soon", "later"],
};

const initialTaskInputs = Object.fromEntries(
  initialData.columnOrder.map((columnId) => [columnId, ""]),
);

function App() {
  const [data, setData] = useState(() => {
    if (typeof window === "undefined") return initialData;

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : initialData;
    } catch {
      return initialData;
    }
  });

  const [newTaskContent, setNewTaskContent] = useState(initialTaskInputs);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const onDragEnd = useCallback(
    (result) => {
      const { destination, source, draggableId } = result;

      if (!destination) return;
      if (
        destination.droppableId === source.droppableId &&
        destination.index === source.index
      ) {
        return;
      }

      const startColumn = data.columns[source.droppableId];
      const finishColumn = data.columns[destination.droppableId];

      if (startColumn === finishColumn) {
        const newTaskIds = Array.from(startColumn.taskIds);
        newTaskIds.splice(source.index, 1);
        newTaskIds.splice(destination.index, 0, draggableId);

        const newColumn = {
          ...startColumn,
          taskIds: newTaskIds,
        };

        setData((prevData) => ({
          ...prevData,
          columns: {
            ...prevData.columns,
            [newColumn.id]: newColumn,
          },
        }));
        return;
      }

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

      const updatedTask = {
        ...data.tasks[draggableId],
        columnId: destination.droppableId,
      };

      setData((prevData) => ({
        ...prevData,
        tasks: {
          ...prevData.tasks,
          [draggableId]: updatedTask,
        },
        columns: {
          ...prevData.columns,
          [newStart.id]: newStart,
          [newFinish.id]: newFinish,
        },
      }));
    },
    [data],
  );

  const addTask = useCallback(
    (columnId) => {
      const content = newTaskContent[columnId].trim();
      if (!content) return;

      const newTaskId = uuidv4();
      const now = new Date();
      const timeString = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const dateString = now.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });

      const newTask = {
        id: newTaskId,
        content,
        columnId,
        timestamp: `${dateString}, ${timeString}`,
      };

      setData((prevData) => {
        const column = prevData.columns[columnId];
        const newTaskIds = [...column.taskIds, newTaskId];

        return {
          ...prevData,
          tasks: {
            ...prevData.tasks,
            [newTaskId]: newTask,
          },
          columns: {
            ...prevData.columns,
            [columnId]: {
              ...column,
              taskIds: newTaskIds,
            },
          },
        };
      });

      setNewTaskContent((prevContent) => ({
        ...prevContent,
        [columnId]: "",
      }));
    },
    [newTaskContent],
  );

  const deleteTask = useCallback((taskId, columnId) => {
    setData((prevData) => {
      const newTasks = { ...prevData.tasks };
      delete newTasks[taskId];

      const column = prevData.columns[columnId];
      const newTaskIds = column.taskIds.filter((id) => id !== taskId);

      return {
        ...prevData,
        tasks: newTasks,
        columns: {
          ...prevData.columns,
          [columnId]: {
            ...column,
            taskIds: newTaskIds,
          },
        },
      };
    });
  }, []);

  const handleInputChange = useCallback((columnId, value) => {
    setNewTaskContent((prevContent) => ({
      ...prevContent,
      [columnId]: value,
    }));
  }, []);

  return (
    <>
      <header className="app-header">
        <img src="/logo.png" alt="Wahala Sorter logo" className="logo-img" />
        <div>
          <h1 className="app-title">Wahala Sorter</h1>
          <p className="app-subtitle">
            Drag and organize your wahala with ease.
          </p>
        </div>
      </header>

      <main className="board-container" aria-label="Wahala Sorter task board">
        <DragDropContext onDragEnd={onDragEnd}>
          {data.columnOrder.map((columnId) => {
            const column = data.columns[columnId];
            const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

            return (
              <section
                key={column.id}
                className="column"
                aria-labelledby={`${column.id}-heading`}
              >
                <div className="column-header">
                  <h2 id={`${column.id}-heading`} className="column-title">
                    {column.title}
                  </h2>
                  <span className="task-count" aria-live="polite">
                    {tasks.length}
                  </span>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      className={`task-list ${snapshot.isDraggingOver ? "is-dragging-over" : ""}`}
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      aria-label={`${column.title} tasks`}
                    >
                      {tasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              className={`task-card ${snapshot.isDragging ? "is-dragging" : ""}`}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{ ...provided.draggableProps.style }}
                            >
                              <div className="task-header">
                                <span className="task-title">
                                  {task.content}
                                </span>
                                <button
                                  type="button"
                                  className="task-delete"
                                  onClick={() => deleteTask(task.id, column.id)}
                                  title="Delete task"
                                  aria-label={`Delete task: ${task.content}`}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                              <div className="task-meta">
                                <span className="task-column-badge">
                                  {data.columns[task.columnId].title}
                                </span>
                                <span className="task-time">
                                  {task.timestamp}
                                </span>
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
                  <label
                    className="visually-hidden"
                    htmlFor={`${column.id}-input`}
                  >
                    Add a new task to {column.title}
                  </label>
                  <input
                    type="text"
                    id={`${column.id}-input`}
                    className="add-task-input"
                    placeholder="Add a new wahala..."
                    value={newTaskContent[column.id]}
                    onChange={(e) =>
                      handleInputChange(column.id, e.target.value)
                    }
                    onKeyDown={(e) => e.key === "Enter" && addTask(column.id)}
                    aria-label={`Add a new task to ${column.title}`}
                  />
                  <button
                    type="button"
                    className="add-task-btn"
                    onClick={() => addTask(column.id)}
                    disabled={!newTaskContent[column.id].trim()}
                    aria-label={`Add task to ${column.title}`}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </section>
            );
          })}
        </DragDropContext>
      </main>
    </>
  );
}

export default App;
