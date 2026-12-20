import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { ExternalLink, Github, Smartphone, Play, Monitor, Server } from "../components/icons";
import api from "../services/api";

type ProjectItem = {
    _id?: string;
    title: string;
    description: string;
    technologies: string[];
    frontendUrl?: string;
    backendUrl?: string;
    mobileUrl?: string;
    liveUrl?: string;
    image?: string;
    sourceUrl?: string;
};

const fallbackProjects: ProjectItem[] = [
    {
        title: "Distributed Publish/Subscribe Messaging System",
        description: "A university project demonstrating durable topic-based messaging, live updates, and offline catch-up.",
        technologies: ["FastAPI", "PostgreSQL", "RabbitMQ", "Redis", "Next.js"],
        sourceUrl: "https://github.com/abdojat/MessagingSystem",
    },
    {
        title: "Compiler Assignment Project",
        description: "A compiler pipeline from lexical and semantic analysis through intermediate representation and machine-code lowering.",
        technologies: ["C++17", "Flex", "Bison"],
        sourceUrl: "https://github.com/abdojat/my-compiler",
    },
    {
        title: "Distributed HTTP Aggregator",
        description: "An asynchronous HTTP client that combines worker responses in a predictable order and preserves successful results when another worker fails.",
        technologies: ["Java 21", "Maven", "Jetty"],
        sourceUrl: "https://github.com/abdojat/distributed-http-aggregator",
    },
];

const isProjectItem = (value: unknown): value is ProjectItem => {
    if (!value || typeof value !== "object") return false;
    const project = value as Record<string, unknown>;
    return typeof project.title === "string"
        && typeof project.description === "string"
        && Array.isArray(project.technologies)
        && project.technologies.every((tech: unknown) => typeof tech === "string")
        && ["frontendUrl", "backendUrl", "mobileUrl", "liveUrl", "image"].every(
            (key) => project[key] == null || typeof project[key] === "string",
        );
};

type ProjectsState =
    | { status: "loading" }
    | { status: "loaded"; projects: ProjectItem[] }
    | { status: "fallback" };

// Custom Tooltip Component
const Tooltip: React.FC<{ children: React.ReactNode; content: string; position?: 'top' | 'bottom' }> = ({ 
    children, 
    content, 
    position = 'top' 
}) => {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div 
            className="relative inline-block"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            {isVisible && (
                <div className={`
                    absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg
                    whitespace-nowrap max-w-xs break-all
                    ${position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'}
                    left-1/2 transform -translate-x-1/2
                    before:content-[''] before:absolute before:border-4 before:border-transparent
                    ${position === 'top' 
                        ? 'before:top-full before:left-1/2 before:transform before:-translate-x-1/2 before:border-t-gray-900' 
                        : 'before:bottom-full before:left-1/2 before:transform before:-translate-x-1/2 before:border-b-gray-900'
                    }
                `}>
                    {content}
                </div>
            )}
        </div>
    );
};

