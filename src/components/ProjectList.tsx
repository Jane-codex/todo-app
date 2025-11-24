 import React, { useState } from "react";
  import type { Project } from "../project";
import { Trash2 } from "lucide-react";


interface ProjectListProps {
  projects: Project[];
  selectedProjectId: string | null;
  onProjectClick: (id: string) => void;
  handleDeleteProject: (id: string) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({
  projects,
  selectedProjectId,
  onProjectClick,
  handleDeleteProject,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  // 🔍 Filter projects by search
  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="project-list-container">
      {/* Search Input */}
      <div className="search-project">
        <input
          type="text"
          placeholder="Search project..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <ul className="project-list">
        {filteredProjects.map((project) => (
          <li
            key={project.id}
            className={`project-item ${
              selectedProjectId === project.id ? "selected" : ""
            }`}
           
          >
            <span 
                 onClick={() => onProjectClick(project.id)}   // ✅ FIXED
            className="project-name">{project.name}</span>

            {/* Delete button */}
            <Trash2
              size={18}
              className="delete-icon"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteProject(project.id);
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProjectList;