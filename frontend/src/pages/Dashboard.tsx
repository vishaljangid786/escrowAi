import { useState } from "react";
import { useAppSelector } from "../redux/hooks";
import {
  Card,
  CardContent,
  Button,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../components/ui";
import {
  Plus,
  AlertCircle,
  DollarSign,
  Briefcase,
  Zap,
  Search,
  Globe,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { StatusBadge } from "../components/StatusBadge";
import { ProjectModal } from "../components/ProjectModal";
import { CreateProjectModal } from "../components/CreateProjectModal";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  useAllProjects,
  useClientProjects,
  useFreelancerProjects,
} from "../hooks/useProjects";

import { DashboardLoading } from "../components/DashboardLoading";

export function Dashboard() {
  const {
    role,
    user: appUser,
    loading: authLoading,
  } = useAppSelector((state) => state.auth);

  // Data Fetching
  const allProjectsQuery = useAllProjects(role === "FREELANCER");
  const clientProjectsQuery = useClientProjects(role === "CLIENT");
  const freelancerProjectsQuery = useFreelancerProjects(role === "FREELANCER");

  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Determine which data to use
  const projects =
    role === "CLIENT"
      ? clientProjectsQuery.data
      : role === "FREELANCER"
        ? {
            available: allProjectsQuery.data,
            assigned: freelancerProjectsQuery.data,
          }
        : [];

  const isLoading =
    authLoading ||
    !appUser ||
    (role === "CLIENT" && clientProjectsQuery.isLoading) ||
    (role === "FREELANCER" &&
      (allProjectsQuery.isLoading || freelancerProjectsQuery.isLoading));

  const handleCreateProject = () => {
    if (role !== "CLIENT") {
      toast.error("Only clients can create projects");
      return;
    }
    setIsCreateModalOpen(true);
  };

  if (isLoading) return <DashboardLoading />;

  // Statistics calculation
  const projectList =
    role === "CLIENT"
      ? (projects as any[]) || []
      : (projects as any).assigned || [];
  const earnings =
    projectList.reduce(
      (acc: number, p: any) =>
        acc +
        (p.milestones || [])
          .filter((m: any) => m.status === "APPROVED")
          .reduce((sum: number, m: any) => sum + m.amount, 0),
      0,
    ) || 0;

  const activeCount = projectList.filter(
    (p: any) => p.status === "IN_PROGRESS",
  ).length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 px-4 sm:px-6 lg:px-8">
      {/* Premium Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-4">
        <div className="text-center lg:text-left">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight bg-linear-to-r from-primary via-purple-400 to-blue-500 bg-clip-text text-transparent pb-2">
            Welcome, {appUser?.name?.split(" ")[0] || "Partner"}
          </h1>
          <div className="flex items-center justify-center lg:justify-start gap-3 mt-3">
            <span className="font-black text-[10px] text-white px-3 py-1 rounded-full bg-primary/20 border border-primary/30 uppercase tracking-[0.3em] shadow-lg shadow-primary/10 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {role || "User"}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
            <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest opacity-70">
              Operational Hub
            </p>
          </div>
        </div>
        {role === "CLIENT" && (
          <Button
            onClick={handleCreateProject}
            className="gap-3 shadow-2xl shadow-primary/40 h-14 sm:h-16 px-10 rounded-2xl bg-primary hover:scale-105 transition-all text-white font-black uppercase tracking-widest text-xs w-full lg:w-auto"
          >
            <Plus className="w-5 h-5" /> Initialize Project
          </Button>
        )}
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            label: role === "CLIENT" ? "Escrowed Volume" : "Total Earnings",
            value: `${(earnings / 1e18).toFixed(2)} ETH`,
            icon: DollarSign,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Active Workstreams",
            value: activeCount.toString(),
            icon: Briefcase,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
          },
          {
            label: "Completion Rate",
            value: "100%",
            icon: Zap,
            color: "text-yellow-400",
            bg: "bg-yellow-500/10",
          },
        ].map((stat, i) => (
          <Card
            key={i}
            className="relative overflow-hidden group hover:border-primary/30 transition-all duration-500 rounded-4xl hover:scale-105  border-primary/5 bg-card/40 backdrop-blur-sm"
          >
            <div
              className={`absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-700`}
            >
              <stat.icon className="w-24 h-24" />
            </div>
            <CardContent className="pt-8 sm:pt-10">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-2">
                {stat.label}
              </p>
              <h3 className="text-3xl sm:text-4xl font-black flex items-end gap-2 group-hover:translate-x-1 transition-transform">
                {stat.value}
                <span className="text-[10px] font-black opacity-30 mb-2 uppercase tracking-widest">
                  {stat.label.includes("Earnings") ? "Global" : "Live"}
                </span>
              </h3>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Areas */}
      <div className="mt-12">
        {role === "CLIENT" ? (
          <ClientDashboardView
            projects={projects as any[]}
            onSelect={setSelectedProject}
          />
        ) : (
          <FreelancerDashboardView
            available={(projects as any).available || []}
            assigned={(projects as any).assigned || []}
            onSelect={setSelectedProject}
          />
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>

      {isCreateModalOpen && (
        <CreateProjectModal onClose={() => setIsCreateModalOpen(false)} />
      )}
    </div>
  );
}

function ClientDashboardView({
  projects,
  onSelect,
}: {
  projects: any[];
  onSelect: (p: any) => void;
}) {
  const pendingProjects = projects.filter((p) =>
    ["OPEN", "FUNDED"].includes(p.status),
  );
  const activeProjects = projects.filter((p) =>
    ["IN_PROGRESS", "SUBMITTED"].includes(p.status),
  );
  const completedProjects = projects.filter((p) => p.status === "COMPLETED");

  return (
    <Tabs defaultValue="OPEN">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4 border-b border-border/50 pb-6">
        <TabsList className="w-full sm:w-auto overflow-x-auto no-scrollbar">
          <TabsTrigger value="OPEN" className="gap-2 flex-1 sm:flex-none">
            <Clock className="w-3 h-3" /> Pending{" "}
            <span className="opacity-50 ml-1">({pendingProjects.length})</span>
          </TabsTrigger>
          <TabsTrigger
            value="IN_PROGRESS"
            className="gap-2 flex-1 sm:flex-none"
          >
            <Zap className="w-3 h-3" /> In Progress{" "}
            <span className="opacity-50 ml-1">({activeProjects.length})</span>
          </TabsTrigger>
          <TabsTrigger value="COMPLETED" className="gap-2 flex-1 sm:flex-none">
            <CheckCircle2 className="w-3 h-3" /> Completed{" "}
            <span className="opacity-50 ml-1">
              ({completedProjects.length})
            </span>
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="OPEN">
        <ProjectGrid
          projects={pendingProjects}
          onSelect={onSelect}
          emptyMessage="No pending projects. Start by creating a new workstream."
        />
      </TabsContent>
      <TabsContent value="IN_PROGRESS">
        <ProjectGrid
          projects={activeProjects}
          onSelect={onSelect}
          emptyMessage="No active projects. Accept a bid to get started."
        />
      </TabsContent>
      <TabsContent value="COMPLETED">
        <ProjectGrid
          projects={completedProjects}
          onSelect={onSelect}
          emptyMessage="No completed projects yet."
        />
      </TabsContent>
    </Tabs>
  );
}

function FreelancerDashboardView({
  available = [],
  assigned = [],
  onSelect,
}: {
  available?: any[];
  assigned?: any[];
  onSelect: (p: any) => void;
}) {
  const activeAssigned = assigned.filter((p) =>
    ["IN_PROGRESS", "SUBMITTED"].includes(p.status),
  );
  const completedAssigned = assigned.filter((p) => p.status === "COMPLETED");

  return (
    <Tabs defaultValue="AVAILABLE">
      <div className="flex flex-col lg:flex-row items-center justify-between mb-8 gap-6 border-b border-border/50 pb-6">
        <TabsList className="w-full lg:w-auto overflow-x-auto no-scrollbar">
          <TabsTrigger value="AVAILABLE" className="gap-2 flex-1 lg:flex-none">
            <Globe className="w-3 h-3" /> Available{" "}
            <span className="opacity-50 ml-1">({available.length})</span>
          </TabsTrigger>
          <TabsTrigger value="ACTIVE" className="gap-2 flex-1 lg:flex-none">
            <Zap className="w-3 h-3" /> Active{" "}
            <span className="opacity-50 ml-1">({activeAssigned.length})</span>
          </TabsTrigger>
          <TabsTrigger value="HISTORY" className="gap-2 flex-1 lg:flex-none">
            <CheckCircle2 className="w-3 h-3" /> History{" "}
            <span className="opacity-50 ml-1">
              ({completedAssigned.length})
            </span>
          </TabsTrigger>
        </TabsList>
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
          <input
            type="text"
            placeholder="Filter workstreams..."
            className="w-full pl-12 pr-4 h-12 bg-secondary/20 border border-border/50 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
          />
        </div>
      </div>

      <TabsContent value="AVAILABLE">
        <ProjectGrid
          projects={available}
          onSelect={onSelect}
          emptyMessage="No projects currently available for bidding."
        />
      </TabsContent>
      <TabsContent value="ACTIVE">
        <ProjectGrid
          projects={activeAssigned}
          onSelect={onSelect}
          emptyMessage="You don't have any active projects currently."
        />
      </TabsContent>
      <TabsContent value="HISTORY">
        <ProjectGrid
          projects={completedAssigned}
          onSelect={onSelect}
          emptyMessage="No completed work history yet."
        />
      </TabsContent>
    </Tabs>
  );
}

function ProjectGrid({
  projects,
  onSelect,
  emptyMessage,
}: {
  projects: any[];
  onSelect: (p: any) => void;
  emptyMessage: string;
}) {
  if (!projects.length) {
    return (
      <Card className="py-24 flex flex-col items-center border-dashed border-2 bg-transparent rounded-[2.5rem] border-border/50">
        <div className="w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mb-6 border border-border/50 shadow-inner">
          <AlertCircle className="w-12 h-12 text-muted-foreground opacity-20" />
        </div>
        <p className="font-black text-xl text-muted-foreground uppercase tracking-[0.2em] opacity-40">
          Workspace Empty
        </p>
        <p className="text-sm text-muted-foreground mt-3 max-w-xs text-center font-medium opacity-60">
          {emptyMessage}
        </p>
      </Card>
    );
  }

  return (
    <motion.div
      layout
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
    >
      {projects.map((project: any, idx: number) => (
        <motion.div
          key={project._id}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="h-full"
        >
          <ProjectCard project={project} onClick={() => onSelect(project)} />
        </motion.div>
      ))}
    </motion.div>
  );
}

function ProjectCard({
  project,
  onClick,
}: {
  project: any;
  onClick: () => void;
}) {
  const budget =
    (project.milestones?.reduce((a: any, b: any) => a + b.amount, 0) || 0) /
    1e18;
  const milestoneCount = project.milestones?.length || 0;

  return (
    <Card
      className="group hover:border-primary/50 hover:bg-primary/2 hover:-translate-y-2 transition-all duration-500 cursor-pointer rounded-[2.5rem] overflow-hidden h-full shadow-2xl hover:shadow-primary/10 border-border/50 flex flex-col relative"
      onClick={onClick}
    >
      <div className="p-8 pb-4 flex-1">
        <div className="flex justify-between items-start mb-8">
          <StatusBadge status={project.status} />
          {project.deadline && (
            <div className="flex items-center gap-1.5 text-[9px] font-black text-muted-foreground uppercase tracking-widest bg-secondary/40 px-3 py-1.5 rounded-full border border-border/50">
              <Clock className="w-3 h-3 text-primary/70" />{" "}
              {new Date(project.deadline).toLocaleDateString()}
            </div>
          )}
        </div>

        <h3 className="text-2xl font-black group-hover:text-primary transition-colors leading-tight mb-4 tracking-tight">
          {project.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-3 min-h-15 leading-relaxed font-medium opacity-80">
          {project.description}
        </p>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">
              Milestones
            </span>
            <span className="text-sm font-bold">{milestoneCount} Steps</span>
          </div>
          <div className="h-8 w-px bg-border/50" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">
              Type
            </span>
            <span className="text-sm font-bold">Fixed Price</span>
          </div>
        </div>
      </div>

      <div className="px-8 pb-8">
        <div className="pt-6 border-t border-border/50 flex items-center justify-between mt-auto">
          <div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2 opacity-50">
              Locked Contract
            </p>
            <span className="text-3xl font-black text-primary flex items-baseline gap-1">
              {budget.toFixed(2)}{" "}
              <span className="text-xs opacity-50 font-bold">ETH</span>
            </span>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-secondary/50 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-500 shadow-xl group-hover:shadow-primary/40">
            <Plus className="w-6 h-6 text-muted-foreground group-hover:text-white transition-colors" />
          </div>
        </div>
      </div>
    </Card>
  );
}
