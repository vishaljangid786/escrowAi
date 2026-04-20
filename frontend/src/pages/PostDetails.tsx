import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postsApi } from '../lib/api';
import {
  ArrowLeft,
  ExternalLink,
  Heart,
  Share2,
  Tag,
  User,
  Calendar,
  Sparkles,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { Button, Card, CardContent } from '../components/ui';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const res = await postsApi.findOne(id!);
      setPost(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load post details");
      navigate('/showcase');
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!post) return null;
  console.log(post)

  return (
    <div className="min-h-screen pb-32 animate-in fade-in duration-700 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
      {/* Navigation */}
      <button
        onClick={() => navigate('/showcase')}
        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-12 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-black uppercase tracking-widest">Back to Showcase</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Media & Content */}
        <div className="lg:col-span-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[3rem] overflow-hidden bg-secondary/30 border border-border/50 aspect-video relative group shadow-2xl"
          >
            {post.mediaUrl ? (
              <img src={post.mediaUrl} alt={post.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center opacity-10">
                <Sparkles className="w-40 h-40" />
              </div>
            )}
            <div className="absolute top-8 left-8">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]" />
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Verified Work</span>
              </div>
            </div>
          </motion.div>

          <div className="space-y-6 px-4">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">{post.title}</h1>

            <div className="flex flex-wrap gap-3">
              {post.tags?.map((tag: string) => (
                <span key={tag} className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-black uppercase tracking-widest border border-primary/20">
                  <Tag className="w-3 h-3" /> {tag}
                </span>
              ))}
            </div>

            <div className="prose prose-invert max-w-none">
              <p className="text-lg text-muted-foreground leading-relaxed font-medium opacity-80 whitespace-pre-wrap">
                {post.description}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Author & Stats */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[2.5rem] border-primary/20 bg-card/40 backdrop-blur-xl p-8 shadow-2xl sticky top-32">
            <div className="space-y-8">
              {/* Author Info */}
              <div className="flex items-center gap-4 p-4 rounded-3xl bg-secondary/20 border border-border/50 group cursor-pointer hover:border-primary/50 transition-all" onClick={() => navigate(`/profile/${post.author?._id}`)}>
                <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                  {post.author?.avatar ? (
                    <img src={post.author.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-primary" />
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-black tracking-tight leading-none mb-1 group-hover:text-primary transition-colors">{post.author?.name || 'Anonymous'}</span>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">{post.author?.title || 'Expert Freelancer'}</span>
                </div>
                <ChevronRight className="w-5 h-5 ml-auto text-muted-foreground opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-3xl bg-secondary/10 border border-border/50 space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Appreciations</p>
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-400 fill-red-400/20" />
                    <span className="text-2xl font-black">{post.likes || 0}</span>
                  </div>
                </div>
                <div className="p-6 rounded-3xl bg-secondary/10 border border-border/50 space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Published</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    <span className="text-xl font-black">{new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-4 pt-4">
                {post.externalLink && (
                  <Button
                    className="w-full h-14 rounded-2xl gap-2 font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20"
                    onClick={() => window.open(post.externalLink, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" /> View Live Project
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="w-full h-14 rounded-2xl gap-2 font-black uppercase tracking-widest text-xs border-border/50"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success("Link copied to clipboard!");
                  }}
                >
                  <Share2 className="w-4 h-4" /> Share Case Study
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
