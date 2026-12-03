export interface Project {
  id?: number;
  title: string;
  description: string;
  technologies: string[];
  link?: string;
  year_completed?: number | null;
}

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="border border-gray-200 rounded-lg p-6 shadow-sm flex flex-col">
      <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
      {project.year_completed && (
        <p className="text-sm text-gray-500 mb-2">Completed {project.year_completed}</p>
      )}
      <p className="text-gray-700 mb-4 flex-1">{project.description}</p>
      <ul className="flex flex-wrap gap-2 mb-4">
        {project.technologies.map((tech) => (
          <li
            key={tech}
            className="bg-gray-100 text-gray-800 text-sm px-2 py-1 rounded"
          >
            {tech}
          </li>
        ))}
      </ul>
      {project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline font-medium"
        >
          View on GitHub
        </a>
      )}
    </article>
  );
}
