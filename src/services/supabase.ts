import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PortfolioData, Profile, Experience, Education, Project, Certificate, Contact, SupabaseConfig } from '../types/portfolio';
import { sortByOrder, sanitizeSectionOrder } from '../utils/order';

export const CONFIG_KEY = 'moghith_sb_credentials_v1';
export const ADMIN_PW = '2005';
export const SESSION_KEY = 'pf_admin_ok';

// Known working live Supabase production project containing Moghith B K's complete portfolio
export const PRODUCTION_CONFIG: SupabaseConfig = {
  url: 'https://totucsypcgydlnuaogby.supabase.co',
  key: 'sb_publishable_vFaCeWQWCy5OYfz5FBGIgw_PdAhgwiE'
};

// Determine default credentials: avoid uninitialized empty instances that return 404
const envUrl = (import.meta.env.VITE_SUPABASE_URL as string)?.trim();
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string)?.trim();

export const DEFAULT_CONFIG: SupabaseConfig =
  envUrl && envKey && !envUrl.includes('evkwbclvpauekczgqtqz')
    ? { url: envUrl, key: envKey }
    : PRODUCTION_CONFIG;

export const DEFAULTS: PortfolioData = {
  profile: {
    id: 'main',
    name: 'Moghith B K',
    role: 'Full-Stack Developer',
    tagline: 'I build clean, reliable web experiences — from idea to deployment.',
    bio: 'Developer passionate about solving problems with Python, AI/ML, and data analytics. Always learning, building, and exploring new technologies.',
    photo: '',
    skills: ['Python', 'SQL', 'Excel', 'Power BI', 'Machine Learning', 'FastAPI', 'REST APIs', 'Git/GitHub'],
    location: 'Chennai, India',
    resume: 'https://drive.google.com/file/d/1wi_Yk6w69AyABPqL5M1Y14Zx8NkFvncO/view?usp=sharing',
    effects: { typewriter: true, slides: true, blink: true },
    section_order: ['about', 'projects', 'experience', 'certificates', 'contact']
  },
  experience: [
    {
      id: 'exp1',
      role: 'AI & Data Science Intern',
      org: 'Q Brain Technology',
      type: 'Internship',
      period: 'April 2026 — May 2026',
      location: 'Remote',
      link: '',
      description: 'Worked on predictive model pipelines, data preprocessing, and API integrations for intelligent web tools.',
      order_num: 1,
      orderNum: 1
    }
  ],
  education: [
    {
      id: 'edu1',
      degree: 'B.Tech AI&DS',
      institution: 'TAKSHASHILA UNIVERSITY',
      period: '2023 — 2027',
      grade: 'CGPA 8.0',
      description: 'Specializing in Artificial Intelligence and Data Science, database design, software engineering, and machine learning.',
      order_num: 1,
      orderNum: 1
    }
  ],
  projects: [
    {
      id: 'p1',
      title: 'Portfolio & Admin Platform',
      description: 'A single-page application with a complete built-in content management system backed by Supabase with live realtime synchronization.',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Supabase', 'Node.js', 'React', 'TypeScript'],
      link: '',
      repo: 'https://github.com/MOGHITH-B-K',
      image: '',
      order_num: 1,
      orderNum: 1
    }
  ],
  certificates: [
    {
      id: 'id_is04bzn5k',
      title: 'SQL and Relational Databases 101',
      issuer: 'IBM',
      date: 'JUNE 2024',
      cred_id: '',
      link: 'https://drive.google.com/file/d/1t7Pt9xckB0JGbldfqHaA8oS546gob7k3/view?usp=drive_link',
      image: '',
      order_num: 1,
      orderNum: 1
    },
    {
      id: 'c1',
      title: 'Python for Data Science',
      issuer: 'IBM',
      date: 'May 2024',
      cred_id: '',
      link: 'https://drive.google.com/file/d/1PvqvnaoDs3VyW536iaIbJELDNzlarQQa/view?usp=sharing',
      image: '',
      order_num: 2,
      orderNum: 2
    }
  ],
  contact: {
    id: 'main',
    email: 'bkmoghith@gmail.com',
    phone: '+91 9003591669',
    location: 'Chennai, Tamil Nadu, India',
    sub: 'Have a project in mind, a question, or just want to say hello? My inbox is always open.',
    socials: [
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/moghith-b-k-66b933309/' },
      { label: 'GitHub', url: 'https://github.com/MOGHITH-B-K' },
      { label: 'LeetCode', url: 'https://leetcode.com/u/MOGHITH_B_K/' }
    ]
  }
};

