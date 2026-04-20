import { useState, useEffect } from 'react';
import { postsApi } from '../lib/api';
import { 
  Search, 
  Tag, 
  ExternalLink, 
  Heart, 
  User,
  Loader2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, Button } from '../components/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function FreelancerShowcase() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchPosts();
  }, [debouncedSearch]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await postsApi.findAll(debouncedSearch);
      setPosts(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch showcase posts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Header */}
      <div className="text-center space-y-6 pt-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-4"
        >
          <Sparkles className="w-3 h-3" />
          The Freelancer Showcase
        </motion.div>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter bg-gradient-to-r from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent leading-tight">
          Explore elite talent & <br/> <span className="text-primary">proven expertise.</span>
        </h1>
        <p className="text-muted-foreground text-lg sm:text-xl font-medium max-w-2xl mx-auto leading-relaxed opacity-80">
          Discover high-impact work samples, case studies, and contributions from our global network of verified experts.
        </p>
      </div>

      {/* Search Bar Section */}
      <div className="max-w-3xl mx-auto relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-[2.5rem] blur opacity-25 group-focus-within:opacity-100 transition duration-500" />
        <div className="relative flex items-center bg-card/40 backdrop-blur-xl border border-border/50 rounded-[2.5rem] p-2 pr-4 shadow-2xl focus-within:border-primary/50 transition-all duration-300">
          <div className="pl-6 text-muted-foreground">
            <Search className="w-5 h-5 opacity-50" />
          </div>
          <input 
            type="text" 
            placeholder="Search by title, skills, tags, or freelancer name..." 
            className="flex-1 bg-transparent border-none py-4 px-6 text-lg focus:ring-0 outline-none font-medium placeholder:text-muted-foreground/40"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {loading && <Loader2 className="w-5 h-5 animate-spin text-primary ml-2" />}
        </div>
      </div>

      {/* Posts Grid */}
      <div className="mt-12">
        {loading && posts.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-96 bg-card/40 rounded-[2.5rem] border border-border/50 animate-pulse glass" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-32 space-y-6 bg-secondary/10 rounded-[3rem] border-2 border-dashed border-border/50">
            <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto opacity-30">
              <Search className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black uppercase tracking-widest opacity-40">No Results Found</h3>
              <p className="text-muted-foreground font-medium opacity-60">Try adjusting your search terms or filters.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {posts.map((post, idx) => (
                <motion.div
                  key={post._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <PostCard post={post} navigate={navigate} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, navigate }: { post: any, navigate: any }) {
  return (
    <Card 
      onClick={() => navigate(`/showcase/${post._id}`)}
      className="group h-full flex flex-col overflow-hidden rounded-[2.5rem] border-border/50 bg-card/40 backdrop-blur-sm hover:border-primary/50 hover:bg-primary/[0.02] hover:-translate-y-2 transition-all duration-500 cursor-pointer shadow-xl hover:shadow-primary/10"
    >
      {/* Media Placeholder/Thumbnail */}
      <div className="aspect-[16/10] bg-secondary/30 relative overflow-hidden">
        {post.mediaUrl ? (
          <img 
            src={post.mediaUrl} 
            alt={post.title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-10 group-hover:rotate-6 transition-transform">
            <Sparkles className="w-20 h-20" />
          </div>
        )}
        <div className="absolute top-4 left-4">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                <span className="text-[9px] font-black text-white uppercase tracking-widest">Verified Work</span>
            </div>
        </div>
      </div>

      <CardContent className="p-8 flex flex-col flex-1">
        <div 
          className="flex items-center gap-3 mb-6 hover:bg-primary/5 p-2 rounded-2xl transition-colors cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/profile/${post.author?._id}`);
          }}
        >
            <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/20 flex items-center justify-center overflow-hidden">
                {post.author?.avatar ? (
                    <img src={post.author.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                    <User className="w-5 h-5 text-primary" />
                )}
            </div>
            <div className="flex flex-col">
                <span className="text-sm font-black tracking-tight leading-none mb-1 group-hover:text-primary transition-colors">{post.author?.name || 'Anonymous'}</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Master Freelancer</span>
            </div>
        </div>

        <h3 className="text-xl font-black mb-3 group-hover:text-primary transition-colors leading-tight">
          {post.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed font-medium opacity-80 mb-6 flex-1">
          {post.description}
        </p>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="text-[9px] font-black px-3 py-1 rounded-lg bg-secondary/50 text-muted-foreground uppercase tracking-wider border border-border/50 group-hover:border-primary/20 transition-colors">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="pt-6 border-t border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1.5 group/like text-muted-foreground hover:text-red-400 transition-colors">
              <Heart className="w-4 h-4 group-hover/like:fill-red-400" />
              <span className="text-xs font-bold">{post.likes || 0}</span>
            </button>
            {post.externalLink && (
              <a 
                href={post.externalLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">View Source</span>
              </a>
            )}
          </div>
          <div className="h-10 w-10 rounded-xl bg-primary group-hover:scale-110 transition-transform flex items-center justify-center shadow-lg shadow-primary/20">
            <ArrowRight className="w-5 h-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
