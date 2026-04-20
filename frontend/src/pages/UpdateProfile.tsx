import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { userApi } from '../lib/api';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '../components/ui';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Shield, BookOpen, Briefcase, Globe, Upload, Loader2, ChevronDown } from 'lucide-react';
import { uploadToCloudinary } from '../lib/cloudinary';

export function UpdateProfilePage() {
  const navigate = useNavigate();
  const { user, refreshProfile, loading: contextLoading } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    avatar: '',
    bio: '',
    role: 'FREELANCER' as 'CLIENT' | 'FREELANCER',
    companyName: '',
    industry: '',
    website: '',
    title: '',
    skills: '',
    experience: '',
    github: '',
    portfolioLinks: '',
    linkedin: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        avatar: user.avatar || '',
        bio: user.bio || '',
        role: user.role || 'FREELANCER',
        companyName: user.companyName || '',
        industry: user.industry || '',
        website: user.website || '',
        title: user.title || '',
        skills: user.skills ? user.skills.join(', ') : '',
        experience: user.experience || '',
        github: user.github || '',
        portfolioLinks: user.portfolioLinks ? user.portfolioLinks.join(', ') : '',
        linkedin: user.linkedin || '',
      });
    }
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const url = await uploadToCloudinary(file);
      setFormData(prev => ({ ...prev, avatar: url }));
      toast.success("Avatar uploaded successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload avatar");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = { ...formData };
      if (payload.skills) payload.skills = payload.skills.split(',').map((s: string) => s.trim());
      if (payload.portfolioLinks) payload.portfolioLinks = payload.portfolioLinks.split(',').map((s: string) => s.trim());

      await userApi.updateProfile(payload);
      await refreshProfile();
      toast.success('Profile updated successfully');
      navigate('/profile');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (contextLoading && !user) return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 pb-24">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6">
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          <div className="relative w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20 shadow-xl shadow-primary/5 overflow-hidden group">
            {formData.avatar ? (
              <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-primary" />
            )}
            <label className="absolute inset-0 bg-black/60 hidden group-hover:flex items-center justify-center cursor-pointer transition-all">
              {isUploadingAvatar ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Upload className="w-6 h-6 text-white" />}
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploadingAvatar} />
            </label>
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Identity Settings</h1>
            <p className="text-muted-foreground font-medium">Keep your professional persona current</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate('/profile')} className="gap-2 rounded-xl h-12 px-6 font-bold w-full sm:w-auto">
          <ArrowLeft className="w-4 h-4" /> Exit to Profile
        </Button>
      </div>

      <Card className="glass border-primary/10 rounded-[2.5rem] shadow-2xl overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-secondary/10 px-8 py-6">
          <CardTitle className="text-xl font-black uppercase tracking-widest text-primary/80">Core Profile</CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" /> Email (Read-only)
                </label>
                <Input value={user?.email || ''} disabled className="h-12 bg-secondary/20 rounded-xl border-border/50 opacity-60 font-bold" />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-2">
                  <User className="w-3.5 h-3.5" /> Public Display Name
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Satoshi Nakamoto"
                  className="h-12 bg-secondary/10 rounded-xl border-border/50 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5" /> Operational Role
                </label>
                <div className="relative group">
                  <select
                    className="flex h-12 w-full rounded-xl border border-border/50 bg-secondary/10 px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none appearance-none cursor-pointer pr-10 transition-all hover:bg-secondary/20"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'CLIENT' | 'FREELANCER' })}
                  >
                    <option value="CLIENT" className="bg-background">Employer / Client</option>
                    <option value="FREELANCER" className="bg-background">Expert / Freelancer</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none group-hover:text-primary transition-colors" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5" /> Website / Portfolio
                </label>
                <Input
                  value={formData.website}
                  onChange={e => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://yourdomain.com"
                  className="h-12 bg-secondary/10 rounded-xl border-border/50"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5" /> Professional Narrative (Bio)
              </label>
              <textarea
                className="flex min-h-[120px] w-full rounded-xl border border-border/50 bg-secondary/10 px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Briefly describe your expertise and value proposition..."
              />
            </div>

            {formData.role === 'CLIENT' && (
              <div className="space-y-6 pt-6 border-t border-border/50 animate-in fade-in duration-500">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  <h3 className="font-black uppercase tracking-widest text-sm">Corporate Details</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Entity Name</label>
                    <Input value={formData.companyName} onChange={e => setFormData({ ...formData, companyName: e.target.value })} placeholder="e.g. Global Tech Solutions" className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Market Industry</label>
                    <Input value={formData.industry} onChange={e => setFormData({ ...formData, industry: e.target.value })} placeholder="e.g. Fintech, AI Research" className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                  </div>
                </div>
              </div>
            )}

            {formData.role === 'FREELANCER' && (
              <div className="space-y-6 pt-6 border-t border-border/50 animate-in fade-in duration-500">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  <h3 className="font-black uppercase tracking-widest text-sm">Specialist Profile</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Professional Designation</label>
                    <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Senior Smart Contract Auditor" className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Experience Level</label>
                    <Input value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })} placeholder="e.g. 7+ Years in Crypto" className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Technical Stack (Comma Separated)</label>
                  <Input value={formData.skills} onChange={e => setFormData({ ...formData, skills: e.target.value })} placeholder="React, Rust, Solidity, AWS" className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Input value={formData.github} onChange={e => setFormData({ ...formData, github: e.target.value })} placeholder="https://github.com/..." className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                  </div>
                  <div className="space-y-3">
                    <Input value={formData.linkedin} onChange={e => setFormData({ ...formData, linkedin: e.target.value })} placeholder="https://linkedin.com/..." className="h-12 bg-secondary/10 rounded-xl border-border/50" />
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4">
              <Button type="submit" className="w-full h-14 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Synchronizing Identity...
                  </div>
                ) : 'Commit Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