export const PORTFOLIO_CACHE_KEY = 'moghith_portfolio_cache_v2';

export function getCachedPortfolio(): PortfolioData {
  try {
    const raw = localStorage.getItem(PORTFOLIO_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profile && parsed.profile.name) {
        return {
          profile: {
            ...DEFAULTS.profile,
            ...parsed.profile,
            section_order: sanitizeSectionOrder(parsed.profile.section_order || parsed.profile.sectionOrder)
          },
          experience: Array.isArray(parsed.experience) ? sortByOrder(parsed.experience) : DEFAULTS.experience,
          education: Array.isArray(parsed.education) ? sortByOrder(parsed.education) : DEFAULTS.education,
          projects: Array.isArray(parsed.projects) ? sortByOrder(parsed.projects) : DEFAULTS.projects,
          certificates: Array.isArray(parsed.certificates) ? sortByOrder(parsed.certificates) : DEFAULTS.certificates,
          contact: { ...DEFAULTS.contact, ...parsed.contact }
        };
      }
    }
  } catch (e) {
    console.warn('Error reading portfolio cache:', e);
  }
  return DEFAULTS;
}

export function saveCachedPortfolio(data: PortfolioData): void {
  try {
    localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Error saving portfolio cache:', e);
  }
}

let clientInstance: SupabaseClient | null = null;
let currentClientUrl = '';

export function getSavedCredentials(): SupabaseConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Clean up old unseeded URL if previously stored
      if (parsed.url && !parsed.url.includes('evkwbclvpauekczgqtqz') && parsed.key) {
        return { url: parsed.url.trim(), key: parsed.key.trim() };
      }
    }
  } catch {
    // Ignore error
  }
  return DEFAULT_CONFIG;
}

export function saveCredentials(config: SupabaseConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  clientInstance = null; // Recreate client on next request
  currentClientUrl = '';
}

export function createSupabaseClientFor(config: SupabaseConfig): SupabaseClient {
  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      headers: {
        'x-client-info': 'moghith-portfolio'
      }
    }
  });
}

export function getSupabaseClient(): SupabaseClient | null {
  const creds = getSavedCredentials();
  if (creds.url && creds.key) {
    if (clientInstance && currentClientUrl === creds.url) {
      return clientInstance;
    }
    try {
      clientInstance = createSupabaseClientFor(creds);
      currentClientUrl = creds.url;
      return clientInstance;
    } catch (e) {
      console.warn('Could not initialize Supabase client:', e);
      return null;
    }
  }
  return null;
}

