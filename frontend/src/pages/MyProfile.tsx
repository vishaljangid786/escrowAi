import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { postsApi } from '../lib/api';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '../components/ui';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Shield, BookOpen, ExternalLink,
  Plus, Briefcase, Trash2, Calendar, Globe, Pencil, X,
  Moon, Sun, Monitor
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/utils';

interface Post {
  _id: string;
  title: string;
  description: string;
  mediaUrl?: string;
  externalLink?: string;
  tags: string[];
  createdAt: string;
}

export function MyProfilePage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, loading: contextLoading } = useAuthContext();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mediaUrl: '',
    externalLink: '',
    tags: '',
  });

  useEffect(() => {
    if (user?._id) {
      fetchPosts();
    }
  }, [user?._id]);

  const fetchPosts = async () => {
    if (!user?._id) return;
    setLoadingPosts(true);
    try {
      const response = await postsApi.findAllByUser(user._id);
      setPosts(response.data);
    } catch (err) {
      console.error('Failed to fetch posts', err);
    } finally {
      setLoadingPosts(false);
    }
  };

  const handleEditClick = (post: Post) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      description: post.description,
      mediaUrl: post.mediaUrl || '',
      externalLink: post.externalLink || '',
      tags: post.tags.join(', '),
    });
    setShowAddPost(true);
  };

  const handleCancelEdit = () => {
    setEditingPost(null);
    setFormData({ title: '', description: '', mediaUrl: '', externalLink: '', tags: '' });
    setShowAddPost(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
      };

      if (editingPost) {
        await postsApi.update(editingPost._id, payload);
        toast.success('Work updated successfully');
      } else {
        await postsApi.create(payload);
        toast.success('Work posted successfully');
      }

      setFormData({ title: '', description: '', mediaUrl: '', externalLink: '', tags: '' });
      setShowAddPost(false);
      setEditingPost(null);
      fetchPosts();
    } catch (err) {
      toast.error(editingPost ? 'Failed to update work' : 'Failed to post work');
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this work sample?')) return;
    try {
      await postsApi.remove(id);
      toast.success('Work deleted successfully');
      fetchPosts();
    } catch (err) {
      toast.error('Failed to delete work');
    }
  };

  if (contextLoading && !user) return <div className="p-8 text-center">Loading profile...</div>;
  if (!user) return <div className="p-8 text-center">Please sign in to view your profile.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 pb-20">
      {/* Profile Header */}
      <div className="relative group">
        <div className="h-48 sm:h-64 w-full bg-gradient-to-br from-primary/30 via-purple-600/10 to-blue-600/10 rounded-[2rem] border border-border/50 shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px]" />
        </div>

        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 px-8 -mt-16 relative z-10">
          <div className="w-32 h-32 sm:w-40 sm:h-40 bg-card rounded-3xl border-8 border-background flex items-center justify-center shadow-2xl transform transition-transform group-hover:scale-105 duration-500">
            {
              user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <User className="w-16 h-16 sm:w-20 sm:h-20 text-primary" />
              )
            }
          </div>
          <div className="flex-1 text-center sm:text-left pb-4">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {user.name || 'Anonymous User'}
            </h1>
            <p className="text-muted-foreground flex items-center justify-center sm:justify-start gap-2 mt-1 font-medium">
              <Mail className="w-4 h-4 text-primary/70" /> {user.email}
            </p>
          </div>
          <div className="pb-4">
            <Button onClick={() => navigate('/profile/edit')} className="gap-2 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
              <Pencil className="w-4 h-4" /> Edit Profile
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="glass border-primary/10 group">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Monitor className="w-5 h-5 text-primary" /> Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-secondary/30 rounded-xl border border-border/50">
                <button
                  onClick={() => setTheme('light')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all",
                    theme === 'light' ? "bg-background shadow-lg text-primary scale-105 font-bold" : "text-muted-foreground hover:bg-background/50"
                  )}
                >
                  <Sun className="w-4 h-4" /> Light
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all",
                    theme === 'dark' ? "bg-background shadow-lg text-primary scale-105 font-bold" : "text-muted-foreground hover:bg-background/50"
                  )}
                >
                  <Moon className="w-4 h-4" /> Dark
                </button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-primary/10 overflow-hidden group">
            <div className="h-1.5 w-full bg-primary/20 absolute top-0 left-0" />
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" /> Role Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl border border-border/50">
                <span className="text-sm font-medium">Account Type</span>
                <span className="text-xs font-black uppercase text-primary bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
                  {user.role}
                </span>
              </div>
              {user.title && (
                <div className="space-y-1 px-1">
                  <span className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Title</span>
                  <p className="text-sm font-bold text-foreground/80">{user.title}</p>
                </div>
              )}
              {user.role === 'CLIENT' && user.companyName && (
                <div className="space-y-1 px-1">
                  <span className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Company</span>
                  <p className="text-sm font-bold text-foreground/80">{user.companyName}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass border-primary/10 group">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" /> Connectivity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {user.website && (
                <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm p-3 rounded-xl bg-secondary/20 border border-transparent hover:border-primary/20 hover:bg-secondary/40 transition-all text-muted-foreground hover:text-primary">
                  <Globe className="w-4 h-4" /> Website
                </a>
              )}
              {!user.website && (
                <div className="text-center py-4 px-2 border border-dashed rounded-xl border-border/50">
                  <p className="text-xs text-muted-foreground italic">No links established</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          <Card className="glass border-primary/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <BookOpen className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> Professional Bio
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-muted-foreground leading-relaxed font-medium">
                {user.bio || 'This user has not curated their professional bio yet.'}
              </p>

              {user.skills && user.skills.length > 0 && (
                <div className="mt-8 space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/70">Technical Arsenal</h4>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map(skill => (
                      <span key={skill} className="px-4 py-1.5 bg-secondary/50 border border-primary/10 rounded-xl text-xs font-bold text-foreground/80 hover:border-primary/30 transition-colors">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Portfolio Section */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <h2 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tight">
                <Briefcase className="w-6 h-6 text-primary" /> Portfolio Showcase
              </h2>
              <Button
                onClick={() => { setEditingPost(null); setShowAddPost(!showAddPost); }}
                variant={showAddPost ? "ghost" : "default"}
                className="gap-2 w-full sm:w-auto"
              >
                {showAddPost ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showAddPost ? 'Cancel' : 'Post New Work'}
              </Button>
            </div>

            {showAddPost && (
              <Card className="border-primary/30 shadow-2xl animate-in zoom-in-95 duration-300 rounded-[2rem]">
                <CardHeader>
                  <CardTitle className="text-lg">{editingPost ? 'Update Work Sample' : 'Share Your Excellence'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Project Title</label>
                      <Input
                        placeholder="e.g. DeFi Lending Protocol Interface"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        required
                        className="h-12 bg-secondary/20 rounded-xl border-border/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Description</label>
                      <textarea
                        className="flex min-h-[120px] w-full rounded-xl border border-border/50 bg-secondary/20 px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        placeholder="Explain the technical challenges and your solution..."
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Cover Media URL</label>
                        <Input
                          placeholder="https://..."
                          value={formData.mediaUrl}
                          onChange={e => setFormData({ ...formData, mediaUrl: e.target.value })}
                          className="h-12 bg-secondary/20 rounded-xl border-border/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Live Demo / Repo</label>
                        <Input
                          placeholder="https://..."
                          value={formData.externalLink}
                          onChange={e => setFormData({ ...formData, externalLink: e.target.value })}
                          className="h-12 bg-secondary/20 rounded-xl border-border/50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tags (Comma Separated)</label>
                      <Input
                        placeholder="React, Solidity, Web3.js"
                        value={formData.tags}
                        onChange={e => setFormData({ ...formData, tags: e.target.value })}
                        className="h-12 bg-secondary/20 rounded-xl border-border/50"
                      />
                    </div>
                    <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
                      <Button type="button" variant="ghost" onClick={handleCancelEdit} className="rounded-xl">Cancel</Button>
                      <Button type="submit" className="rounded-xl px-8 font-bold">{editingPost ? 'Update Work' : 'Launch Post'}</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-6">
              {loadingPosts ? (
                <div className="text-center py-20">
                  <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground font-medium animate-pulse">Syncing with blockchain...</p>
                </div>
              ) : posts.length === 0 ? (
                <Card className="border-dashed border-2 py-20 flex flex-col items-center justify-center bg-transparent rounded-[2rem]">
                  <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center mb-6">
                    <Briefcase className="w-10 h-10 text-muted-foreground/30" />
                  </div>
                  <p className="text-xl font-bold text-muted-foreground/50 uppercase tracking-widest">Portfolio Empty</p>
                  <p className="text-sm text-muted-foreground mt-2">Start showcasing your work to build your professional profile.</p>
                </Card>
              ) : (
                posts.map(post => (
                  <Card key={post._id} className="group hover:border-primary/40 transition-all duration-500 overflow-hidden rounded-[2rem] shadow-xl hover:shadow-primary/5">
                    <div className="flex flex-col lg:flex-row">
                      {post.mediaUrl && (
                        <div className="lg:w-64 h-64 lg:h-auto bg-secondary/50 overflow-hidden relative">
                          <img src={post.mediaUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      )}
                      <div className="flex-1 p-8 flex flex-col">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <h3 className="text-2xl font-black mb-2 group-hover:text-primary transition-colors leading-tight">{post.title}</h3>
                            <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-6 font-medium">
                              {post.description}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditClick(post)}
                              className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeletePost(post._id)}
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-6">
                          {post.tags.map(tag => (
                            <span key={tag} className="text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/10 px-3 py-1 rounded-lg border border-primary/20">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between mt-auto pt-6 border-t border-border/30 gap-4">
                          <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground bg-secondary/30 px-4 py-2 rounded-full">
                            <Calendar className="w-3.5 h-3.5 text-primary/70" />
                            {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </div>
                          {post.externalLink && (
                            <a
                              href={post.externalLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-all group/link"
                            >
                              View Live Asset <ExternalLink className="w-4 h-4 transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
