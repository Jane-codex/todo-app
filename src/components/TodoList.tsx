 import React, { useState, useEffect } from "react";
 import  { ProjectService } from "../ProjectService";
 import type { Project, Task } from "../project";
 import ReminderService from "../ReminderService";
 import Analytics from "./Analytics";
 import CalendarView from "./CalendarView";
 import  TodoForm from "./TodoForm"; 
 import Overview from "./Overview";
 import ProjectList from "./ProjectList";
 import Settings from "./Settings";
import AddProjectModal from "./AddProjectModal";
 import { Trash2, Edit2 } from "lucide-react";
 import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
 import type {  DropResult } from "@hello-pangea/dnd";
  import { List, CalendarDays, LayoutGrid, BarChart2 } from "lucide-react";
  import { Play, Pause } from "lucide-react";
  import { Home, Folder, Settings2 } from "lucide-react";
 

  
  const TodoList: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
   const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false); // ✅ handles modal visibility
  const [editingTask, setEditingTask] = useState<Task | null>(null);
   /* const [newProjectName, setNewProjectName] = useState("");  */
  const [viewMode, setViewMode] = useState<"list" | "kanban" | "analytics" | "calendar">("list");
  const [showProjectModal, setShowProjectModal] = useState(false);

  const [selectedTab, setSelectedTab] = useState("overview"); // 
  const sidebarTabs = [
  { name: "overview", icon: <Home size={20} /> },
  { name: "projects", icon: <Folder size={20} /> },
  { name: "settings", icon: <Settings2 size={20} /> },
];

 

   // == const allTasks = projects.flatMap((project) => project.tasks || []); ===//

 useEffect(() => {
  const storedProjects = ProjectService.getProjects();
  setProjects(storedProjects);

  if (storedProjects.length > 0) {
    setSelectedProjectId(storedProjects[0].id);
  }
}, []);
  
  const selectedProject = projects.find((p) => p.id === selectedProjectId);


  // ✅ Delete project
  const handleDeleteProject = (id: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this project?");
    if (!confirmDelete) return;

    const updatedProjects = projects.filter((p) => p.id !== id);
    setProjects(updatedProjects);
    ProjectService.saveProjects(updatedProjects);

    if (selectedProjectId === id) {
      setSelectedProjectId(null);
    }
  };

     //HandleProjectClick
  const handleProjectClick = (id: string) => {
  setSelectedProjectId(id);
  setSelectedTab("projects"); // switch to projects tab
};
   

  const handleAddTask = (projectId: string, task: Task) => {
  const updatedProjects = projects.map((p) => {
    if (p.id !== projectId) return p;

    const taskExists = p.tasks.some((t) => t.id === task.id);
    const updatedTasks = taskExists
      ? p.tasks.map((t) => (t.id === task.id ? task : t)) // update
      : [...p.tasks, task]; // add new

    return { ...p, tasks: updatedTasks };
  });

  setProjects(updatedProjects);
  ProjectService.saveProjects(updatedProjects);
  setShowForm(false);
  setEditingTask(null); // clear editing state
};

useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    const isMac = navigator.platform.toUpperCase().includes("MAC");
    const cmdPressed = isMac ? e.metaKey : e.ctrlKey;

    if (cmdPressed && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (selectedProjectId) {
        handleOpenNewTaskForm(); // ✅ This resets editingTask and opens form
      }
    }
  };

  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, [selectedProjectId]);
  

const handleDragEnd = (result: DropResult) => {
  if (!result.destination || !selectedProject) return;

  const { source: _source, destination, draggableId } = result;

  // Find the task being moved
  const movedTask = selectedProject.tasks.find(task => task.id === draggableId);
  if (!movedTask) return;

  // Update task status
  const newStatus = destination.droppableId as Task['status'];
  const updatedTask = { 
    ...movedTask,
    status: newStatus,
    completed: newStatus === "done",
    isTracking: newStatus === "done" ?
    false : movedTask.isTracking, 
  };

  // Remove the task from old position
  const tasksExcludingMoved = selectedProject.tasks.filter(task => task.id !== draggableId);

  // Insert task at the new position within the same status column
  const tasksInNewStatus = tasksExcludingMoved.filter(task => task.status === newStatus);
  const tasksNotInNewStatus = tasksExcludingMoved.filter(task => task.status !== newStatus);

  tasksInNewStatus.splice(destination.index, 0, updatedTask);

  const newTasks = [...tasksNotInNewStatus, ...tasksInNewStatus];

  // Update projects
  const updatedProjects = projects.map(p =>
    p.id === selectedProject.id ? { ...p, tasks: newTasks } : p
  );

  setProjects(updatedProjects);
  ProjectService.saveProjects(updatedProjects);
};


