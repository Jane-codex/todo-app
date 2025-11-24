import React from "react";
import type { Project } from "../project";
import { Folder, ListChecks, CheckCircle } from "lucide-react"; // icons

interface OverviewProps {
  projects: Project[];
}

const Overview: React.FC<OverviewProps> = ({ projects }) => {
  const totalProjects = projects.length;
  const totalTasks = projects.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.completed).length,
    0
  );

  return (
    <div className="overview-container">
      <h2 className="overview-title">Overview</h2>
      <div className="overview-cards">
        <div className="overview-card">
          <Folder size={24} className="card-icon" />
          <span className="card-title">Total Projects</span>
          <span className="card-value">{totalProjects}</span>
        </div>
        <div className="overview-card">
          <ListChecks size={24} className="card-icon" />
          <span className="card-title">Total Tasks</span>
          <span className="card-value">{totalTasks}</span>
        </div>
        <div className="overview-card">
          <CheckCircle size={24} className="card-icon" />
          <span className="card-title">Completed Tasks</span>
          <span className="card-value">{completedTasks}</span>
        </div>
      </div>
    </div>
  );
};

export default Overview;