const Projects = () => {
    const [state, setState] = useState<ProjectsState>({ status: "loading" });
    const projects = state.status === "loaded" ? state.projects
        : state.status === "fallback" ? fallbackProjects : [];

    useEffect(() => {
        const controller = new AbortController();
        const fetchProjects = async () => {
            try {
                const res = await api.get("/portfolio", { signal: controller.signal });
                if (controller.signal.aborted) return;

                const items: unknown = res?.data?.data?.projects?.items;
                if (res?.data?.success === false || !Array.isArray(items) || !items.every(isProjectItem)) {
                    setState({ status: "fallback" });
                    return;
                }
                setState({ status: "loaded", projects: items });
            } catch {
                if (!controller.signal.aborted) setState({ status: "fallback" });
            }
        };
        fetchProjects();
        return () => controller.abort();
    }, []);

    return (
        <section id="projects" className="py-20 bg-background">
            <div className="container mx-auto px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Section header */}
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
                            Featured Projects
                        </h2>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            A showcase of my recent work and personal projects
                        </p>
                    </div>

                    {/* Projects grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {state.status === "loading" && (
                            <div role="status" className="col-span-full text-center text-muted-foreground">Loading projects...</div>
                        )}
                        {state.status === "fallback" && (
                            <p role="status" className="col-span-full text-center text-muted-foreground">
                                Showing selected projects while the full portfolio is unavailable.
                            </p>
                        )}
                        {state.status === "loaded" && projects.length === 0 && (
                            <div className="col-span-full text-center text-muted-foreground">No projects available.</div>
                        )}
                        {projects.map((project, index) => (
                            <Card
                                key={index}
                                className="group hover:shadow-glow-secondary transition-all duration-300 hover:scale-105 bg-card border-border overflow-hidden"
                            >
                                {/* Project image */}
                                <div className="h-48 bg-gradient-secondary border-b border-border flex items-center justify-center overflow-hidden">
                                    {project.image ? (
                                        <img
                                            src={project.image}
                                            alt={project.title}
                                            className="w-full h-full object-cover"
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                                        />
                                    ) : (
                                        <div className="text-center">
                                            <div className="w-16 h-16 bg-gradient-primary rounded-full mx-auto mb-2 flex items-center justify-center">
                                                <ExternalLink className="w-8 h-8 text-white" />
                                            </div>
                                            <p className="text-muted-foreground text-sm">Project Screenshot</p>
                                        </div>
                                    )}
                                </div>

                                <CardHeader>
                                    <CardTitle className="text-xl text-foreground group-hover:text-primary transition-colors duration-300">
                                        {project.title}
                                    </CardTitle>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        {project.description}
                                    </p>

                                    {/* Technologies */}
                                    <div className="flex flex-wrap gap-2">
                                        {project.technologies.map((tech, techIndex) => (
                                            <Badge
                                                key={techIndex}
                                                variant="secondary"
                                                className="text-xs bg-secondary hover:bg-accent transition-colors duration-300"
                                            >
                                                {tech}
                                            </Badge>
                                        ))}
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex gap-2 pt-2">
                                        {state.status === "fallback" && project.sourceUrl && (
                                            <a
                                                href={project.sourceUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`View source for ${project.title}`}
                                                className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            >
                                                <Github className="w-4 h-4" />
                                                View Source
                                            </a>
                                        )}
                                        {project.liveUrl && (
                                            <Tooltip content="Visit live demo" position="top">
                                                <Button
                                                    size="sm"
                                                    className="flex-1 bg-gradient-primary hover:shadow-glow-primary transition-all duration-300"
                                                    asChild
                                                >
                                                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                                                        <Play className="w-4 h-4 mr-2" />
                                                        Live Demo
                                                    </a>
                                                </Button>
                                            </Tooltip>
                                        )}
                                        {project.frontendUrl && (
                                            <Tooltip content="Frontend code" position="top">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-border hover:bg-secondary transition-all duration-300"
                                                    asChild
                                                >
                                                    <a href={project.frontendUrl} target="_blank" rel="noopener noreferrer">
                                                        <Monitor className="w-4 h-4" />
                                                    </a>
                                                </Button>
                                            </Tooltip>
                                        )}
                                        {project.backendUrl && (
                                            <Tooltip content="Backend" position="top">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-border hover:bg-secondary transition-all duration-300"
                                                    asChild
                                                >
                                                    <a href={project.backendUrl} target="_blank" rel="noopener noreferrer">
                                                        <Server className="w-4 h-4" />
                                                    </a>
                                                </Button>
                                            </Tooltip>
                                        )}
                                        {project.mobileUrl && (
                                            <Tooltip content="Mobile app" position="top">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-border hover:bg-secondary transition-all duration-300"
                                                    asChild
                                                >
                                                    <a href={project.mobileUrl} target="_blank" rel="noopener noreferrer">
                                                        <Smartphone className="w-4 h-4" />
                                                    </a>
                                                </Button>
                                            </Tooltip>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* More projects CTA */}
                    <div className="text-center mt-12">
                        <Button
                            variant="outline"
                            size="lg"
                            className="border-border hover:bg-secondary transition-all duration-300"
                            asChild
                        >
                            <a href="https://github.com/abdojat" target="_blank" rel="noopener noreferrer">
                                <Github className="w-5 h-5 mr-2" />
                                View More on GitHub
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Projects;