const handleDeleteTask = (taskId: string) => {
  if (!selectedProject) return;

  const updatedTasks = selectedProject.tasks.filter((task) => task.id !== taskId);
  const updatedProjects = projects.map((p) =>
    p.id === selectedProject.id ? { ...p, tasks: updatedTasks } : p
  );

  setProjects(updatedProjects);
  ProjectService.saveProjects(updatedProjects);
};

  const handleEditTask = (taskId: string) => {
  const project = projects.find(p => p.id === selectedProjectId);
  const taskToEdit = project?.tasks.find(t => t.id === taskId);
  if (taskToEdit) {
    setEditingTask(taskToEdit);
    setShowForm(true);
  }
};

// New task handler 
 const handleOpenNewTaskForm = () => {
  setEditingTask(null);
  setShowForm(true);
 }

  const updateTask = (updatedTask: Task) => {
 if (!selectedProject) return; // ✅ early return if undefined


  const updatedTasks = selectedProject.tasks.map((task) =>
    task.id === updatedTask.id ? updatedTask : task
  );

  const updatedProjects = projects.map((p) =>
    p.id === selectedProject.id ? { ...p, tasks: updatedTasks } : p
  );

  setProjects(updatedProjects);
  ProjectService.saveProjects(updatedProjects);
  setShowForm(false);
};



// 🔥 Listen for "+ Add Project" click from App.tsx header
useEffect(() => {
  const handler = () => setShowProjectModal(true);

  document.addEventListener("open-project-modal", handler);

  return () => document.removeEventListener("open-project-modal", handler);
}, []);
 

const handleListDragEnd = (result: DropResult) => {
  const { source, destination } = result;
  if (!destination || !selectedProject) return;

  // Copy tasks and move the dragged task
  const tasksCopy = Array.from(selectedProject.tasks);
  const [movedTask] = tasksCopy.splice(source.index, 1);
  tasksCopy.splice(destination.index, 0, movedTask);

  // Update the project with new task order
  const updatedProjects = projects.map((p) =>
    p.id === selectedProject.id ? { ...p, tasks: tasksCopy } : p
  );

  setProjects(updatedProjects);
  ProjectService.saveProjects(updatedProjects);
};

  const toggleTimeTracking = (taskId: string) => {
     const updatedProjects = projects.map((project) => {
    if (project.id !== selectedProjectId) return project;

    const updatedTasks = project.tasks.map((task) =>
      task.id === taskId
        ? { ...task, isTracking: task.status !== "done" ? !task.isTracking : false }
        : task
    );

    return { ...project, tasks: updatedTasks };
  });

  setProjects(updatedProjects);
  ProjectService.saveProjects(updatedProjects);
};

useEffect(() => {
  const interval = setInterval(() => {
    setProjects((prevProjects) =>
      prevProjects.map((p) => {
        if (p.id !== selectedProjectId) return p;
        const updatedTasks = p.tasks.map((t) => {
          if (!t.isTracking) return t;
          return { ...t, timeTracked: (t.timeTracked || 0) + 1 };
        });
        return { ...p, tasks: updatedTasks };
      })
    );
  }, 1000);

  return () => clearInterval(interval);
}, [selectedProjectId]);


const formatTime = (seconds: number = 0) => {
  const h = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}; 


  function formatDate(dateString: string) {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  return `${day}-${month}-${year}`; // DD-MM-YYYY
}


