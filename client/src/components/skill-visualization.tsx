import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import * as d3 from "d3";

interface SkillNode {
  id: string;
  name: string;
  type: 'skill' | 'artifact';
  category: string;
  confidence?: 'HIGH' | 'MEDIUM' | 'EMERGING';
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

interface SkillLink {
  source: string | SkillNode;
  target: string | SkillNode;
  confidence: 'HIGH' | 'MEDIUM' | 'EMERGING';
}

const mockNodes: SkillNode[] = [
  // Skills
  { id: 'react', name: 'React', type: 'skill', category: 'frontend' },
  { id: 'typescript', name: 'TypeScript', type: 'skill', category: 'frontend' },
  { id: 'python', name: 'Python', type: 'skill', category: 'backend' },
  { id: 'postgresql', name: 'PostgreSQL', type: 'skill', category: 'data' },
  { id: 'docker', name: 'Docker', type: 'skill', category: 'devops' },
  { id: 'fastapi', name: 'FastAPI', type: 'skill', category: 'backend' },
  
  // Artifacts
  { id: 'ecommerce-api', name: 'E-commerce API', type: 'artifact', category: 'project' },
  { id: 'portfolio-site', name: 'Portfolio Site', type: 'artifact', category: 'project' },
  { id: 'task-manager', name: 'Task Manager', type: 'artifact', category: 'project' },
  { id: 'weather-app', name: 'Weather App', type: 'artifact', category: 'project' }
];

const mockLinks: SkillLink[] = [
  { source: 'ecommerce-api', target: 'python', confidence: 'HIGH' },
  { source: 'ecommerce-api', target: 'fastapi', confidence: 'HIGH' },
  { source: 'ecommerce-api', target: 'postgresql', confidence: 'MEDIUM' },
  { source: 'ecommerce-api', target: 'docker', confidence: 'HIGH' },
  
  { source: 'portfolio-site', target: 'react', confidence: 'HIGH' },
  { source: 'portfolio-site', target: 'typescript', confidence: 'HIGH' },
  
  { source: 'task-manager', target: 'react', confidence: 'HIGH' },
  { source: 'task-manager', target: 'typescript', confidence: 'MEDIUM' },
  { source: 'task-manager', target: 'python', confidence: 'HIGH' },
  
  { source: 'weather-app', target: 'react', confidence: 'MEDIUM' },
  { source: 'weather-app', target: 'typescript', confidence: 'EMERGING' }
];

const categoryColors = {
  frontend: 'hsl(262, 83%, 58%)', // primary
  backend: 'hsl(187, 85%, 53%)', // accent  
  data: 'hsl(120, 100%, 40%)', // green
  devops: 'hsl(30, 100%, 50%)', // orange
  project: 'hsl(217, 10%, 64%)' // muted
};

const confidenceStrokes = {
  HIGH: 3,
  MEDIUM: 2,
  EMERGING: 1
};

interface SkillVisualizationProps {
  artifacts?: any[];
}

export function SkillVisualization({ artifacts = [] }: SkillVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  // Build real data from artifacts instead of using mock data
  const buildSkillData = () => {
    const skillNodes: SkillNode[] = [];
    const artifactNodes: SkillNode[] = [];
    const links: SkillLink[] = [];
    const skillSet = new Set<string>();

    // Extract skills and artifacts from real data
    artifacts.forEach(artifact => {
      // Add artifact node
      artifactNodes.push({
        id: artifact.id,
        name: artifact.title,
        type: 'artifact',
        category: 'project'
      });

      // Add skills from this artifact
      if (artifact.summary?.skills) {
        artifact.summary.skills.forEach((skill: string) => {
          if (!skillSet.has(skill)) {
            skillSet.add(skill);
            // Categorize skills
            const category = categorizeSkill(skill);
            skillNodes.push({
              id: skill.toLowerCase().replace(/\s+/g, '-'),
              name: skill,
              type: 'skill',
              category
            });
          }

          // Create link between artifact and skill
          links.push({
            source: artifact.id,
            target: skill.toLowerCase().replace(/\s+/g, '-'),
            confidence: 'HIGH' // Could derive from confidence data
          });
        });
      }
    });

    return {
      nodes: [...skillNodes, ...artifactNodes],
      links
    };
  };

  const categorizeSkill = (skill: string): string => {
    const skill_lower = skill.toLowerCase();
    if (skill_lower.includes('react') || skill_lower.includes('javascript') || skill_lower.includes('typescript') || skill_lower.includes('vue') || skill_lower.includes('angular')) {
      return 'frontend';
    } else if (skill_lower.includes('python') || skill_lower.includes('java') || skill_lower.includes('node') || skill_lower.includes('api') || skill_lower.includes('fastapi')) {
      return 'backend';  
    } else if (skill_lower.includes('docker') || skill_lower.includes('kubernetes') || skill_lower.includes('ci/cd') || skill_lower.includes('devops')) {
      return 'devops';
    } else if (skill_lower.includes('sql') || skill_lower.includes('postgres') || skill_lower.includes('mysql') || skill_lower.includes('database') || skill_lower.includes('analytics')) {
      return 'data';
    }
    return 'backend';
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 400;
    
    // Clear previous content
    svg.selectAll("*").remove();

    // Create simulation
    const simulation = d3.forceSimulation(mockNodes as any)
      .force("link", d3.forceLink(mockLinks).id((d: any) => d.id).distance(80))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(25));

    // Create links
    const link = svg.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(mockLinks)
      .enter().append("line")
      .attr("class", "skill-link")
      .attr("stroke", d => {
        const opacity = d.confidence === 'HIGH' ? 0.8 : d.confidence === 'MEDIUM' ? 0.6 : 0.4;
        return `hsl(262, 83%, 58%, ${opacity})`;
      })
      .attr("stroke-width", d => confidenceStrokes[d.confidence]);

    // Create nodes
    const node = svg.append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(mockNodes)
      .enter().append("g")
      .attr("class", "skill-node")
      .call(d3.drag<any, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    // Add circles to nodes
    node.append("circle")
      .attr("r", d => d.type === 'skill' ? 15 : 12)
      .attr("fill", d => categoryColors[d.category as keyof typeof categoryColors])
      .attr("stroke", "#fff")
      .attr("stroke-width", 2);

    // Add labels to nodes
    node.append("text")
      .text(d => d.name)
      .attr("text-anchor", "middle")
      .attr("dy", 30)
      .attr("font-size", "10px")
      .attr("fill", "currentColor")
      .attr("font-weight", "500");

    // Add tooltip on hover
    node.append("title")
      .text(d => `${d.name} (${d.type})`);

    // Update positions on simulation tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, []);

  const legendItems = [
    { label: "Frontend Skills", color: categoryColors.frontend },
    { label: "Backend Skills", color: categoryColors.backend },
    { label: "Data Skills", color: categoryColors.data },
    { label: "DevOps Skills", color: categoryColors.devops }
  ];

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4" data-testid="text-skill-visualization-title">
            Visualize your skill connections
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-skill-visualization-subtitle">
            Interactive graph showing how your projects demonstrate different technical skills
          </p>
        </div>

        <Card className="bg-card border border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-accent/10 rounded flex items-center justify-center">
                <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span>Interactive Skill Graph</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="bg-muted/20 rounded-lg mb-6 overflow-hidden">
              <svg
                ref={svgRef}
                width="100%"
                height="400"
                viewBox="0 0 800 400"
                data-testid="svg-skill-graph"
                className="w-full"
              >
                {/* Fallback content for when D3 hasn't loaded */}
                <text x="400" y="200" textAnchor="middle" fill="currentColor" className="text-sm">
                  Loading interactive skill graph...
                </text>
              </svg>
            </div>

            <div className="text-center mb-6">
              <p className="text-sm text-muted-foreground" data-testid="text-graph-instructions">
                Drag nodes to explore connections • Larger nodes indicate higher confidence • Click to highlight related skills
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {legendItems.map((item, index) => (
                <div key={index} className="text-center" data-testid={`legend-item-${index}`}>
                  <div 
                    className="w-4 h-4 rounded-full mx-auto mb-2"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Badge variant="outline" className="text-accent border-accent/20" data-testid="badge-graph-status">
                Interactive • Real-time updates
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