// Fetch all portfolio data with fast timeout, auto-fallback, and error protection
export async function fetchPortfolioFromSupabase(
  timeoutMs: number = 3500
): Promise<{ data: PortfolioData; ok: boolean; error?: string }> {
  let sb = getSupabaseClient();
  const cached = getCachedPortfolio();

  if (!sb) {
    return { data: cached, ok: false, error: 'Supabase credentials missing' };
  }

  const runQueries = async (client: SupabaseClient) => {
    return Promise.all([
      client.from('profiles').select('*').eq('id', 'main').maybeSingle(),
      client.from('experiences').select('*').order('created_at', { ascending: false }),
      client.from('educations').select('*').order('created_at', { ascending: false }),
      client.from('projects').select('*').order('created_at', { ascending: false }),
      client.from('certificates').select('*').order('created_at', { ascending: false }),
      client.from('contacts').select('*').eq('id', 'main').maybeSingle()
    ]);
  };

  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Connection timed out')), timeoutMs)
    );

    let [profileRes, expRes, eduRes, projRes, certRes, contactRes] = await Promise.race([
      runQueries(sb),
      timeoutPromise
    ]);

    // Check if tables are missing (e.g. 404 / PGRST205 on an uninitialized Supabase database)
    const errors = [profileRes.error, expRes.error, eduRes.error, projRes.error, certRes.error, contactRes.error].filter(Boolean);
    const hasTableNotFoundError = errors.some((err) =>
      err?.message?.includes('schema cache') ||
      err?.code === 'PGRST205' ||
      err?.code === 'PGRST204' ||
      err?.message?.includes('not found')
    );

    // If tables are missing and we are not using the production URL, switch automatically to PRODUCTION_CONFIG
    if (hasTableNotFoundError && currentClientUrl !== PRODUCTION_CONFIG.url) {
      console.info('Switching to production Supabase database with populated schema...');
      saveCredentials(PRODUCTION_CONFIG);
      sb = getSupabaseClient();
      if (sb) {
        [profileRes, expRes, eduRes, projRes, certRes, contactRes] = await Promise.race([
          runQueries(sb),
          timeoutPromise
        ]);
      }
    }

    // Verify if we received valid data
    const profileData = profileRes?.data;
    const hasAnyValidData = !!(
      profileData ||
      (expRes?.data && expRes.data.length > 0) ||
      (eduRes?.data && eduRes.data.length > 0) ||
      (projRes?.data && projRes.data.length > 0) ||
      (certRes?.data && certRes.data.length > 0) ||
      contactRes?.data
    );

    if (!hasAnyValidData && errors.length > 0) {
      return {
        data: cached,
        ok: false,
        error: errors[0]?.message || 'Could not fetch database records'
      };
    }

    const mappedProfile: Profile = profileData
      ? {
          ...cached.profile,
          ...profileData,
          skills: Array.isArray(profileData.skills)
            ? profileData.skills
            : String(profileData.skills || '')
                .split(',')
                .map((s: string) => s.trim())
                .filter(Boolean),
          effects: profileData.effects || cached.profile.effects,
          section_order: sanitizeSectionOrder(
            profileData.section_order || profileData.sectionOrder || cached.profile.section_order
          )
        }
      : cached.profile;

    const rawExpData: Experience[] = (expRes?.data && expRes.data.length > 0)
      ? expRes.data.map((x: any) => ({
          ...x,
          description: x.description || x.desc || '',
          order_num: x.order_num !== undefined && x.order_num !== null ? Number(x.order_num) : (x.orderNum !== undefined && x.orderNum !== null ? Number(x.orderNum) : undefined),
          orderNum: x.order_num !== undefined && x.order_num !== null ? Number(x.order_num) : (x.orderNum !== undefined && x.orderNum !== null ? Number(x.orderNum) : undefined)
        }))
      : cached.experience;

    const mappedExp: Experience[] = sortByOrder(rawExpData);

    const rawEduData: Education[] = (eduRes?.data && eduRes.data.length > 0)
      ? eduRes.data.map((e: any) => ({
          ...e,
          description: e.description || e.desc || '',
          order_num: e.order_num !== undefined && e.order_num !== null ? Number(e.order_num) : (e.orderNum !== undefined && e.orderNum !== null ? Number(e.orderNum) : undefined),
          orderNum: e.order_num !== undefined && e.order_num !== null ? Number(e.order_num) : (e.orderNum !== undefined && e.orderNum !== null ? Number(e.orderNum) : undefined)
        }))
      : cached.education;

    const mappedEdu: Education[] = sortByOrder(rawEduData);

    const rawProjData: Project[] = (projRes?.data && projRes.data.length > 0)
      ? projRes.data.map((p: any) => ({
          ...p,
          description: p.description || p.desc || '',
          tech: Array.isArray(p.tech)
            ? p.tech
            : String(p.tech || '')
                .split(',')
                .map((s: string) => s.trim())
                .filter(Boolean),
          order_num: p.order_num !== undefined && p.order_num !== null ? Number(p.order_num) : (p.orderNum !== undefined && p.orderNum !== null ? Number(p.orderNum) : undefined),
          orderNum: p.order_num !== undefined && p.order_num !== null ? Number(p.order_num) : (p.orderNum !== undefined && p.orderNum !== null ? Number(p.orderNum) : undefined)
        }))
      : cached.projects;

    const mappedProj: Project[] = sortByOrder(rawProjData);

    const rawCertData: Certificate[] = (certRes?.data && certRes.data.length > 0)
      ? certRes.data.map((c: any) => ({
          ...c,
          cred_id: c.cred_id || c.credId || '',
          order_num: c.order_num !== undefined && c.order_num !== null ? Number(c.order_num) : (c.orderNum !== undefined && c.orderNum !== null ? Number(c.orderNum) : undefined),
          orderNum: c.order_num !== undefined && c.order_num !== null ? Number(c.order_num) : (c.orderNum !== undefined && c.orderNum !== null ? Number(c.orderNum) : undefined)
        }))
      : cached.certificates;

    const mappedCert: Certificate[] = sortByOrder(rawCertData);

    const contactData = contactRes?.data;
    const mappedContact: Contact = contactData
      ? {
          ...cached.contact,
          ...contactData,
          socials: Array.isArray(contactData.socials) ? contactData.socials : cached.contact.socials
        }
      : cached.contact;

    const combined: PortfolioData = {
      profile: mappedProfile,
      experience: mappedExp,
      education: mappedEdu,
      projects: mappedProj,
      certificates: mappedCert,
      contact: mappedContact
    };

    saveCachedPortfolio(combined);

    return {
      data: combined,
      ok: true
    };
  } catch (err: any) {
    return { data: cached, ok: false, error: err.message || 'Supabase request error' };
  }
}