// Inside your component
useEffect(() => {
  if (!projects) return;

  ReminderService.start(projects);

  return () => {
    ReminderService.stop();
  };
}, [projects]);


   
    return (
     <div className="todo-list-container">
        <aside className="sidebar">

      {sidebarTabs.map((tab) => (
  <button
    key={tab.name}
    onClick={() => setSelectedTab(tab.name)}
    className={`sidebar-btn ${selectedTab === tab.name ? "active" : ""}`}
  >
    <span className="icon">{tab.icon}</span>
    <span className="text">{tab.name.charAt(0).toUpperCase() + tab.name.slice(1)}</span>
  </button>
))}
  
    </aside>
   
   <main className="main-content">
  {/* === Tabs === */}
  {selectedTab === "overview" && <Overview projects={projects} />}

  {selectedTab === "projects" && (
    <>
   {!selectedProject && (
    <ProjectList
      projects={projects}
      selectedProjectId={selectedProjectId}
      onProjectClick={handleProjectClick}
      handleDeleteProject={handleDeleteProject}
    />
  )}
 

    {/* ✅ Show Selected Project Details */}
    {selectedProject && (
      <div className="project-details">

        {/* Top Toolbar */}
        <div className="top-toolbar">

             {/* Back Button */}
        <button 
          className="back-btn"
          onClick={() => setSelectedProjectId(null)}
        >
          ← All Projects
        </button>

          <button
            className="new-task-btn"
            onClick={handleOpenNewTaskForm}
          >
            + New Task
          </button>
        </div>

      {/* View Toggle Buttons */}
      <div className="view-toggle">
        <button
          onClick={() => setViewMode("list")}
          className={
            viewMode === "list" ? "active" : ""
          }
        >
          <List size={16} /> <span>List</span>
        </button>
        <button
          onClick={() => setViewMode("kanban")}
          className={
            viewMode === "kanban" ? "active" : ""
          }
        >
          <LayoutGrid size={16} /> <span>Kanban</span>
        </button>
        <button
          onClick={() => setViewMode("analytics")}
          className={
            viewMode === "analytics" ? "active" : ""
          }
        >
          <BarChart2 size={16} /> <span>Analytics</span>
        </button>
        <button
          onClick={() => setViewMode("calendar")}
          className={
            viewMode === "calendar" ? "active" : ""
          }
        >
          <CalendarDays size={16} /> <span>Calendar</span>
        </button>
      </div>


{/* Project Title */}
      <h2 className="project-title">{selectedProject.name}</h2>

      {/* === Tasks Section === */}
      {selectedProject.tasks.length === 0 ? (
        <p className="no-tasks">
          No tasks yet. Press <b>(CMD/CTRL + K)</b> or click + New Task.
        </p>
      ) : viewMode === "list" ? (
        <div className="list-view-container">
          <DragDropContext onDragEnd={handleListDragEnd}>
            <Droppable droppableId="tasks-list">
              {(provided) => (
                <div
                  className="task-cards-container"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  {selectedProject.tasks.map((task, index) => (
                    <Draggable
                      key={task.id}
                      draggableId={task.id.toString()}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`task-card-item ${
                            snapshot.isDragging ? "dragging" : ""
                          }`}
                        >
                          {/* Drag handle */}
                          <div
                            {...provided.dragHandleProps}
                            className="drag-handle"
                            title="Drag to reorder"
                          >
                            ☰
                          </div>

                          {/* Time Tracking */}
                          <div className="time-tracking-wrapper">
                            <p className="time-box">{formatTime(task.timeTracked)}</p>
                            <button
                              onClick={() => toggleTimeTracking(task.id)}
                              className={`time-tracking-btn ${
                                task.isTracking ? "running" : "paused"
                              }`}
                              title={task.isTracking ? "Pause Timer" : "Start Timer"}
                            >
                              {task.isTracking ? <Pause size={16} /> : <Play size={16} />}
                            </button>
                          </div>

                          {/* Task Info */}
                          <div className="task-info">
                            <div className="task-title-status">

                                <h3>{task.title}</h3>
                              <span className={`task-status ${task.status}`}>
                                {task.status === "todo" && "📝 Todo"}
                                {task.status === "inprogress" && "⚙️ In Progress"}
                                {task.status === "done" && "✅ Done"}
                              </span>
                            </div>

                            {/* Reminder Label */}
                            {task.dueDate && (() => {
                              const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
                              let dueDate: Date;
                              if (/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
                                const [year, month, day] = task.dueDate.split("-").map(Number);
                                dueDate = new Date(Date.UTC(year, month - 1, day, 23, 59, 59));
                              } else {
                                dueDate = new Date(task.dueDate);
                              }
                              const minutesLeft = Math.floor((dueDate.getTime() - now.getTime()) / 60000);
                              if (minutesLeft <= 30 && minutesLeft > 0) return <span className="due-soon">⏳ Due Soon</span>;
                              if (minutesLeft < 0) return <span className="overdue">⚠️ Overdue</span>;
                              return null;
                            })()}

                            <p>{task.description}</p>
                            <p className="due-date">📅 Due: {formatDate(task.dueDate)}</p>

                            {(task.dependencies?.length ?? 0) > 0 && (() => {
                              const incompleteDeps = (task.dependencies ?? []).filter(depId => {
                                const depTask = selectedProject.tasks.find(t => t.id === depId);
                                return depTask && !depTask.completed;
                              });

                              if (incompleteDeps.length > 0) {
                                return (
                                  <p className="dependency-warning dependency-warning-glow">
                                    🟡 Waiting on {incompleteDeps.length} dependenc
                                    {incompleteDeps.length > 1 ? "ies" : "y"}
                                  </p>
                                );
                              } else {
                                return (
                                  <p className="dependency-met dependency-met-glow">
                                    ✅ All dependencies met
                                  </p>
                                );
                              }
                            })()}
                          </div>

                          {/* Action Buttons */}
                          <div className="task-actions">
                            <Edit2
                              size={18}
                              className="edit-icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditTask(task.id);
                              }}
                            />
                            <Trash2
                              size={18}
                              className="delete-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTask(task.id);
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      ) : viewMode === "kanban" ? (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="kanban-board">
            {["todo", "inprogress", "done"].map((status) => (
              <Droppable key={status} droppableId={status}>
                {(provided) => (
                  <div
                    className="kanban-column"
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    <h3 className="kanban-column-title">
                      {status === "todo"
                        ? "📝 To Do"
                        : status === "inprogress"
                        ? "⚙️ In Progress"
                        : "✅ Done"}
                    </h3>

                    {selectedProject.tasks
                      .filter((task) => task.status === status)
                      .map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`kanban-task ${snapshot.isDragging ? "dragging" : ""}`}
                            >
                              <div className="task-left">
                                <div className={`task-check ${task.completed ? "done" : ""}`}>
                                  {task.completed && "✔"}
                                </div>
                                <div className="task-info">
                                  <h4>{task.title}</h4>
                                  <p className="due-date">📅 Due: {formatDate(task.dueDate)}</p>

                                  {(task.dependencies?.length ?? 0) > 0 && (() => {
                                    const incompleteDeps = (task.dependencies ?? []).filter(depId => {
                                      const depTask = selectedProject.tasks.find(t => t.id === depId);
                                      return depTask && !depTask.completed;
                                    });

                                    if (incompleteDeps.length > 0) {
                                      return (
                                        <p className="dependency-warning dependency-warning-glow">
                                          🟡 Waiting on {incompleteDeps.length} dependenc
                                          {incompleteDeps.length > 1 ? "ies" : "y"}
                                        </p>
                                      );
                                    } else {
                                      return (
                                        <p className="dependency-met dependency-met-glow">
                                          ✅ All dependencies met
                                        </p>
                                      );
                                    }
                                  })()}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      ) : viewMode === "analytics" ? (
        <div className="analytics-container">
          <Analytics project={selectedProject} />
        </div>
      ) : viewMode === "calendar" ? (
        <div className="calendar-container">
          <CalendarView
            tasks={projects.flatMap((p) => p.tasks)}
            onDateSelect={(date) => {
              const filtered = projects
                .flatMap((p) => p.tasks)
                .filter(
                  (task) =>
                    task.dueDate &&
                    new Date(task.dueDate).toDateString() === date.toDateString()
                );
              console.log("Tasks on this date:", filtered);
            }}
          />
        </div>
      ) : null}
    </div>
  )}
  </>
    )}
 {selectedTab === "settings" && <Settings />}

  {/* Empty Projects State */}
  {selectedTab === "projects" && !selectedProject && (
    <div className="empty-projects-container">
      <h2>Time to get productive!</h2>
      <p>Select or create a project to get started</p>
      <button
        onClick={() => setShowProjectModal(true)}
        className="add-project-btn"
      >
        + Add Project
      </button>
    </div>
  )}
   

  {/* Project Modal */}
  {showProjectModal && (
    <AddProjectModal
      onClose={() => setShowProjectModal(false)}
      onAddProject={(projectName, firstTask) => {
        const newProject: Project = {
          id: crypto.randomUUID(),
          name: projectName,
          tasks: [firstTask],
        };
        setProjects([...projects, newProject]);
        setSelectedProjectId(newProject.id);
        setShowProjectModal(false);
      }}
    />
  )}
</main>

{showForm && selectedProjectId && (
  <div className="task-card-overlay">
    <div className="task-card">
       <TodoForm
  projectId={selectedProjectId}
  project={selectedProject}
  onAddTask={(task) => handleAddTask(selectedProjectId, task)}
  onUpdateTask={updateTask} // &lt;-- here
  onClose={() => setShowForm(false)}
  editingTask={editingTask}
/>
    </div>
  </div>
)}
</div>
);
};
export default TodoList;
 
 
 