
import { ScanLine } from "lucide-react";
import { imageUrl, type Project, type ProjectFile } from "../lib/portfolio";

type FigureChoice = { project: Project; file: ProjectFile };
export type OpenFigure = (project: Project, fileId?: string) => void;

function chooseFigures(projects: Project[]): FigureChoice[] {
  const covers: FigureChoice[] = [];
  const otherFigures: FigureChoice[] = [];
  for (const project of projects) {
    const cover = project.files.find(file => file.id === project.coverId && file.hasPreview);
    if (cover) covers.push({ project, file: cover });
    const remaining = project.files.filter(file => file.hasPreview && file.id !== project.coverId);
    for (const file of remaining) otherFigures.push({ project, file });
  }
  const choices = [...covers, ...otherFigures].slice(0, 4);
  return projects.flatMap(project => choices.filter(choice => choice.project.id === project.id));
}

export function MapCollection({ projects, onOpen }: { projects: Project[]; onOpen: OpenFigure }) {
  const choices = chooseFigures(projects);
  if (!choices.length) return null;
  return <figure className="map-edition" aria-label="Selected map plates">
    <div className={'plate-wall plate-count-' + choices.length}>
      {choices.map(({ project, file }, index) => {
        const figure = project.figures?.find(spec => spec.fileId === file.id);
        const title = figure?.label || project.title;
        const type = project.origin === "Coursework project" ? "Coursework" : project.origin;
        return <button type="button" className="plate-tile" key={file.id} onClick={() => onOpen(project, file.id)} aria-label={'Open ' + title + ' · ' + type}>
          <span className="plate-image">
            {figure ? <svg viewBox={figure.crop.join(" ")} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <image href={imageUrl(file.id)} width={figure.page[0]} height={figure.page[1]} preserveAspectRatio="none"/>
            </svg> : <img src={imageUrl(file.id)} alt="" fetchPriority={index === 0 ? "high" : "auto"} draggable={false}/>}
            <span className="plate-enlarge" aria-hidden="true"><ScanLine size={15}/></span>
          </span>
          <span className="plate-caption"><strong>{title}</strong><small>{type}</small></span>
        </button>;
      })}
    </div>
    <figcaption>Open a map to see the complete plate and its methods.</figcaption>
  </figure>;
}
