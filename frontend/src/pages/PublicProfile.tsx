import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userApi, postsApi } from '../lib/api';
import {
  User,
  MapPin,
  Globe,
  Github,
  Linkedin,
  Mail,
  Calendar,
  ShieldCheck,
  Star,
  Clock,
  Briefcase,
  Loader2,
  ArrowLeft,
  ExternalLink,
  Heart,
  Sparkles
} from 'lucide-react';
import { Card, CardContent, Button } from '../components/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export function PublicProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) fetchProfileData();
  }, [userId]);

  const fetchProfileData = async () => {
    try {
      const [userRes, postsRes] = await Promise.all([
        userApi.getById(userId!),
        postsApi.findAllByUser(userId!)
      ]);
      setProfile(userRes.data);
      setPosts(postsRes.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load profile");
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

  if (!profile) return null;

  return (
    <div className="min-h-screen pb-32 animate-in fade-in duration-700 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
      {/* Navigation */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-12 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-black uppercase tracking-widest">Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar: Identity & Stats */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-primary/20 bg-card/40 backdrop-blur-xl p-8 shadow-2xl overflow-hidden relative group">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-primary/20 to-purple-500/20 -z-10 group-hover:scale-110 transition-transform duration-700" />

            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-[2rem] bg-background border-4 border-primary/20 shadow-2xl flex items-center justify-center overflow-hidden mb-6 group-hover:rotate-3 transition-transform duration-500">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-muted-foreground opacity-20" />
                )}
              </div>

              <div className="space-y-2 mb-8">
                <h1 className="text-3xl font-black tracking-tight">{profile.name || 'Anonymous'}</h1>
                <div className="flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                  <ShieldCheck className="w-3 h-3 text-primary" />
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{profile.role}</span>
                </div>
              </div>

              {profile.bio && (
                <p className="text-sm text-muted-foreground font-medium leading-relaxed opacity-80 mb-8">
                  {profile.bio}
                </p>
              )}

              {/* Badges/Tags */}
              {profile.skills?.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-10">
                  {profile.skills.map((skill: string) => (
                    <span key={skill} className="text-[9px] font-black px-3 py-1.5 rounded-lg bg-secondary/50 text-muted-foreground uppercase tracking-widest border border-border/50">
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {/* Socials */}
              <div className="flex items-center gap-4 w-full pt-8 border-t border-border/50 justify-center">
                {profile.github && (
                  <a href={profile.github} target="_blank" className="p-3 rounded-2xl bg-secondary/30 hover:bg-primary/20 hover:text-primary transition-all">
                    <Github className="w-5 h-5" />
                  </a>
                )}
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" className="p-3 rounded-2xl bg-secondary/30 hover:bg-primary/20 hover:text-primary transition-all">
                    <Linkedin className="w-5 h-5" />
                  </a>
                )}
                {profile.website && (
                  <a href={profile.website} target="_blank" className="p-3 rounded-2xl bg-secondary/30 hover:bg-primary/20 hover:text-primary transition-all">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
          </Card>

          {/* Quick Stats Card */}
          <Card className="rounded-[2.5rem] border-border/50 bg-card/20 p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Star className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Rating</p>
                  <p className="text-lg font-black">{profile.rating || '5.0'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Completed</p>
                  <p className="text-lg font-black">{profile.completedProjects || 0}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content: Showcase Grid */}
        <div className="lg:col-span-8 space-y-12">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
              Verified Portfolio
              <span className="text-sm font-black px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">{posts.length}</span>
            </h2>
          </div>

          {posts.length === 0 ? (
            <div className="py-32 text-center bg-secondary/10 rounded-[3rem] border-2 border-dashed border-border/50 mx-4">
              <Sparkles className="w-12 h-12 text-muted-foreground opacity-20 mx-auto mb-4" />
              <p className="text-muted-foreground font-black uppercase tracking-widest opacity-40">No showcases published yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {posts.map((post, idx) => (
                <motion.div
                  key={post._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card
                    onClick={() => navigate(`/showcase/${post._id}`)}
                    className="group cursor-pointer rounded-[2.5rem] overflow-hidden border-border/50 bg-card/40 hover:border-primary/50 transition-all duration-500"
                  >
                    <div className="aspect-video bg-secondary/30 relative overflow-hidden">
                      {post.mediaUrl ? (
                        <img src={post.mediaUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center opacity-10"><Sparkles className="w-16 h-16" /></div>
                      )}
                    </div>
                    <CardContent className="p-8 space-y-4">
                      <h3 className="text-xl font-black group-hover:text-primary transition-colors">{post.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed opacity-80">{post.description}</p>
                      <div className="pt-6 border-t border-border/40 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-black text-primary">
                          View Project <ArrowLeft className="w-4 h-4 rotate-180" />
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Heart className="w-3 h-3 fill-red-400/20 text-red-400" />
                          <span className="text-[10px] font-bold">{post.likes || 0}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
