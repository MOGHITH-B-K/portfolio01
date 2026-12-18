import React, { useState } from 'react';
import {
  ExternalLink,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Database,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  Zap
} from 'lucide-react';
import {
  PortfolioData,
  Profile,
  Experience,
  Education,
  Project,
  Certificate,
  SocialLink,
  SupabaseConfig
} from '../../types/portfolio';
import { processImageFile, generateId } from '../../utils/image';
import {
  sortByOrder,
  reorderWithSequentialNumbers,
  normalizeOrderNumbers,
  sanitizeSectionOrder,
  sanitizeOrderNum
} from '../../utils/order';
import {
  persistItem,
  saveCredentials,
  getSavedCredentials,
  testSupabaseConnectivity,
  ConnectionDiagnostic,
  syncAllToSupabase,
  PRODUCTION_CONFIG,
  ADMIN_PW,
  SESSION_KEY
} from '../../services/supabase';
import { Modal } from '../common/Modal';

interface AdminConsoleProps {
  data: PortfolioData;
  isConnected: boolean;
  onDataChange: (updated: PortfolioData) => void;
  onBackToSite: () => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
  onTestConnection: () => Promise<boolean>;
}

type TabType =
  | 'profile'
  | 'sequence'
  | 'experience'
  | 'education'
  | 'projects'
  | 'certificates'
  | 'contact'
  | 'supabase';

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  data,
  isConnected,
  onDataChange,
  onBackToSite,
  onLogout,
  onToast,
  onTestConnection
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');

  // Form states
  const [profileForm, setProfileForm] = useState<Profile>({ ...data.profile });
  const [contactForm, setContactForm] = useState({
    email: data.contact.email,
    phone: data.contact.phone,
    location: data.contact.location,
    sub: data.contact.sub,
    socials: [...data.contact.socials]
  });

  const [supabaseForm, setSupabaseForm] = useState<SupabaseConfig>(getSavedCredentials());
  const [diagnostic, setDiagnostic] = useState<ConnectionDiagnostic | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);

  // Modal states
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<Experience | null>(null);

  const [eduModalOpen, setEduModalOpen] = useState(false);
  const [editingEdu, setEditingEdu] = useState<Education | null>(null);

  const [projModalOpen, setProjModalOpen] = useState(false);
  const [editingProj, setEditingProj] = useState<Project | null>(null);

  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certificate | null>(null);

  // Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    onToast('Saving profile to Supabase...');
    const updated = {
      ...data,
      profile: { ...profileForm }
    };
    onDataChange(updated);
    const res = await persistItem('profiles', profileForm);
    if (res.ok) {
      onToast('Profile saved & synced ✓');
    } else {
      onToast(`Saved locally. Supabase error: ${res.error}`);
    }
  };

  // Profile Image Upload
  const handleProfilePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onToast('Processing profile photo...');
    processImageFile(file, (dataUrl) => {
      setProfileForm((prev) => ({ ...prev, photo: dataUrl }));
      onToast('Photo ready for saving ✓');
    });
  };

  // Section Showcase Sequence Save
  const handleSaveSectionSequence = async (newSequence: string[]) => {
    const cleanSequence = sanitizeSectionOrder(newSequence);
    const updatedProfile: Profile = {
      ...profileForm,
      section_order: cleanSequence,
      sectionOrder: cleanSequence
    };
    setProfileForm(updatedProfile);
    const updatedData: PortfolioData = {
      ...data,
      profile: updatedProfile
    };
    onDataChange(updatedData);
    onToast('Showcase sequence updated & saved ✓');
    await persistItem('profiles', updatedProfile);
  };

  // Experience Save & Order Management
  const handleSaveExperience = async (exp: Experience) => {
    let updatedList: Experience[];
    if (editingExp) {
      updatedList = data.experience.map((x) => (x.id === exp.id ? exp : x));
    } else {
      updatedList = [...data.experience, exp];
    }
    updatedList = sortByOrder(updatedList);
    const nextData = { ...data, experience: updatedList };
    onDataChange(nextData);
    setExpModalOpen(false);
    setEditingExp(null);

    onToast('Saving experience...');
    const res = await persistItem('experiences', exp);
    if (res.ok) {
      onToast('Experience saved ✓');
    } else {
      onToast(`Saved locally. Supabase error: ${res.error}`);
    }
  };

  const handleReorderExperience = async (fromIdx: number, toIdx: number) => {
    const reordered = reorderWithSequentialNumbers(data.experience, fromIdx, toIdx);
    const nextData = { ...data, experience: reordered };
    onDataChange(nextData);
    onToast('Experience order updated ✓');
    await Promise.all(reordered.map((item) => persistItem('experiences', item)));
  };

  const handleNormalizeExperienceOrder = async () => {
    const normalized = normalizeOrderNumbers(data.experience);
    const nextData = { ...data, experience: normalized };
    onDataChange(nextData);
    onToast('Experience numbers orderly sequenced 1..N ✓');
    await Promise.all(normalized.map((item) => persistItem('experiences', item)));
  };

  const handleDeleteExperience = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experience entry?')) return;
    const nextList = data.experience.filter((x) => x.id !== id);
    onDataChange({ ...data, experience: nextList });
    onToast('Deleting experience...');
    await persistItem('experiences', id, 'delete');
    onToast('Experience deleted');
  };

  // Education Save & Order Management
  const handleSaveEducation = async (edu: Education) => {
    let updatedList: Education[];
    if (editingEdu) {
      updatedList = data.education.map((x) => (x.id === edu.id ? edu : x));
    } else {
      updatedList = [...data.education, edu];
    }
    updatedList = sortByOrder(updatedList);
    const nextData = { ...data, education: updatedList };
    onDataChange(nextData);
    setEduModalOpen(false);
    setEditingEdu(null);

    onToast('Saving education...');
    const res = await persistItem('educations', edu);
    if (res.ok) {
      onToast('Education saved ✓');
    } else {
      onToast(`Saved locally. Supabase error: ${res.error}`);
    }
  };

  const handleReorderEducation = async (fromIdx: number, toIdx: number) => {
    const reordered = reorderWithSequentialNumbers(data.education, fromIdx, toIdx);
    const nextData = { ...data, education: reordered };
    onDataChange(nextData);
    onToast('Education order updated ✓');
    await Promise.all(reordered.map((item) => persistItem('educations', item)));
  };

  const handleNormalizeEducationOrder = async () => {
    const normalized = normalizeOrderNumbers(data.education);
    const nextData = { ...data, education: normalized };
    onDataChange(nextData);
    onToast('Education numbers orderly sequenced 1..N ✓');
    await Promise.all(normalized.map((item) => persistItem('educations', item)));
  };

  const handleDeleteEducation = async (id: string) => {
    if (!confirm('Are you sure you want to delete this education entry?')) return;
    const nextList = data.education.filter((x) => x.id !== id);
    onDataChange({ ...data, education: nextList });
    onToast('Deleting education...');
    await persistItem('educations', id, 'delete');
    onToast('Education deleted');
  };

  // Projects Save & Order Management
  const handleSaveProject = async (proj: Project) => {
    let updatedList: Project[];
    if (editingProj) {
      updatedList = data.projects.map((x) => (x.id === proj.id ? proj : x));
    } else {
      updatedList = [...data.projects, proj];
    }
    updatedList = sortByOrder(updatedList);
    const nextData = { ...data, projects: updatedList };
    onDataChange(nextData);
    setProjModalOpen(false);
    setEditingProj(null);

    onToast('Saving project...');
    const res = await persistItem('projects', proj);
    if (res.ok) {
      onToast('Project saved ✓');
    } else {
      onToast(`Saved locally. Supabase error: ${res.error}`);
    }
  };

  const handleReorderProjects = async (fromIdx: number, toIdx: number) => {
    const reordered = reorderWithSequentialNumbers(data.projects, fromIdx, toIdx);
    const nextData = { ...data, projects: reordered };
    onDataChange(nextData);
    onToast('Projects order updated ✓');
    await Promise.all(reordered.map((item) => persistItem('projects', item)));
  };

  const handleNormalizeProjectsOrder = async () => {
    const normalized = normalizeOrderNumbers(data.projects);
    const nextData = { ...data, projects: normalized };
    onDataChange(nextData);
    onToast('Projects numbers orderly sequenced 1..N ✓');
    await Promise.all(normalized.map((item) => persistItem('projects', item)));
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    const nextList = data.projects.filter((x) => x.id !== id);
    onDataChange({ ...data, projects: nextList });
    onToast('Deleting project...');
    await persistItem('projects', id, 'delete');
    onToast('Project deleted');
  };

  // Certificates Save & Order Management
  const handleSaveCertificate = async (cert: Certificate) => {
    let updatedList: Certificate[];
    if (editingCert) {
      updatedList = data.certificates.map((x) => (x.id === cert.id ? cert : x));
    } else {
      updatedList = [...data.certificates, cert];
    }
    updatedList = sortByOrder(updatedList);
    const nextData = { ...data, certificates: updatedList };
    onDataChange(nextData);
    setCertModalOpen(false);
    setEditingCert(null);

    onToast('Saving certificate...');
    const res = await persistItem('certificates', cert);
    if (res.ok) {
      onToast('Certificate saved ✓');
    } else {
      onToast(`Saved locally. Supabase error: ${res.error}`);
    }
  };

  const handleReorderCertificates = async (fromIdx: number, toIdx: number) => {
    const reordered = reorderWithSequentialNumbers(data.certificates, fromIdx, toIdx);
    const nextData = { ...data, certificates: reordered };
    onDataChange(nextData);
    onToast('Certificates order updated ✓');
    await Promise.all(reordered.map((item) => persistItem('certificates', item)));
  };

  const handleNormalizeCertificatesOrder = async () => {
    const normalized = normalizeOrderNumbers(data.certificates);
    const nextData = { ...data, certificates: normalized };
    onDataChange(nextData);
    onToast('Certificates numbers orderly sequenced 1..N ✓');
    await Promise.all(normalized.map((item) => persistItem('certificates', item)));
  };

  const handleDeleteCertificate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) return;
    const nextList = data.certificates.filter((x) => x.id !== id);
    onDataChange({ ...data, certificates: nextList });
    onToast('Deleting certificate...');
    await persistItem('certificates', id, 'delete');
    onToast('Certificate deleted');
  };

  // Contact Save
  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    onToast('Saving contact info...');
    const updatedContact = {
      ...data.contact,
      email: contactForm.email,
      phone: contactForm.phone,
      location: contactForm.location,
      sub: contactForm.sub,
      socials: contactForm.socials
    };
    onDataChange({ ...data, contact: updatedContact });
    const res = await persistItem('contacts', updatedContact);
    if (res.ok) {
      onToast('Contact details saved ✓');
    } else {
      onToast(`Saved locally. Supabase error: ${res.error}`);
    }
  };

  // Social Links management
  const handleAddSocial = () => {
    setContactForm((prev) => ({
      ...prev,
      socials: [...prev.socials, { label: '', url: '' }]
    }));
  };

  const handleUpdateSocial = (index: number, field: 'label' | 'url', val: string) => {
    setContactForm((prev) => {
      const copy = [...prev.socials];
      copy[index] = { ...copy[index], [field]: val };
      return { ...prev, socials: copy };
    });
  };

  const handleRemoveSocial = (index: number) => {
    setContactForm((prev) => ({
      ...prev,
      socials: prev.socials.filter((_, i) => i !== index)
    }));
  };

  // Supabase Save
  const handleSaveSupabaseConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    onToast('Testing Supabase connection...');
    saveCredentials(supabaseForm);
    const ok = await onTestConnection();
    if (ok) {
      onToast('Connected & synced with Supabase ✓');
      const diagRes = await testSupabaseConnectivity();
      setDiagnostic(diagRes);
    } else {
      onToast('Connection failed. Please check URL and Key.');
    }
  };

  // Run live database diagnostics & measure latency
  const handleRunDiagnostic = async () => {
    setIsDiagnosing(true);
    onToast('Testing Supabase connectivity & schema latency...');
    try {
      const res = await testSupabaseConnectivity();
      setDiagnostic(res);
      if (res.ok) {
        onToast(`Connection healthy! Roundtrip latency: ${res.latencyMs}ms ✓`);
      } else {
        onToast(`Diagnostic warning: ${res.error || 'Some tables missing'}`);
      }
    } catch (e: any) {
      onToast(`Diagnostic failed: ${e.message}`);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Switch to verified production database
  const handleUseProductionDB = async () => {
    setSupabaseForm(PRODUCTION_CONFIG);
    saveCredentials(PRODUCTION_CONFIG);
    onToast('Connecting to verified production database...');
    const ok = await onTestConnection();
    if (ok) {
      onToast('Connected to verified live Supabase database ✓');
      const diagRes = await testSupabaseConnectivity();
      setDiagnostic(diagRes);
    } else {
      onToast('Switched credentials. Try testing connection again.');
    }
  };

  // Sync all local data to Supabase database
  const handleSyncAllToSupabase = async () => {
    setIsSyncingAll(true);
    onToast('Storing all local portfolio records to database...');
    try {
      const res = await syncAllToSupabase(data);
      if (res.ok) {
        onToast(`Successfully stored all ${res.count} records to database ✓`);
      } else {
        onToast(`Stored ${res.count} records. Error: ${res.error}`);
      }
    } catch (e: any) {
      onToast(`Failed to store records: ${e.message}`);
    } finally {
      setIsSyncingAll(false);
    }
  };

  // Copy SQL Schema
  const handleCopySchema = async () => {
    try {
      const schemaText = `-- Supabase Table Schema & Policies for Moghith Portfolio
CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY DEFAULT 'main', name TEXT NOT NULL, role TEXT, tagline TEXT, bio TEXT, photo TEXT, skills TEXT[], location TEXT, resume TEXT, effects JSONB, section_order TEXT[], updated_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS experiences (id TEXT PRIMARY KEY, role TEXT NOT NULL, org TEXT, type TEXT, period TEXT, location TEXT, link TEXT, description TEXT, order_num INTEGER DEFAULT 1, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS educations (id TEXT PRIMARY KEY, degree TEXT NOT NULL, institution TEXT, period TEXT, grade TEXT, description TEXT, order_num INTEGER DEFAULT 1, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT, tech TEXT[], link TEXT, repo TEXT, image TEXT, order_num INTEGER DEFAULT 1, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS certificates (id TEXT PRIMARY KEY, title TEXT NOT NULL, issuer TEXT, date TEXT, cred_id TEXT, link TEXT, image TEXT, order_num INTEGER DEFAULT 1, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS contacts (id TEXT PRIMARY KEY DEFAULT 'main', email TEXT, phone TEXT, location TEXT, sub TEXT, socials JSONB DEFAULT '[]'::jsonb, updated_at TIMESTAMPTZ DEFAULT NOW());
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE educations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles read" ON profiles FOR SELECT USING (true);
CREATE POLICY "Public profiles write" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public experiences read" ON experiences FOR SELECT USING (true);
CREATE POLICY "Public experiences write" ON experiences FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public educations read" ON educations FOR SELECT USING (true);
CREATE POLICY "Public educations write" ON educations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public projects read" ON projects FOR SELECT USING (true);
CREATE POLICY "Public projects write" ON projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public certificates read" ON certificates FOR SELECT USING (true);
CREATE POLICY "Public certificates write" ON certificates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public contacts read" ON contacts FOR SELECT USING (true);
CREATE POLICY "Public contacts write" ON contacts FOR ALL USING (true) WITH CHECK (true);`;
      await navigator.clipboard.writeText(schemaText);
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 2500);
      onToast('SQL schema copied to clipboard ✓');
    } catch {
      onToast('Could not copy automatically. Check schema.sql in workspace.');
    }
  };

  // Export JSON Backup
  const handleExportBackup = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup JSON downloaded ✓');
  };

  // Import JSON Backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.profile) {
          onDataChange(parsed);
          setProfileForm({ ...parsed.profile });
          setContactForm({
            email: parsed.contact.email,
            phone: parsed.contact.phone,
            location: parsed.contact.location,
            sub: parsed.contact.sub,
            socials: [...(parsed.contact.socials || [])]
          });
          onToast('Backup loaded locally. Save tabs to sync with Supabase.');
        } else {
          onToast('Invalid backup file structure.');
        }
      } catch {
        onToast('Failed to parse JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[#f5f4f1] text-[var(--ink)]">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-50 bg-[#1e1c19] text-white shadow-md">
        <div className="max-w-[1080px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl sm:text-2xl tracking-tight">
              <em className="italic text-[#fdba74]">M</em>oghith B K Admin
            </span>

            {/* Supabase status badge */}
            <span
              className={`font-mono text-[0.68rem] tracking-wider uppercase px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 ${
                isConnected
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-rose-950 text-rose-300 border border-rose-800'
              }`}
            >
              {isConnected ? (
                <>
                  <CheckCircle2 size={12} />
                  Supabase Connected
                </>
              ) : (
                <>
                  <AlertTriangle size={12} />
                  Supabase Disconnected
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-white/20 text-white hover:bg-white/10 transition-colors"
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">View Public Site</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-red-600/20 text-red-300 border border-red-500/30 hover:bg-red-600/30 transition-colors"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Admin Tab Navigation */}
      <nav className="sticky top-16 z-40 bg-white border-b border-[var(--border)] overflow-x-auto">
        <div className="max-w-[1080px] mx-auto px-6 flex items-center gap-1">
          {[
            { id: 'profile', label: 'Profile' },
            { id: 'sequence', label: 'Section Sequence' },
            { id: 'experience', label: 'Experience', count: data.experience.length },
            { id: 'education', label: 'Education', count: data.education.length },
            { id: 'projects', label: 'Projects', count: data.projects.length },
            { id: 'certificates', label: 'Certificates', count: data.certificates.length },
            { id: 'contact', label: 'Contact & Socials' },
            { id: 'supabase', label: 'Database & Backup' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-shrink-0 px-4 py-3.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--ink-dim)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="font-mono text-[0.68rem] px-2 py-0.5 rounded-full bg-[#edecE8] text-[var(--ink-dim)]">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Admin Content Area */}
      <main className="max-w-[980px] mx-auto px-6 py-10 pb-24">
        {/* ================= 1. PROFILE TAB ================= */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl text-[var(--ink)] mb-1">
                Profile & Bio Settings
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-dim)] mb-6">
                Update your personal info, role headline, skills, resume URL, and profile image.
              </p>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                      Role / Headline
                    </label>
                    <input
                      type="text"
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={profileForm.tagline}
                    onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Bio (supports multi-line paragraphs)
                  </label>
                  <textarea
                    rows={4}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                      Resume / CV Link (URL)
                    </label>
                    <input
                      type="url"
                      value={profileForm.resume}
                      onChange={(e) => setProfileForm({ ...profileForm, resume: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    value={
                      Array.isArray(profileForm.skills)
                        ? profileForm.skills.join(', ')
                        : (profileForm.skills || '')
                    }
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        skills: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                {/* Profile Photo Upload */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#edecE8]/60 border border-[var(--border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                      Profile Avatar Photo
                    </label>
                    {profileForm.photo && (
                      <button
                        type="button"
                        onClick={() => setProfileForm({ ...profileForm, photo: '' })}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    {profileForm.photo ? (
                      <img
                        src={profileForm.photo}
                        alt="Preview"
                        className="w-24 h-24 rounded-2xl object-cover border-2 border-white shadow-md flex-shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-2xl bg-neutral-200 border-2 border-dashed border-neutral-400 flex items-center justify-center text-xs text-neutral-500 flex-shrink-0">
                        No photo
                      </div>
                    )}

                    <div className="flex-1 w-full space-y-2">
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[var(--border)] text-[var(--ink)] hover:bg-neutral-50 cursor-pointer shadow-sm">
                          <Upload size={14} />
                          Upload Image File
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProfilePhotoUpload}
                            className="hidden"
                          />
                        </label>
                        <span className="text-xs text-[var(--ink-faint)]">
                          Auto-compressed for web speed
                        </span>
                      </div>

                      <input
                        type="text"
                        value={profileForm.photo}
                        onChange={(e) => setProfileForm({ ...profileForm, photo: e.target.value })}
                        placeholder="Or paste direct image URL (https://...)"
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border)] text-xs bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Index Page Showcase Sequence */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#edecE8]/60 border border-[var(--border)] space-y-3">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-wider font-semibold text-[var(--ink)]">
                      Index Page Section Showcase Sequence
                    </div>
                    <p className="text-xs text-[var(--ink-dim)] mt-0.5">
                      Customize the sequence in which sections showcase on the index page and navigation bar.
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    {(profileForm.section_order || profileForm.sectionOrder || ['about', 'projects', 'experience', 'certificates', 'contact']).map((key, idx, arr) => {
                      const meta = {
                        about: { label: 'About', desc: 'Narrative bio and core skills cloud' },
                        projects: { label: 'Projects', desc: 'Featured projects and selected works showcase' },
                        experience: { label: 'Experience & Education', desc: 'Work history timeline and academic degrees' },
                        certificates: { label: 'Certificates', desc: 'Credentials, honors, and proof links' },
                        contact: { label: 'Contact', desc: 'Communication channels and social link pills' }
                      }[key] || { label: key, desc: '' };

                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-3 p-3 bg-white border border-[var(--border)] rounded-xl shadow-xs"
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#edecE8] font-mono text-xs font-bold text-[var(--accent)] border border-black/10">
                              #{idx + 1}
                            </span>
                            <div>
                              <div className="font-bold text-sm text-[var(--ink)]">{meta.label}</div>
                              <div className="text-xs text-[var(--ink-faint)]">{meta.desc}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                const current = sanitizeSectionOrder(profileForm.section_order || profileForm.sectionOrder);
                                const order = [...current];
                                const temp = order[idx];
                                order[idx] = order[idx - 1];
                                order[idx - 1] = temp;
                                handleSaveSectionSequence(order);
                              }}
                              className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-[#faf9f7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move section up in showcase sequence"
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === arr.length - 1}
                              onClick={() => {
                                const current = sanitizeSectionOrder(profileForm.section_order || profileForm.sectionOrder);
                                const order = [...current];
                                const temp = order[idx];
                                order[idx] = order[idx + 1];
                                order[idx + 1] = temp;
                                handleSaveSectionSequence(order);
                              }}
                              className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-[#faf9f7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move section down in showcase sequence"
                            >
                              <ArrowDown size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Visual Effects Switches */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#edecE8]/60 border border-[var(--border)] space-y-2.5">
                  <div className="font-mono text-xs uppercase tracking-wider font-semibold text-[var(--ink)] flex items-center gap-1.5">
                    <Sparkles size={14} className="text-[var(--accent)]" />
                    Interactive Animation Toggles
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={profileForm.effects?.typewriter ?? true}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            effects: { ...profileForm.effects, typewriter: e.target.checked }
                          })
                        }
                        className="rounded text-[var(--accent)] focus:ring-0 w-4 h-4"
                      />
                      Typewriter role title
                    </label>

                    <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={profileForm.effects?.slides ?? true}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            effects: { ...profileForm.effects, slides: e.target.checked }
                          })
                        }
                        className="rounded text-[var(--accent)] focus:ring-0 w-4 h-4"
                      />
                      Entrance transitions
                    </label>

                    <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={profileForm.effects?.blink ?? true}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            effects: { ...profileForm.effects, blink: e.target.checked }
                          })
                        }
                        className="rounded text-[var(--accent)] focus:ring-0 w-4 h-4"
                      />
                      Blinking status dots
                    </label>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= 2. SECTION SHOWCASE SEQUENCE TAB ================= */}
        {activeTab === 'sequence' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="font-display text-2xl text-[var(--ink)]">
                  Index Page Section Showcase Sequence
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-dim)]">
                  Control the line-by-line sequence in which sections appear on your public index page and header navigation bar.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSectionSequence([
                      'about',
                      'projects',
                      'experience',
                      'certificates',
                      'contact'
                    ])
                  }
                  className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                >
                  Standard Preset
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSectionSequence([
                      'projects',
                      'about',
                      'experience',
                      'certificates',
                      'contact'
                    ])
                  }
                  className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                >
                  Projects First
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSectionSequence([
                      'experience',
                      'certificates',
                      'projects',
                      'about',
                      'contact'
                    ])
                  }
                  className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                >
                  Career & Certs First
                </button>
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold text-[var(--ink-dim)]">
                  Current Live Order (#1 to #5)
                </span>
                <span className="text-xs text-[var(--ink-faint)]">
                  Changes save and apply immediately to live page
                </span>
              </div>

              <div className="space-y-3">
                {(
                  profileForm.section_order ||
                  profileForm.sectionOrder || [
                    'about',
                    'projects',
                    'experience',
                    'certificates',
                    'contact'
                  ]
                ).map((key, idx, arr) => {
                  const meta =
                    {
                      about: {
                        label: 'About Me & Skills',
                        desc: 'Narrative biography and tech stack tags cloud'
                      },
                      projects: {
                        label: 'Featured Projects',
                        desc: 'Showcase grid of highlighted apps, descriptions, tech stacks, and repo/live links'
                      },
                      experience: {
                        label: 'Experience & Education',
                        desc: 'Career timeline, work history roles, and academic degrees'
                      },
                      certificates: {
                        label: 'Certificates & Honors',
                        desc: 'Credentials, licenses, verification links, and thumbnail credentials'
                      },
                      contact: {
                        label: 'Contact & Socials',
                        desc: 'Direct email, phone, location cards, and clickable social profiles'
                      }
                    }[key] || { label: key, desc: '' };

                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-4 p-4 bg-[#faf9f7] border border-[var(--border)] rounded-xl hover:border-[var(--accent)] hover:shadow-xs transition-all"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white font-mono text-sm font-bold text-[var(--accent)] border border-black/10 shadow-xs">
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-base text-[var(--ink)]">
                            {meta.label}
                          </div>
                          <div className="text-xs text-[var(--ink-dim)]">
                            {meta.desc}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const order = [
                              ...(profileForm.section_order ||
                                profileForm.sectionOrder || [
                                  'about',
                                  'projects',
                                  'experience',
                                  'certificates',
                                  'contact'
                                ])
                            ];
                            const temp = order[idx];
                            order[idx] = order[idx - 1];
                            order[idx - 1] = temp;
                            handleSaveSectionSequence(order);
                          }}
                          className="p-2 rounded-xl border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:text-[var(--ink)] hover:bg-neutral-100 disabled:opacity-25 disabled:cursor-not-allowed shadow-xs transition-all"
                          title="Move section higher in sequence"
                        >
                          <ArrowUp size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === arr.length - 1}
                          onClick={() => {
                            const order = [
                              ...(profileForm.section_order ||
                                profileForm.sectionOrder || [
                                  'about',
                                  'projects',
                                  'experience',
                                  'certificates',
                                  'contact'
                                ])
                            ];
                            const temp = order[idx];
                            order[idx] = order[idx + 1];
                            order[idx + 1] = temp;
                            handleSaveSectionSequence(order);
                          }}
                          className="p-2 rounded-xl border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:text-[var(--ink)] hover:bg-neutral-100 disabled:opacity-25 disabled:cursor-not-allowed shadow-xs transition-all"
                          title="Move section lower in sequence"
                        >
                          <ArrowDown size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Visual Sequence Chain Preview */}
              <div className="mt-6 pt-5 border-t border-black/5">
                <div className="font-mono text-[0.68rem] tracking-wider uppercase text-[var(--ink-faint)] font-semibold mb-2">
                  Preview Flow on Index Page:
                </div>
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="px-2.5 py-1 rounded-md bg-[#edecE8] text-[var(--ink-dim)] font-mono font-medium">
                    Hero Top
                  </span>
                  {(
                    profileForm.section_order ||
                    profileForm.sectionOrder || [
                      'about',
                      'projects',
                      'experience',
                      'certificates',
                      'contact'
                    ]
                  ).map((key) => {
                    const label =
                      {
                        about: 'About',
                        projects: 'Projects',
                        experience: 'Experience & Edu',
                        certificates: 'Certificates',
                        contact: 'Contact'
                      }[key] || key;
                    return (
                      <React.Fragment key={key}>
                        <span className="text-[var(--ink-faint)]">→</span>
                        <span className="px-2.5 py-1 rounded-md bg-white border border-[var(--border)] font-semibold text-[var(--accent)] shadow-xs">
                          {label}
                        </span>
                      </React.Fragment>
                    );
                  })}
                  <span className="text-[var(--ink-faint)]">→</span>
                  <span className="px-2.5 py-1 rounded-md bg-[#edecE8] text-[var(--ink-dim)] font-mono font-medium">
                    Footer
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. EXPERIENCE TAB ================= */}
        {activeTab === 'experience' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="font-display text-2xl text-[var(--ink)]">Experience Management</h2>
                <p className="text-xs sm:text-sm text-[var(--ink-dim)]">
                  Add, edit, or delete internships and professional work positions.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {data.experience.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNormalizeExperienceOrder}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                    title="Clean and assign sequential order numbers (1, 2, 3...) to all experience entries"
                  >
                    Auto-Number 1..{data.experience.length}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingExp(null);
                    setExpModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                >
                  <Plus size={15} />
                  Add Experience
                </button>
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
              {data.experience.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-faint)]">
                  No experience entries yet. Click "Add Experience" to add one.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#edecE8] border-b border-[var(--border)] text-[0.68rem] font-mono tracking-wider uppercase text-[var(--ink-faint)]">
                        <th className="px-4 py-3 w-28 text-center"># Order</th>
                        <th className="px-5 py-3">Role / Period</th>
                        <th className="px-5 py-3">Organisation & Type</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {sortByOrder(data.experience).map((exp, idx, arr) => (
                        <tr key={exp.id} className="hover:bg-[#faf9f7] transition-colors">
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <span
                                className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-lg bg-[#edecE8] font-mono text-xs font-bold text-[var(--accent)] border border-black/10"
                                title="Order sequence number (hidden on index page)"
                              >
                                #{exp.order_num ?? exp.orderNum ?? idx + 1}
                              </span>
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderExperience(idx, idx - 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line up"
                                >
                                  <ArrowUp size={11} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => handleReorderExperience(idx, idx + 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line down"
                                >
                                  <ArrowDown size={11} />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-[var(--ink)]">{exp.role}</div>
                            <div className="text-xs text-[var(--ink-faint)] font-mono">
                              {exp.period}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="text-[var(--ink-dim)] font-medium">{exp.org}</div>
                            {exp.type && (
                              <span className="font-mono text-[0.64rem] uppercase px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] font-semibold">
                                {exp.type}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExp(exp);
                                  setExpModalOpen(true);
                                }}
                                className="p-1.5 text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-100 rounded-full transition-colors"
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExperience(exp.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 3. EDUCATION TAB ================= */}
        {activeTab === 'education' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="font-display text-2xl text-[var(--ink)]">Education Management</h2>
                <p className="text-xs sm:text-sm text-[var(--ink-dim)]">
                  Add, edit, or delete degrees, colleges, and academic certifications.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {data.education.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNormalizeEducationOrder}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                    title="Clean and assign sequential order numbers (1, 2, 3...) to all education entries"
                  >
                    Auto-Number 1..{data.education.length}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingEdu(null);
                    setEduModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                >
                  <Plus size={15} />
                  Add Education
                </button>
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
              {data.education.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-faint)]">
                  No education entries yet. Click "Add Education" to add one.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#edecE8] border-b border-[var(--border)] text-[0.68rem] font-mono tracking-wider uppercase text-[var(--ink-faint)]">
                        <th className="px-4 py-3 w-28 text-center"># Order</th>
                        <th className="px-5 py-3">Degree / Period</th>
                        <th className="px-5 py-3">Institution & Grade</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {sortByOrder(data.education).map((edu, idx, arr) => (
                        <tr key={edu.id} className="hover:bg-[#faf9f7] transition-colors">
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <span
                                className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-lg bg-[#edecE8] font-mono text-xs font-bold text-[var(--accent)] border border-black/10"
                                title="Order sequence number (hidden on index page)"
                              >
                                #{edu.order_num ?? edu.orderNum ?? idx + 1}
                              </span>
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderEducation(idx, idx - 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line up"
                                >
                                  <ArrowUp size={11} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => handleReorderEducation(idx, idx + 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line down"
                                >
                                  <ArrowDown size={11} />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-[var(--ink)]">{edu.degree}</div>
                            <div className="text-xs text-[var(--ink-faint)] font-mono">
                              {edu.period}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="text-[var(--ink-dim)] font-medium">
                              {edu.institution}
                            </div>
                            {edu.grade && (
                              <span className="font-mono text-[0.64rem] uppercase px-2 py-0.5 rounded-full bg-[#e7e7e5] text-[#5c5954] font-semibold">
                                {edu.grade}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEdu(edu);
                                  setEduModalOpen(true);
                                }}
                                className="p-1.5 text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-100 rounded-full transition-colors"
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEducation(edu.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 4. PROJECTS TAB ================= */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="font-display text-2xl text-[var(--ink)]">Projects Management</h2>
                <p className="text-xs sm:text-sm text-[var(--ink-dim)]">
                  Add, edit, or delete showcased applications with thumbnails and repo links.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {data.projects.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNormalizeProjectsOrder}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                    title="Clean and assign sequential order numbers (1, 2, 3...) to all project entries"
                  >
                    Auto-Number 1..{data.projects.length}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingProj(null);
                    setProjModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                >
                  <Plus size={15} />
                  Add Project
                </button>
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
              {data.projects.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-faint)]">
                  No projects added yet. Click "Add Project" to add one.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#edecE8] border-b border-[var(--border)] text-[0.68rem] font-mono tracking-wider uppercase text-[var(--ink-faint)]">
                        <th className="px-4 py-3 w-28 text-center"># Order</th>
                        <th className="px-5 py-3">Project Title</th>
                        <th className="px-5 py-3">Technologies</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {sortByOrder(data.projects).map((proj, idx, arr) => (
                        <tr key={proj.id} className="hover:bg-[#faf9f7] transition-colors">
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <span
                                className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-lg bg-[#edecE8] font-mono text-xs font-bold text-[var(--accent)] border border-black/10"
                                title="Order sequence number (hidden on index page)"
                              >
                                #{proj.order_num ?? proj.orderNum ?? idx + 1}
                              </span>
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderProjects(idx, idx - 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line up"
                                >
                                  <ArrowUp size={11} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => handleReorderProjects(idx, idx + 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line down"
                                >
                                  <ArrowDown size={11} />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-[var(--ink)] flex items-center gap-2">
                              {proj.image && (
                                <img
                                  src={proj.image}
                                  alt=""
                                  className="w-7 h-7 rounded-md object-cover border border-black/10"
                                />
                              )}
                              <span>{proj.title}</span>
                            </div>
                            <div className="text-xs text-[var(--ink-dim)] line-clamp-1 max-w-sm mt-0.5">
                              {proj.description}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {(proj.tech || []).map((t, idx) => (
                                <span
                                  key={idx}
                                  className="font-mono text-[0.65rem] px-2 py-0.5 rounded bg-[#e7e7e5] text-[#5c5954]"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProj(proj);
                                  setProjModalOpen(true);
                                }}
                                className="p-1.5 text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-100 rounded-full transition-colors"
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 5. CERTIFICATES TAB ================= */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="font-display text-2xl text-[var(--ink)]">
                  Certificates Management
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-dim)]">
                  Add, edit, or delete credentials and licenses with verification links.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {data.certificates.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNormalizeCertificatesOrder}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] bg-white hover:bg-neutral-50 shadow-xs transition-colors"
                    title="Clean and assign sequential order numbers (1, 2, 3...) to all certificates line by line"
                  >
                    Auto-Number 1..{data.certificates.length}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingCert(null);
                    setCertModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                >
                  <Plus size={15} />
                  Add Certificate
                </button>
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
              {data.certificates.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-faint)]">
                  No certificates added yet. Click "Add Certificate" to add one.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#edecE8] border-b border-[var(--border)] text-[0.68rem] font-mono tracking-wider uppercase text-[var(--ink-faint)]">
                        <th className="px-4 py-3 w-28 text-center"># Order</th>
                        <th className="px-5 py-3">Certificate Title</th>
                        <th className="px-5 py-3">Issuer & Date</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {sortByOrder(data.certificates).map((cert, idx, arr) => (
                        <tr key={cert.id} className="hover:bg-[#faf9f7] transition-colors">
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <span
                                className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-lg bg-[#edecE8] font-mono text-xs font-bold text-[var(--accent)] border border-black/10"
                                title="Order sequence number (hidden on index page)"
                              >
                                #{cert.order_num ?? cert.orderNum ?? idx + 1}
                              </span>
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderCertificates(idx, idx - 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line up"
                                >
                                  <ArrowUp size={11} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => handleReorderCertificates(idx, idx + 1)}
                                  className="p-0.5 rounded text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-200 disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                                  title="Move line down"
                                >
                                  <ArrowDown size={11} />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-[var(--ink)] flex items-center gap-2">
                              {cert.image && (
                                <img
                                  src={cert.image}
                                  alt=""
                                  className="w-7 h-7 rounded-md object-cover border border-black/10"
                                />
                              )}
                              <span>{cert.title}</span>
                            </div>
                            {(cert.cred_id || cert.credId) && (
                              <div className="text-xs text-[var(--ink-faint)] font-mono">
                                ID: {cert.cred_id || cert.credId}
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="text-[var(--ink-dim)] font-medium">{cert.issuer}</div>
                            <div className="text-xs text-[var(--ink-faint)] font-mono">
                              {cert.date}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCert(cert);
                                  setCertModalOpen(true);
                                }}
                                className="p-1.5 text-[var(--ink-dim)] hover:text-[var(--ink)] hover:bg-neutral-100 rounded-full transition-colors"
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCertificate(cert.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 6. CONTACT & SOCIALS TAB ================= */}
        {activeTab === 'contact' && (
          <div className="space-y-6">
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl text-[var(--ink)] mb-1">
                Contact Details & Social Links
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-dim)] mb-6">
                Update how visitors can get in touch and configure social network URLs.
              </p>

              <form onSubmit={handleSaveContact} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Location Label
                  </label>
                  <input
                    type="text"
                    value={contactForm.location}
                    onChange={(e) => setContactForm({ ...contactForm, location: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Contact Section Subtitle / Note
                  </label>
                  <textarea
                    rows={3}
                    value={contactForm.sub}
                    onChange={(e) => setContactForm({ ...contactForm, sub: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none resize-y"
                  />
                </div>

                {/* Social Links List */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#edecE8]/60 border border-[var(--border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                      Social & Profile Links
                    </label>
                    <button
                      type="button"
                      onClick={handleAddSocial}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      <Plus size={13} />
                      Add Link
                    </button>
                  </div>

                  <div className="space-y-2">
                    {contactForm.socials.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={s.label}
                          onChange={(e) => handleUpdateSocial(idx, 'label', e.target.value)}
                          placeholder="Label (e.g. GitHub)"
                          className="w-36 px-3 py-2 rounded-lg border border-[var(--border)] text-xs bg-white focus:outline-none"
                        />
                        <input
                          type="url"
                          value={s.url}
                          onChange={(e) => handleUpdateSocial(idx, 'url', e.target.value)}
                          placeholder="https://..."
                          className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] text-xs bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSocial(idx)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 rounded-full hover:bg-white"
                          title="Remove Link"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                  >
                    Save Contact & Socials
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= 7. DATABASE & BACKUP TAB ================= */}
        {activeTab === 'supabase' && (
          <div className="space-y-6">
            {/* Supabase Config Card */}
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Database size={20} className="text-[var(--accent)]" />
                    <h2 className="font-display text-2xl text-[var(--ink)]">
                      Supabase Cloud Database & Storage
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink-dim)]">
                    Direct real-time connection to your Supabase PostgreSQL database for instant portfolio updates.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUseProductionDB}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors shadow-xs"
                    title="Switch to verified live production database"
                  >
                    <ShieldCheck size={14} className="text-emerald-600" />
                    Use Verified Live DB
                  </button>

                  <button
                    type="button"
                    onClick={handleRunDiagnostic}
                    disabled={isDiagnosing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#faf9f7] text-[var(--ink)] border border-[var(--border)] hover:bg-[#edebe6] transition-colors"
                  >
                    <RefreshCw size={13} className={isDiagnosing ? 'animate-spin' : ''} />
                    {isDiagnosing ? 'Testing...' : 'Test Latency'}
                  </button>

                  <button
                    type="button"
                    onClick={handleSyncAllToSupabase}
                    disabled={isSyncingAll}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#141210] text-white hover:bg-[#2e2a26] transition-colors shadow-xs"
                    title="Store all current local items to Supabase"
                  >
                    <Zap size={14} className="text-amber-400" />
                    {isSyncingAll ? 'Storing...' : 'Store All to DB'}
                  </button>
                </div>
              </div>

              {/* Real-time Diagnostics Banner */}
              {diagnostic && (
                <div className={`p-4 rounded-xl border text-xs ${
                  diagnostic.ok
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}>
                  <div className="flex items-center justify-between font-semibold mb-2">
                    <span className="flex items-center gap-1.5">
                      {diagnostic.ok ? (
                        <>
                          <CheckCircle2 size={15} className="text-emerald-600" />
                          All Database Tables Online & Ready
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={15} className="text-amber-600" />
                          Database Needs Attention
                        </>
                      )}
                    </span>
                    <span className="font-mono bg-white/80 px-2.5 py-0.5 rounded-full border border-black/10">
                      ⚡ Latency: {diagnostic.latencyMs}ms
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 mt-3 pt-2 border-t border-black/5 font-mono text-[0.72rem]">
                    {Object.entries(diagnostic.tables).map(([table, ok]) => (
                      <div
                        key={table}
                        className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between ${
                          ok
                            ? 'bg-white text-emerald-800 border-emerald-200'
                            : 'bg-white text-rose-800 border-rose-200'
                        }`}
                      >
                        <span className="truncate">{table}</span>
                        <span>{ok ? '✓' : '✗'}</span>
                      </div>
                    ))}
                  </div>

                  {diagnostic.error && (
                    <p className="mt-2 text-[0.72rem] text-rose-700 font-medium">
                      Note: {diagnostic.error}
                    </p>
                  )}
                </div>
              )}

              {/* Credentials Form */}
              <form onSubmit={handleSaveSupabaseConfig} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Supabase Project URL
                  </label>
                  <input
                    type="url"
                    value={supabaseForm.url}
                    onChange={(e) => setSupabaseForm({ ...supabaseForm, url: e.target.value })}
                    required
                    placeholder="https://xyzcompany.supabase.co"
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none font-mono text-xs bg-[#faf9f7]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
                    Supabase Anon / Public API Key
                  </label>
                  <input
                    type="text"
                    value={supabaseForm.key}
                    onChange={(e) => setSupabaseForm({ ...supabaseForm, key: e.target.value })}
                    required
                    placeholder="sb_publishable_..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none font-mono text-xs bg-[#faf9f7]"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleCopySchema}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] hover:bg-[#faf9f7] transition-colors"
                  >
                    {copiedSchema ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    {copiedSchema ? 'SQL Schema Copied!' : 'Copy SQL Schema for Supabase'}
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)] transition-colors shadow-sm"
                  >
                    Save & Test Connection
                  </button>
                </div>
              </form>
            </div>

            {/* Backup & Restore Card */}
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm">
              <h3 className="font-display text-xl text-[var(--ink)] mb-1">
                Portfolio Data Backup & Restore
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-dim)] mb-5">
                Download a JSON copy of all your portfolio items or restore from a previous backup.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#141210] text-white hover:bg-[#2b2925] transition-colors"
                >
                  <Download size={15} />
                  Export JSON Backup
                </button>

                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] bg-white hover:bg-neutral-50 cursor-pointer transition-colors">
                  <Upload size={15} />
                  Import JSON Backup
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================= MODALS ================= */}

      {/* Experience Modal */}
      <ExperienceModal
        isOpen={expModalOpen}
        onClose={() => {
          setExpModalOpen(false);
          setEditingExp(null);
        }}
        initialData={editingExp}
        defaultOrderNum={data.experience.length + 1}
        onSave={handleSaveExperience}
      />

      {/* Education Modal */}
      <EducationModal
        isOpen={eduModalOpen}
        onClose={() => {
          setEduModalOpen(false);
          setEditingEdu(null);
        }}
        initialData={editingEdu}
        defaultOrderNum={data.education.length + 1}
        onSave={handleSaveEducation}
      />

      {/* Project Modal */}
      <ProjectModal
        isOpen={projModalOpen}
        onClose={() => {
          setProjModalOpen(false);
          setEditingProj(null);
        }}
        initialData={editingProj}
        defaultOrderNum={data.projects.length + 1}
        onSave={handleSaveProject}
        onToast={onToast}
      />

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => {
          setCertModalOpen(false);
          setEditingCert(null);
        }}
        initialData={editingCert}
        defaultOrderNum={data.certificates.length + 1}
        onSave={handleSaveCertificate}
        onToast={onToast}
      />
    </div>
  );
};

/* --- Form Modals --- */

function ExperienceModal({
  isOpen,
  onClose,
  initialData,
  defaultOrderNum = 1,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  initialData: Experience | null;
  defaultOrderNum?: number;
  onSave: (exp: Experience) => void;
}) {
  const [role, setRole] = useState(initialData?.role || '');
  const [org, setOrg] = useState(initialData?.org || '');
  const [type, setType] = useState(initialData?.type || 'Full-time');
  const [orderNum, setOrderNum] = useState<string>(
    initialData?.order_num !== undefined
      ? String(initialData.order_num)
      : initialData?.orderNum !== undefined
      ? String(initialData.orderNum)
      : String(defaultOrderNum)
  );
  const [period, setPeriod] = useState(initialData?.period || '');
  const [location, setLocation] = useState(initialData?.location || '');
  const [description, setDescription] = useState(initialData?.description || initialData?.desc || '');

  React.useEffect(() => {
    setRole(initialData?.role || '');
    setOrg(initialData?.org || '');
    setType(initialData?.type || 'Full-time');
    setOrderNum(
      initialData?.order_num !== undefined
        ? String(initialData.order_num)
        : initialData?.orderNum !== undefined
        ? String(initialData.orderNum)
        : String(defaultOrderNum)
    );
    setPeriod(initialData?.period || '');
    setLocation(initialData?.location || '');
    setDescription(initialData?.description || initialData?.desc || '');
  }, [initialData, defaultOrderNum]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialData?.id || generateId(),
      role: role.trim(),
      org: org.trim(),
      type,
      period: period.trim(),
      location: location.trim(),
      description: description.trim(),
      order_num: sanitizeOrderNum(orderNum, defaultOrderNum),
      orderNum: sanitizeOrderNum(orderNum, defaultOrderNum)
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Experience' : 'Add Experience'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Role / Position
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              placeholder="e.g. Frontend Engineer"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Organisation
            </label>
            <input
              type="text"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="e.g. Acme Corp"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Order Number (#)
            </label>
            <input
              type="number"
              min="1"
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              placeholder={`e.g. ${defaultOrderNum}`}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
            <p className="text-[0.65rem] text-[var(--ink-faint)] mt-1">
              Line-by-line order (1 = first). Hidden on index.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)] bg-white"
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Freelance</option>
              <option>Contract</option>
              <option>Volunteer</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Period
            </label>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g. Jun 2024 — Present"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Remote / Chennai"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)] resize-y"
          />
        </div>

        <div className="pt-3 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)]"
          >
            Save Experience
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EducationModal({
  isOpen,
  onClose,
  initialData,
  defaultOrderNum = 1,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  initialData: Education | null;
  defaultOrderNum?: number;
  onSave: (edu: Education) => void;
}) {
  const [degree, setDegree] = useState(initialData?.degree || '');
  const [institution, setInstitution] = useState(initialData?.institution || '');
  const [orderNum, setOrderNum] = useState<string>(
    initialData?.order_num !== undefined
      ? String(initialData.order_num)
      : initialData?.orderNum !== undefined
      ? String(initialData.orderNum)
      : String(defaultOrderNum)
  );
  const [period, setPeriod] = useState(initialData?.period || '');
  const [grade, setGrade] = useState(initialData?.grade || '');
  const [description, setDescription] = useState(initialData?.description || initialData?.desc || '');

  React.useEffect(() => {
    setDegree(initialData?.degree || '');
    setInstitution(initialData?.institution || '');
    setOrderNum(
      initialData?.order_num !== undefined
        ? String(initialData.order_num)
        : initialData?.orderNum !== undefined
        ? String(initialData.orderNum)
        : String(defaultOrderNum)
    );
    setPeriod(initialData?.period || '');
    setGrade(initialData?.grade || '');
    setDescription(initialData?.description || initialData?.desc || '');
  }, [initialData, defaultOrderNum]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialData?.id || generateId(),
      degree: degree.trim(),
      institution: institution.trim(),
      period: period.trim(),
      grade: grade.trim(),
      description: description.trim(),
      order_num: sanitizeOrderNum(orderNum, defaultOrderNum),
      orderNum: sanitizeOrderNum(orderNum, defaultOrderNum)
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Education' : 'Add Education'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Degree / Course
          </label>
          <input
            type="text"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            required
            placeholder="e.g. B.Tech in Computer Science"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Institution
          </label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g. College of Engineering"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Order Number (#)
            </label>
            <input
              type="number"
              min="1"
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              placeholder={`e.g. ${defaultOrderNum}`}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
            <p className="text-[0.65rem] text-[var(--ink-faint)] mt-1">
              Line-by-line order (1 = first). Hidden on index.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Period
            </label>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g. 2022 — 2026"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Grade / CGPA
            </label>
            <input
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="e.g. CGPA 8.5"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Highlights & Courses
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)] resize-y"
          />
        </div>

        <div className="pt-3 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)]"
          >
            Save Education
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ProjectModal({
  isOpen,
  onClose,
  initialData,
  defaultOrderNum = 1,
  onSave,
  onToast
}: {
  isOpen: boolean;
  onClose: () => void;
  initialData: Project | null;
  defaultOrderNum?: number;
  onSave: (proj: Project) => void;
  onToast: (msg: string) => void;
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [orderNum, setOrderNum] = useState<string>(
    initialData?.order_num !== undefined
      ? String(initialData.order_num)
      : initialData?.orderNum !== undefined
      ? String(initialData.orderNum)
      : String(defaultOrderNum)
  );
  const [description, setDescription] = useState(initialData?.description || initialData?.desc || '');
  const [tech, setTech] = useState(initialData?.tech?.join(', ') || '');
  const [link, setLink] = useState(initialData?.link || '');
  const [repo, setRepo] = useState(initialData?.repo || '');
  const [image, setImage] = useState(initialData?.image || '');

  React.useEffect(() => {
    setTitle(initialData?.title || '');
    setOrderNum(
      initialData?.order_num !== undefined
        ? String(initialData.order_num)
        : initialData?.orderNum !== undefined
        ? String(initialData.orderNum)
        : String(defaultOrderNum)
    );
    setDescription(initialData?.description || initialData?.desc || '');
    setTech(initialData?.tech?.join(', ') || '');
    setLink(initialData?.link || '');
    setRepo(initialData?.repo || '');
    setImage(initialData?.image || '');
  }, [initialData, defaultOrderNum]);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onToast('Processing project image...');
    processImageFile(file, (dataUrl) => {
      setImage(dataUrl);
      onToast('Image processed ✓');
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialData?.id || generateId(),
      title: title.trim(),
      description: description.trim(),
      tech: tech
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      link: link.trim(),
      repo: repo.trim(),
      image: image.trim(),
      order_num: sanitizeOrderNum(orderNum, defaultOrderNum),
      orderNum: sanitizeOrderNum(orderNum, defaultOrderNum)
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Project' : 'Add Project'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Project Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Portfolio & Admin Platform"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Order Number (#)
            </label>
            <input
              type="number"
              min="1"
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              placeholder={`e.g. ${defaultOrderNum}`}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
            <p className="text-[0.65rem] text-[var(--ink-faint)] mt-1">
              Line-by-line order (1 = first). Hidden on index.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)] resize-y"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Technologies (comma separated)
          </label>
          <input
            type="text"
            value={tech}
            onChange={(e) => setTech(e.target.value)}
            placeholder="React, TypeScript, Tailwind"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Live Demo URL
            </label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Source Code Repo URL
            </label>
            <input
              type="url"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Thumbnail upload or url */}
        <div className="p-4 rounded-xl bg-[#edecE8]/60 border border-[var(--border)] space-y-2">
          <label className="block text-xs font-bold uppercase text-[var(--ink)]">
            Project Screenshot / Thumbnail
          </label>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[var(--border)] hover:bg-neutral-50 cursor-pointer shadow-sm">
              <Upload size={13} />
              Upload Image
              <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
            </label>
            <span className="text-xs text-[var(--ink-faint)]">or paste image URL below</span>
          </div>

          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://... or uploaded image data"
            className="w-full px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs bg-white focus:outline-none"
          />

          {image && (
            <div className="mt-2 text-center p-2 bg-white rounded-lg border border-black/5">
              <img src={image} alt="Preview" className="max-h-32 mx-auto rounded object-cover" />
            </div>
          )}
        </div>

        <div className="pt-3 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)]"
          >
            Save Project
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CertificateModal({
  isOpen,
  onClose,
  initialData,
  defaultOrderNum = 1,
  onSave,
  onToast
}: {
  isOpen: boolean;
  onClose: () => void;
  initialData: Certificate | null;
  defaultOrderNum?: number;
  onSave: (cert: Certificate) => void;
  onToast: (msg: string) => void;
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [issuer, setIssuer] = useState(initialData?.issuer || '');
  const [orderNum, setOrderNum] = useState<string>(
    initialData?.order_num !== undefined
      ? String(initialData.order_num)
      : initialData?.orderNum !== undefined
      ? String(initialData.orderNum)
      : String(defaultOrderNum)
  );
  const [date, setDate] = useState(initialData?.date || '');
  const [credId, setCredId] = useState(initialData?.cred_id || initialData?.credId || '');
  const [link, setLink] = useState(initialData?.link || '');
  const [image, setImage] = useState(initialData?.image || '');

  React.useEffect(() => {
    setTitle(initialData?.title || '');
    setIssuer(initialData?.issuer || '');
    setOrderNum(
      initialData?.order_num !== undefined
        ? String(initialData.order_num)
        : initialData?.orderNum !== undefined
        ? String(initialData.orderNum)
        : String(defaultOrderNum)
    );
    setDate(initialData?.date || '');
    setCredId(initialData?.cred_id || initialData?.credId || '');
    setLink(initialData?.link || '');
    setImage(initialData?.image || '');
  }, [initialData, defaultOrderNum]);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onToast('Processing certificate image...');
    processImageFile(file, (dataUrl) => {
      setImage(dataUrl);
      onToast('Image processed ✓');
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialData?.id || generateId(),
      title: title.trim(),
      issuer: issuer.trim(),
      date: date.trim(),
      cred_id: credId.trim(),
      link: link.trim(),
      image: image.trim(),
      order_num: sanitizeOrderNum(orderNum, defaultOrderNum),
      orderNum: sanitizeOrderNum(orderNum, defaultOrderNum)
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Certificate' : 'Add Certificate'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Certificate Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Full-Stack Web Development"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Issuer / Organisation
          </label>
          <input
            type="text"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="e.g. Coursera / Google"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Order Number (#)
            </label>
            <input
              type="number"
              min="1"
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              placeholder={`e.g. ${defaultOrderNum}`}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
            <p className="text-[0.65rem] text-[var(--ink-faint)] mt-1">
              Line-by-line order (1 = first). Hidden on index.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Issue Date
            </label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="e.g. May 2024"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
              Credential ID
            </label>
            <input
              type="text"
              value={credId}
              onChange={(e) => setCredId(e.target.value)}
              placeholder="e.g. ABC-12345"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[var(--ink)] mb-1">
            Verification / Full Certificate URL
          </label>
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://coursera.org/verify/... or Google Drive share link"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        {/* Thumbnail upload or url */}
        <div className="p-4 rounded-xl bg-[#edecE8]/60 border border-[var(--border)] space-y-2">
          <label className="block text-xs font-bold uppercase text-[var(--ink)]">
            Certificate Thumbnail Image
          </label>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[var(--border)] hover:bg-neutral-50 cursor-pointer shadow-sm">
              <Upload size={13} />
              Upload Image
              <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
            </label>
            <span className="text-xs text-[var(--ink-faint)]">or paste image URL</span>
          </div>

          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://... or uploaded image data"
            className="w-full px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs bg-white focus:outline-none"
          />

          {image && (
            <div className="mt-2 text-center p-2 bg-white rounded-lg border border-black/5">
              <img src={image} alt="Preview" className="max-h-32 mx-auto rounded object-cover" />
            </div>
          )}
        </div>

        <div className="pt-3 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--ink-dim)] hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-deep)]"
          >
            Save Certificate
          </button>
        </div>
      </form>
    </Modal>
  );
}