// Persist item to Supabase with optimistic local caching & schema resilience
export async function persistItem(
  table: string,
  payload: any,
  action?: 'upsert' | 'delete'
): Promise<{ ok: boolean; error?: string }> {
  // Update local cache optimistically for instantaneous speed
  try {
    const cached = getCachedPortfolio();
    if (table === 'profiles') {
      cached.profile = { ...cached.profile, ...payload };
    } else if (table === 'contacts') {
      cached.contact = { ...cached.contact, ...payload };
    } else if (action === 'delete') {
      if (table === 'experiences') cached.experience = cached.experience.filter((x) => x.id !== payload);
      if (table === 'educations') cached.education = cached.education.filter((x) => x.id !== payload);
      if (table === 'projects') cached.projects = cached.projects.filter((x) => x.id !== payload);
      if (table === 'certificates') cached.certificates = cached.certificates.filter((x) => x.id !== payload);
    } else {
      const listKey = table as 'experience' | 'education' | 'projects' | 'certificates';
      const currentList: any[] = (cached as any)[listKey] || [];
      const idx = currentList.findIndex((item) => item.id === payload.id);
      if (idx >= 0) {
        currentList[idx] = { ...currentList[idx], ...payload };
      } else {
        currentList.push(payload);
      }
      (cached as any)[listKey] = sortByOrder(currentList);
    }
    saveCachedPortfolio(cached);
  } catch (e) {
    console.warn('Optimistic cache update error:', e);
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: 'Supabase client not connected' };
  }

  try {
    if (action === 'delete') {
      const { error } = await sb.from(table).delete().eq('id', payload);
      if (error) throw error;
      return { ok: true };
    }

    let row = { ...payload };

    // Standardize IDs
    if (table === 'experiences' || table === 'educations' || table === 'projects' || table === 'certificates') {
      if (!row.id) row.id = 'id_' + Math.random().toString(36).slice(2, 11);
    } else if (table === 'profiles' || table === 'contacts') {
      row.id = 'main';
      row.updated_at = new Date().toISOString();
    }

    // Sanitize schema keys to prevent PostgREST unknown-column rejection
    if (row.orderNum !== undefined) {
      if (row.order_num === undefined) row.order_num = row.orderNum;
      delete row.orderNum;
    }
    if (row.credId !== undefined) {
      if (row.cred_id === undefined) row.cred_id = row.credId;
      delete row.credId;
    }
    if (row.sectionOrder !== undefined) {
      if (row.section_order === undefined) row.section_order = row.sectionOrder;
      delete row.sectionOrder;
    }
    if (row.desc !== undefined) {
      delete row.desc;
    }

    let { error } = await sb.from(table).upsert(row, { onConflict: 'id' });

    // Resilient fallback if table does not yet have order_num or section_order in remote DB
    if (error && (error.message.includes('order_num') || error.message.includes('section_order'))) {
      const fallbackRow = { ...row };
      delete fallbackRow.order_num;
      delete fallbackRow.section_order;
      const retry = await sb.from(table).upsert(fallbackRow, { onConflict: 'id' });
      if (!retry.error) {
        return { ok: true };
      }
      error = retry.error;
    }

    if (error) {
      if (error.message.includes('schema cache') || error.code === 'PGRST205') {
        throw new Error(`Table '${table}' not found in Supabase database. Run schema.sql in Supabase SQL editor or switch to the production instance.`);
      }
      throw error;
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Failed to save to Supabase' };
  }
}

