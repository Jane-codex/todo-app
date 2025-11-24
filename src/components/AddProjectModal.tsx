import React, { useState } from "react";
import type { Project, Task } from "../project";

interface AddProjectModalProps {
  onClose: () => void;
  onAddProject: (projectName: string, firstTask: Task) => void;
  project?: Project;
}

const AddProjectModal: React.FC<AddProjectModalProps> = ({
  onClose,
  onAddProject,
 
}) => {
  const [projectName, setProjectName] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dependencies, setDependencies] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !taskTitle.trim()) return;

    const dependencyIds = dependencies
      ? dependencies.split(",").map((dep) => dep.trim())
      : [];

    const firstTask: Task = {
      id: crypto.randomUUID(),
      title: taskTitle,
      description,
      dueDate,
      status: "todo",
      dependencies: dependencyIds,
      completed: false,
      subtasks: [],
    };

    onAddProject(projectName, firstTask);
    onClose();
  };

  return (
   <div className="add-project-modal-overlay">
  <div className="add-project-modal">
    <h2>Create New Project</h2>

    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        placeholder="Project Name"
        required
      />

      <input
        type="text"
        value={taskTitle}
        onChange={(e) => setTaskTitle(e.target.value)}
        placeholder="Task Title"
        required
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Task Description"
        rows={4}
        required
      />

      <div>
        <label className="due-date-label">Due Date</label>
        <input
          type="date"
          value={dueDate ? new Date(dueDate).toISOString().split("T")[0] : ""}
          onChange={(e) => setDueDate(e.target.value)}
          required
        />
      </div>

      <input
        type="text"
        value={dependencies}
        onChange={(e) => setDependencies(e.target.value)}
        placeholder="Dependencies (comma-separated Task IDs)"
      />

      <div className="modal-buttons">
        <button type="button" onClick={onClose} className="cancel-btn">
          Cancel
        </button>
        <button type="submit" className="submit-btn">
          Create Project
        </button>
      </div>
    </form>
  </div>
</div>
  );
};

export default AddProjectModal;