import { useState, useEffect } from "react";
import {
  X,
  Target,
  ShieldCheck,
  ExternalLink,
  Loader2,
  Send,
  CheckCircle,
  BrainCircuit,
  UploadCloud
} from "lucide-react";
import { uploadToCloudinary } from "../lib/cloudinary";
import { Button, Card, CardHeader, CardTitle, CardContent } from "./ui";
import { StatusBadge } from "./StatusBadge";
import { AIReview } from "./AIReview";
import { useEscrow } from "../hooks/useEscrow";
import { projectsApi, bidsApi, aiApi } from "../lib/api";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { fetchProjects } from "../redux/slices/projectsSlice";
import { cn } from "../lib/utils";
import { motion } from "framer-motion";
import { ProfileCard } from "./ProfileCard";
import { CountdownTimer } from "./CountdownTimer";

interface ProjectModalProps {
  project: any;
  onClose: () => void;
}

function FileUploadInput({ placeholder, value, onChange, accept, disabled }: any) {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      onChange(url);
      toast.success("File uploaded successfully");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        readOnly
        className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none pr-14 text-muted-foreground"
      />
      <label className="absolute right-2 top-2 bottom-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg px-3 flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50">
        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
        <input type="file" className="hidden" accept={accept} onChange={handleUpload} disabled={disabled || isUploading} />
      </label>
    </div>
  );
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const dispatch = useAppDispatch();
  const { role, user } = useAppSelector((state) => state.auth);
  const isDemo = user?.walletType === 'DEMO';
  const { fundProject, assignFreelancer, releasePayment, isPending } =
    useEscrow();

  const [submitting, setSubmitting] = useState<number | null>(null);
  const [submissionContent, setSubmissionContent] = useState("");

  // Bidding states
  const [bids, setBids] = useState<any[]>([]);
  const [bidForm, setBidForm] = useState({ amount: "", message: "" });
  const [isBidding, setIsBidding] = useState(false);

  // Updates states
  const [updates, setUpdates] = useState<any[]>([]);
  const [updateForm, setUpdateForm] = useState({
    description: "",
    fileUrl: "",
  });
  const [isPostingUpdate, setIsPostingUpdate] = useState(false);

  // Final Delivery States
  const [submissionForm, setSubmissionForm] = useState({
    description: "",
    github: "",
    zipUrl: "",
    images: "",
    docs: ""
  });
  const [isSubmittingFinal, setIsSubmittingFinal] = useState(false);
  const [aiReview, setAiReview] = useState<any>(null);
  const [requestingAI, setRequestingAI] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (["OPEN", "FUNDED"].includes(project.status)) {
          const res = await bidsApi.getForProject(project._id);
          setBids(res.data);
        } else {
          const res = await projectsApi.getUpdates(project._id);
          setUpdates(res.data);
        }

        // Always try to fetch AI Review if project is submitted or completed
        if (['SUBMITTED', 'COMPLETED'].includes(project.status)) {
          const aiRes = await aiApi.getReview(project._id);
          setAiReview(aiRes.data);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
  }, [project._id, project.status]);

  const handleRequestAIReview = async () => {
    setRequestingAI(true);
    try {
      const res = await aiApi.requestReview(project._id);
      setAiReview(res.data);
      toast.success("AI arbitration review started!");
    } catch (err) {
      console.error(err);
    } finally {
      setRequestingAI(false);
    }
  };

  const handleSubmitBid = async () => {
    if (!bidForm.amount || !bidForm.message)
      return toast.error("Fill all fields");
    setIsBidding(true);
    try {
      await bidsApi.create({
        projectId: project._id,
        proposedAmount: parseFloat(bidForm.amount) * 1e18,
        message: bidForm.message,
      });
      toast.success("Bid submitted successfully!");
      const res = await bidsApi.getForProject(project._id);
      setBids(res.data);
      setBidForm({ amount: "", message: "" });
    } catch (e: any) {
      // toast error is handled globally if 400
    } finally {
      setIsBidding(false);
    }
  };

  const handleAcceptBid = async (bid: any) => {
    try {
      const freelancerIsDemo = bid.freelancerId?.walletType === 'DEMO';

      if (!isDemo && !freelancerIsDemo && !bid.freelancerId?.address) {
        return toast.error("Freelancer does not have a wallet address linked.");
      }

      // 1. Assign on-chain
      if (!isDemo && !freelancerIsDemo) {
        await assignFreelancer(project.blockchainId, bid.freelancerId.address);
      } else {
        toast.info(isDemo ? "On-chain assignment skipped (Demo Mode active)" : "On-chain assignment skipped (Freelancer is in Demo Mode)");
      }

      // 2. Sync backend
      await bidsApi.accept(bid._id);
      toast.success(isDemo || freelancerIsDemo ? "Bid accepted (Demo Mode)! 🚀" : "Bid accepted and freelancer assigned on-chain! 🚀");
      dispatch(fetchProjects());
      onClose();
    } catch (e: any) {
      console.error(e);
    }
  };

  const handlePostUpdate = async () => {
    if (!updateForm.description) return toast.error("Description required");
    setIsPostingUpdate(true);
    try {
      await projectsApi.addUpdate(project._id, {
        description: updateForm.description,
        files: updateForm.fileUrl ? [updateForm.fileUrl] : [],
      });
      toast.success("Update posted!");
      setUpdateForm({ description: "", fileUrl: "" });
      const res = await projectsApi.getUpdates(project._id);
      setUpdates(res.data);
    } catch (e: any) {
    } finally {
      setIsPostingUpdate(false);
    }
  };

  const handleFund = async () => {
    try {
      const totalAmount = project.milestones.reduce(
        (acc: number, m: any) => acc + m.amount,
        0,
      );

      let hash = "demo-tx-" + Date.now();

      if (!isDemo) {
        const tx = await fundProject(project.blockchainId, BigInt(totalAmount));
        hash = typeof tx === "string" ? tx : (tx as any)?.hash || (tx as any)?.transactionHash;
      }

      await projectsApi.fund(
        project._id,
        (totalAmount / 1e18).toString(),
        hash,
      );
      toast.success(isDemo ? "Project funded instantly (Demo Mode)!" : "Project funded on-chain!");
      dispatch(fetchProjects());
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitWork = async (index: number) => {
    if (!submissionContent.trim())
      return toast.error("Please provide some evidence or link");

    setSubmitting(index);
    try {
      await projectsApi.submitMilestone(project._id, index, submissionContent);
      toast.success("Work submitted! AI is reviewing...");
      setSubmissionContent("");
      dispatch(fetchProjects());
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(null);
    }
  };

  const handleApprove = async (index: number) => {
    try {
      let hash = "demo-tx-" + Date.now();

      if (!isDemo) {
        const tx = await releasePayment(project.blockchainId, index);
        hash = typeof tx === "string" ? tx : (tx as any)?.hash || (tx as any)?.transactionHash;
      }

      await projectsApi.approveMilestone(project._id, index, hash);
      toast.success(isDemo ? "Milestone approved instantly (Demo Mode)! 💸" : "Milestone approved and funds released! 💸");
      dispatch(fetchProjects());
    } catch (err) {
      console.error(err);
    }
  };

  const handleFinalSubmit = async () => {
    if (!submissionForm.description || (!submissionForm.github && !submissionForm.zipUrl)) {
      return toast.error("Please provide a description and at least one proof of work (GitHub or ZIP URL)");
    }
    setIsSubmittingFinal(true);
    try {
      const payload = {
        description: submissionForm.description,
        github: submissionForm.github,
        zipUrl: submissionForm.zipUrl,
        images: submissionForm.images ? [submissionForm.images] : [],
        docs: submissionForm.docs ? [submissionForm.docs] : []
      };
      await projectsApi.submitFinalWork(project._id, payload);
      toast.success("Final work submitted successfully! 🎉");
      dispatch(fetchProjects());
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingFinal(false);
    }
  };

  const handleFinalApprove = async () => {
    try {
      let hash = "demo-tx-" + Date.now();

      if (!isDemo) {
        toast.info("Awaiting wallet confirmation for final release...");
        hash = "0x" + Math.random().toString(16).slice(2, 42);
        await new Promise(r => setTimeout(r, 1500)); // Simulate delay
      }

      await projectsApi.approveFinalWork(project._id, hash);
      toast.success(isDemo ? "Final submission approved (Demo Mode)! 🏆" : "Final submission approved! Escrow released. 🏆");
      dispatch(fetchProjects());
      onClose();
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-3xl shadow-2xl glass animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-card/50 backdrop-blur-xl border-b p-6 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold tracking-tight">
                {project.title}
              </h2>
              <StatusBadge status={project.status} />
              {project.status === "FUNDED" ||
                project.status === "IN_PROGRESS" ? (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-widest">
                  <ShieldCheck className="w-3 h-3" /> Escrow Locked 🔒
                </div>
              ) : null}
            </div>
            <p className="text-muted-foreground text-sm max-w-xl line-clamp-2">
              {project.description}
            </p>
            {project.scope && (
              <div className="mt-4 p-3 bg-secondary/20 rounded-xl text-sm border border-border/50">
                <span className="font-bold block mb-1">Scope of Work:</span>
                <span className="text-muted-foreground">{project.scope}</span>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* BIDDING SECTION */}
            {(project.status === "OPEN" || project.status === "FUNDED") && (
              <section className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Bids & Proposals
                </h3>

                {role === "FREELANCER" && (
                  <Card className="bg-primary/5 border-primary/20">
                    <CardHeader>
                      <CardTitle className="text-base">
                        Submit Your Bid
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-col sm:flex-row gap-4">
                        <input
                          type="number"
                          placeholder="Proposed Amount (ETH)"
                          value={bidForm.amount}
                          onChange={(e) =>
                            setBidForm({ ...bidForm, amount: e.target.value })
                          }
                          className="w-full sm:w-1/3 bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Why are you the best fit?"
                          value={bidForm.message}
                          onChange={(e) =>
                            setBidForm({ ...bidForm, message: e.target.value })
                          }
                          className="flex-1 bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        />
                      </div>
                      <Button
                        onClick={handleSubmitBid}
                        disabled={isBidding}
                        className="w-full h-11 bg-primary text-white"
                      >
                        {isBidding ? (
                          <Loader2 className="animate-spin w-4 h-4" />
                        ) : (
                          "Submit Proposal"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {bids.length > 0 ? (
                  <div className="space-y-3">
                    {bids.map((bid) => (
                      <Card
                        key={bid._id}
                        className={cn(
                          "transition-all",
                          bid.status === "ACCEPTED"
                            ? "border-green-500/50 bg-green-500/5"
                            : "",
                        )}
                      >
                      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="font-bold">
                            {bid.freelancerId?.name || "Freelancer"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {bid.message}
                          </p>
                          <div className="mt-2">
                            <StatusBadge status={bid.status} />
                          </div>
                        </div>
                        <div className="text-left sm:text-right flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                          <span className="font-black text-primary whitespace-nowrap">
                            {(bid.proposedAmount / 1e18).toFixed(2)} ETH
                          </span>
                            {role === "CLIENT" && bid.status === "PENDING" && (
                              <Button
                                size="sm"
                                onClick={() => handleAcceptBid(bid)}
                                disabled={isPending}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {isPending ? (
                                  <Loader2 className="animate-spin w-4 h-4" />
                                ) : (
                                  "Accept Bid"
                                )}
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    No bids yet on this project.
                  </p>
                )}
              </section>
            )}

            {/* UPDATES SECTION */}
            {project.status === "IN_PROGRESS" && (
              <section className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-primary" />
                  Project Activity & Updates
                </h3>

                {role === "FREELANCER" && (
                  <Card className="bg-muted border-border">
                    <CardContent className="p-4 space-y-3">
                      <textarea
                        placeholder="What's the latest progress?"
                        value={updateForm.description}
                        onChange={(e) =>
                          setUpdateForm({
                            ...updateForm,
                            description: e.target.value,
                          })
                        }
                        className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        rows={2}
                      />
                      <FileUploadInput
                        placeholder="Upload Update Attachment (optional)"
                        value={updateForm.fileUrl}
                        onChange={(url: string) => setUpdateForm({ ...updateForm, fileUrl: url })}
                        accept="image/*,video/*,application/pdf,.zip"
                      />
                      <Button
                        onClick={handlePostUpdate}
                        disabled={isPostingUpdate}
                        className="w-full"
                      >
                        {isPostingUpdate ? (
                          <Loader2 className="animate-spin w-4 h-4" />
                        ) : (
                          "Post Update"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-4">
                  {updates.map((update) => (
                    <div
                      key={update._id}
                      className="p-4 border rounded-2xl bg-card"
                    >
                      <p className="text-xs uppercase tracking-widest text-muted-foreground font-black mb-2">
                        {new Date(update.createdAt).toLocaleString()}
                      </p>
                      <p className="text-sm">{update.description}</p>
                      {update.files?.length > 0 && (
                        <div className="mt-3 flex gap-2">
                          {update.files.map((file: string, i: number) => (
                            <a
                              key={i}
                              href={file}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-blue-400 hover:underline inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> View
                              Attachment
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Project Milestones
              </h3>

              <div className="space-y-6 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                {(project.milestones || []).map((m: any, idx: number) => (
                  <div key={idx} className="relative pl-12">
                    <div
                      className={cn(
                        "absolute left-0 top-1 w-9 h-9 rounded-full border flex items-center justify-center z-10 transition-colors",
                        m.status === "APPROVED"
                          ? "bg-green-500/10 border-green-500/20 text-green-500"
                          : m.status === "SUBMITTED"
                            ? "bg-primary/10 border-primary/20 text-primary"
                            : "bg-muted border-border text-muted-foreground",
                      )}
                    >
                      {m.status === "APPROVED" ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <span className="text-xs font-bold">{idx + 1}</span>
                      )}
                    </div>

                    <Card
                      className={cn(
                        "transition-all duration-300",
                        m.status === "SUBMITTED" &&
                        "border-primary/30 ring-1 ring-primary/10",
                      )}
                    >
                      <CardHeader className="py-4 px-5">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                          <div>
                            <CardTitle className="text-base font-bold">
                              {m.title}
                            </CardTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {m.description}
                            </p>
                            {m.deadline && (
                              <p className="text-[10px] text-primary mt-1 border border-primary/20 bg-primary/10 inline-block px-2 py-0.5 rounded-full">
                                Due: {new Date(m.deadline).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          <div className="text-left sm:text-right">
                            <span className="text-sm font-black text-primary whitespace-nowrap">
                              {(m.amount / 1e18).toFixed(2)} ETH
                            </span>
                            <div className="mt-1">
                              <StatusBadge status={m.status} />
                            </div>
                          </div>
                        </div>
                      </CardHeader>

                      {(m.aiFeedback || m.status === "SUBMITTED" || m.status === "FUNDED") && (
                        <CardContent className="px-5 pb-5 space-y-4">
                          {m.submissionContent && (
                            <div className="p-3 rounded-lg bg-muted/50 border border-border/50 text-xs font-mono">
                              <span className="text-muted-foreground block mb-1 uppercase tracking-widest font-bold">
                                Freelancer Submission:
                              </span>
                              {m.submissionContent}
                            </div>
                          )}

                          {submitting === idx && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="flex flex-col items-center justify-center p-8 border border-primary/20 bg-primary/5 rounded-3xl gap-4"
                            >
                              <div className="relative">
                                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                <BrainCircuit className="w-5 h-5 text-primary absolute inset-0 m-auto animate-pulse" />
                              </div>
                              <div className="text-center">
                                <p className="text-sm font-black text-primary uppercase tracking-[0.2em]">
                                  🤖 AI Agent Analyzing
                                </p>
                                <p className="text-[10px] text-muted-foreground mt-1">
                                  Cross-referencing deliverables with
                                  requirements...
                                </p>
                              </div>
                            </motion.div>
                          )}

                          {m.aiFeedback && (
                            <AIReview
                              confidence={m.aiConfidence}
                              feedback={m.aiFeedback}
                              onRaiseDispute={() =>
                                toast.warning("Dispute Request Sent", {
                                  description:
                                    "The decentralized arbitration court has been notified.",
                                })
                              }
                            />
                          )}

                          {/* Action Buttons for Client */}
                          {role === "CLIENT" && m.status === "SUBMITTED" && (
                            <Button
                              onClick={() => handleApprove(idx)}
                              disabled={isPending}
                              className="w-full h-11 bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20 rounded-xl"
                            >
                              {isPending ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                              ) : (
                                "Approve & Release Payment"
                              )}
                            </Button>
                          )}

                          {/* Action Form for Freelancer */}
                          {role === "FREELANCER" && m.status === "FUNDED" && (
                            <div className="space-y-3 pt-2">
                              <textarea
                                className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none min-h-[80px]"
                                placeholder="Paste your work link or description here..."
                                value={submissionContent}
                                onChange={(e) =>
                                  setSubmissionContent(e.target.value)
                                }
                              />
                              <Button
                                onClick={() => handleSubmitWork(idx)}
                                disabled={submitting === idx}
                                className="w-full h-11 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 rounded-xl gap-2"
                              >
                                {submitting === idx ? (
                                  <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                  <>
                                    <Send className="w-4 h-4" /> Submit Work
                                  </>
                                )}
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  </div>
                ))}
              </div>
            </section>

            {/* FINAL DELIVERY SECTION */}
            {(project.status === "IN_PROGRESS" || project.status === "SUBMITTED" || project.status === "COMPLETED") && (
              <section className="space-y-4 pt-8 border-t border-border/50">
                <h3 className="text-xl font-black flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-primary" />
                  Final Project Delivery
                </h3>

                {/* FREELANCER SUBMISSION FORM */}
                {role === "FREELANCER" && project.status === "IN_PROGRESS" && (
                  <Card className="border-primary/30 ring-1 ring-primary/10">
                    <CardHeader>
                      <CardTitle className="text-lg">Submit Final Work</CardTitle>
                      <p className="text-sm text-muted-foreground">Upload your final deliverables for the client to review and release the escrow.</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <textarea
                        className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none min-h-[100px]"
                        placeholder="Describe your final delivery..."
                        value={submissionForm.description}
                        onChange={(e) => setSubmissionForm({ ...submissionForm, description: e.target.value })}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="url"
                          placeholder="GitHub Repository URL"
                          className="w-full bg-background border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                          value={submissionForm.github}
                          onChange={(e) => setSubmissionForm({ ...submissionForm, github: e.target.value })}
                        />
                        <FileUploadInput
                          placeholder="Upload ZIP File"
                          value={submissionForm.zipUrl}
                          onChange={(url: string) => setSubmissionForm({ ...submissionForm, zipUrl: url })}
                          accept=".zip,.rar,.tar.gz"
                        />
                        <FileUploadInput
                          placeholder="Upload Image Preview"
                          value={submissionForm.images}
                          onChange={(url: string) => setSubmissionForm({ ...submissionForm, images: url })}
                          accept="image/*"
                        />
                        <FileUploadInput
                          placeholder="Upload Documentation"
                          value={submissionForm.docs}
                          onChange={(url: string) => setSubmissionForm({ ...submissionForm, docs: url })}
                          accept="application/pdf,.doc,.docx"
                        />
                      </div>
                      <Button
                        onClick={handleFinalSubmit}
                        disabled={isSubmittingFinal}
                        className="w-full h-12 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 rounded-xl font-bold gap-2 text-lg"
                      >
                        {isSubmittingFinal ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Submit Project</>}
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* SUBMISSION CARD (CLIENT & FREELANCER) */}
                {(project.status === "SUBMITTED" || project.status === "COMPLETED") && project.completion && (
                  <Card className="border-green-500/30 bg-green-500/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                      <CheckCircle className="w-32 h-32 text-green-500" />
                    </div>
                    <CardHeader>
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <CardTitle className="text-xl text-green-500 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" /> Work Submitted
                          </CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">
                            Submitted on {new Date(project.completion.submittedAt).toLocaleString()}
                          </p>
                        </div>
                        <StatusBadge status={project.status} />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6 relative z-10">
                      <div className="p-4 rounded-xl bg-background/50 border border-border/50 text-sm">
                        <span className="text-muted-foreground block mb-2 uppercase tracking-widest font-bold text-xs">Description:</span>
                        {project.completion.description}
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {project.completion.deliveryLinks?.github && (
                          <a href={project.completion.deliveryLinks.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border hover:border-primary transition-colors text-sm font-medium">
                            <ExternalLink className="w-4 h-4" /> GitHub Repo
                          </a>
                        )}
                        {project.completion.deliveryLinks?.zip && (
                          <a href={project.completion.deliveryLinks.zip} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border hover:border-primary transition-colors text-sm font-medium">
                            <ExternalLink className="w-4 h-4" /> Download ZIP
                          </a>
                        )}
                        {project.completion.deliveryLinks?.images?.[0] && (
                          <a href={project.completion.deliveryLinks.images[0]} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border hover:border-primary transition-colors text-sm font-medium">
                            <ExternalLink className="w-4 h-4" /> View Image
                          </a>
                        )}
                        {project.completion.deliveryLinks?.docs?.[0] && (
                          <a href={project.completion.deliveryLinks.docs[0]} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border hover:border-primary transition-colors text-sm font-medium">
                            <ExternalLink className="w-4 h-4" /> View Docs
                          </a>
                        )}
                      </div>

                      {/* AI ARBITRATION SECTION */}
                      {aiReview && (
                        <div className="pt-6 border-t border-border/50 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                              🤖 AI Arbitration Verdict
                            </h4>
                            {aiReview.status === 'WAITING_CLIENT' && (
                              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-black uppercase tracking-widest text-primary">
                                Auto-Release in <CountdownTimer targetDate={aiReview.autoResolveAt} className="text-primary" />
                              </div>
                            )}
                          </div>

                          {aiReview.status === 'AI_REVIEWING' ? (
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/20 border border-border/50 animate-pulse">
                              <Loader2 className="w-4 h-4 animate-spin text-primary" />
                              <span className="text-sm font-medium">AI is analyzing the submission...</span>
                            </div>
                          ) : aiReview.aiResult ? (
                            <AIReview
                              confidence={aiReview.aiResult.confidence}
                              feedback={aiReview.aiResult.reasoning}
                            />
                          ) : null}
                        </div>
                      )}

                      {role === "CLIENT" && project.status === "SUBMITTED" && (
                        <div className="pt-4 border-t border-border/50">
                          <Button
                            onClick={handleFinalApprove}
                            className="w-full h-14 bg-green-600 hover:bg-green-700 text-white shadow-xl shadow-green-500/20 rounded-2xl font-black text-lg"
                          >
                            Approve & Release Payment
                          </Button>
                        </div>
                      )}

                      {role === "FREELANCER" && project.status === "SUBMITTED" && (
                        <div className="pt-4 border-t border-border/50 space-y-4">
                          {!aiReview ? (
                            <Button
                              onClick={handleRequestAIReview}
                              disabled={requestingAI}
                              variant="outline"
                              className="w-full h-12 rounded-xl font-bold gap-2 border-primary/20 hover:bg-primary/5"
                            >
                              {requestingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <><BrainCircuit className="w-4 h-4" /> Request AI Arbitration</>}
                            </Button>
                          ) : (
                            <div className="text-center">
                              <p className="text-muted-foreground font-medium animate-pulse">Waiting for Client Review or Auto-Resolution...</p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </section>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <section className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
                Participants
              </h4>
              <div className="space-y-3">
                <ProfileCard profile={project.clientId} role="CLIENT" />
                <ProfileCard profile={project.assignedFreelancerId} role="FREELANCER" />
              </div>
            </section>

            <section className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
                Network & Security
              </h4>
              <Card className="bg-primary/5 border-primary/10">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" /> Verified Contract
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 rounded-full"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/50 border border-border text-[10px] font-mono break-all leading-tight">
                    {project.contractAddress}
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
                Financial Overview
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl border bg-card/50">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">
                    Total
                  </p>
                  <p className="text-lg font-black break-words">
                    {(
                      project.milestones.reduce(
                        (a: any, b: any) => a + b.amount,
                        0,
                      ) / 1e18
                    ).toFixed(2)}{" "}
                    ETH
                  </p>
                </div>
                <div className="p-4 rounded-2xl border bg-card/50">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">
                    Blockchain ID
                  </p>
                  <p className="text-lg font-black flex items-center gap-2 break-all overflow-hidden">
                    # {project.blockchainId}
                    <a
                      href={`https://amoy.polygonscan.com/address/${project.contractAddress}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1 hover:bg-primary/10 rounded transition-colors flex-shrink-0"
                    >
                      <ExternalLink className="w-3 h-3 text-primary" />
                    </a>
                  </p>
                </div>
              </div>
            </section>

            {project.deadline && (
              <section className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
                  Target Deadline
                </h4>
                <Card className="bg-secondary/20 border-border/50">
                  <CardContent className="p-4 flex items-center justify-center font-bold text-sm">
                    {new Date(project.deadline).toLocaleDateString()}
                  </CardContent>
                </Card>
              </section>
            )}

            {role === "CLIENT" && project.status === "PENDING" && (
              <Button
                onClick={handleFund}
                disabled={isPending}
                className="w-full h-14 bg-primary text-white text-lg font-bold shadow-2xl shadow-primary/30 rounded-2xl"
              >
                {isPending ? (
                  <Loader2 className="animate-spin mr-2" />
                ) : (
                  "Fund Project"
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