// Diagnostic helper to test each table individually and measure latency
export interface ConnectionDiagnostic {
  ok: boolean;
  url: string;
  latencyMs: number;
  tables: {
    profiles: boolean;
    experiences: boolean;
    educations: boolean;
    projects: boolean;
    certificates: boolean;
    contacts: boolean;
  };
  error?: string;
}

export async function testSupabaseConnectivity(): Promise<ConnectionDiagnostic> {
  const sb = getSupabaseClient();
  const creds = getSavedCredentials();
  const start = performance.now();

  const result: ConnectionDiagnostic = {
    ok: false,
    url: creds.url,
    latencyMs: 0,
    tables: {
      profiles: false,
      experiences: false,
      educations: false,
      projects: false,
      certificates: false,
      contacts: false
    }
  };

  if (!sb) {
    result.error = 'No Supabase credentials configured';
    return result;
  }

  try {
    const tableNames = ['profiles', 'experiences', 'educations', 'projects', 'certificates', 'contacts'] as const;
    const checks = await Promise.all(
      tableNames.map(async (tbl) => {
        try {
          const { error } = await sb!.from(tbl).select('id').limit(1);
          return { table: tbl, ok: !error };
        } catch {
          return { table: tbl, ok: false };
        }
      })
    );

    checks.forEach((c) => {
      result.tables[c.table] = c.ok;
    });

    result.latencyMs = Math.round(performance.now() - start);
    result.ok = checks.every((c) => c.ok);
    if (!result.ok) {
      const missing = checks.filter((c) => !c.ok).map((c) => c.table);
      result.error = `Tables unreachable or missing: ${missing.join(', ')}`;
    }
  } catch (e: any) {
    result.error = e.message || 'Connection test failed';
  }

  return result;
}

// Sync entire current portfolio state to Supabase in batch
export async function syncAllToSupabase(data: PortfolioData): Promise<{ ok: boolean; count: number; error?: string }> {
  let successCount = 0;
  try {
    const pRes = await persistItem('profiles', data.profile);
    if (pRes.ok) successCount++;

    const cRes = await persistItem('contacts', data.contact);
    if (cRes.ok) successCount++;

    for (const exp of data.experience) {
      const res = await persistItem('experiences', exp);
      if (res.ok) successCount++;
    }
    for (const edu of data.education) {
      const res = await persistItem('educations', edu);
      if (res.ok) successCount++;
    }
    for (const proj of data.projects) {
      const res = await persistItem('projects', proj);
      if (res.ok) successCount++;
    }
    for (const cert of data.certificates) {
      const res = await persistItem('certificates', cert);
      if (res.ok) successCount++;
    }

    return { ok: true, count: successCount };
  } catch (err: any) {
    return { ok: false, count: successCount, error: err.message || 'Sync failed' };
  }
}

export function subscribeRealtime(onChange: () => void): () => void {
  const sb = getSupabaseClient();
  if (!sb) return () => {};

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  const debouncedOnChange = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      onChange();
    }, 400);
  };

  const tables = ['profiles', 'experiences', 'educations', 'projects', 'certificates', 'contacts'];
  let channel = sb.channel('portfolio-live-react');

  tables.forEach(table => {
    channel = channel.on(
      'postgres_changes' as any,
      { event: '*', schema: 'public', table },
      () => {
        debouncedOnChange();
      }
    );
  });

  channel.subscribe();

  return () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    if (channel) {
      sb.removeChannel(channel);
    }
  };
}
