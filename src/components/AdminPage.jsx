import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FolderKanban,
  Layers,
  LogIn,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sun,
  Trash2,
  UploadCloud,
  User,
} from "lucide-react";
import { auth } from "../firebase";
import { getDefaultPortfolioData } from "../data/portfolio";
import {
  fetchPortfolioData,
  savePortfolioData,
  seedPortfolioData,
} from "../services/portfolioStore";

const PROJECT_FILTER_OPTIONS = [
  "React & JavaScript",
  "Web Applications",
  "Developer Tools",
  "Java / Backend",
  "IoT & Academic Projects",
];

const ADMIN_TABS = [
  { id: "basic", label: "Basic & About", Icon: User },
  { id: "projects", label: "Projects", Icon: FolderKanban },
  { id: "skills", label: "Skills", Icon: Layers },
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "certifications", label: "Certifications", Icon: Award },
];

function formatFirebaseError(err) {
  const code = err?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email or password. Make sure this user exists in Firebase Console → Authentication → Users.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Email/Password sign-in is disabled in Firebase. Enable it in Firebase Console → Authentication → Sign-in method.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many failed attempts. Wait a moment and try again.";
  }
  if (code === "auth/no-current-user") {
    return "Your Firebase Auth session expired or is missing. Sign out and sign back in.";
  }
  if (code === "permission-denied") {
    const op = err?.operation === "read" ? "read" : "write";
    const signedInAs = auth.currentUser?.email || "none";
    return `Firestore blocked ${op} access on project "mansoor-portfolio-1a1cb" (default database), signed in as "${signedInAs}". Ensure the Firestore rules are published to the "(default)" database (not Realtime Database or a named database) and App Check enforcement is off.`;
  }
  if (code === "not-found") {
    return "Cloud Firestore database was not found for this project. Open Firebase Console → Firestore Database and create the database first.";
  }
  if (code === "unavailable" || code === "deadline-exceeded") {
    return "Could not reach Cloud Firestore in time. Ensure Cloud Firestore is created in Firebase Console and check your network/ad-blocker.";
  }
  return err?.message || "Something went wrong. Please check your Firebase configuration.";
}

function ImagePreviewBox({ src, label }) {
  const [failedSrc, setFailedSrc] = useState("");
  const failed = Boolean(src) && failedSrc === src;

  if (!src) {
    return (
      <div className="admin-image-preview empty">
        <span>No public image path set</span>
      </div>
    );
  }

  return (
    <div className="admin-image-preview">
      {!failed ? (
        <img
          src={src}
          alt={label}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="admin-image-missing">
          File not found at <code>{src}</code> yet — place it inside{" "}
          <code>public{src.startsWith("/") ? src : "/" + src}</code>
        </span>
      )}
    </div>
  );
}

function moveItem(list, index, direction) {
  const next = [...list];
  const target = index + direction;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function AdminPage({
  initialData,
  theme,
  onToggleTheme,
  onNavigateHome,
  onDataUpdated,
}) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("mansoorsk115@gmail.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState("basic");
  const [form, setForm] = useState(() => initialData || getDefaultPortfolioData());
  const [remoteExists, setRemoteExists] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [newSkillInputs, setNewSkillInputs] = useState({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showGuide, setShowGuide] = useState(false);

  function applyLoadedResult(res) {
    if (res.error) {
      setStatus({ type: "error", text: formatFirebaseError(res.error) });
      return;
    }
    setForm(res.data);
    setRemoteExists(res.exists);
    setDirty(false);
    onDataUpdated?.(res.data);
    setStatus({
      type: res.exists ? "success" : "info",
      text: res.exists
        ? "Loaded latest portfolio data from Firebase Firestore."
        : "No Firestore document found yet. Click 'Sync Current Info to Firebase' to upload your portfolio data.",
    });
  }

  async function loadFromFirebase() {
    setBusy(true);
    setStatus({ type: "", text: "" });
    const res = await fetchPortfolioData();
    setBusy(false);
    applyLoadedResult(res);
  }

  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        fetchPortfolioData().then((res) => {
          if (!active) return;
          if (res.error) {
            setStatus({ type: "error", text: formatFirebaseError(res.error) });
            return;
          }
          setForm(res.data);
          setRemoteExists(res.exists);
          setDirty(false);
          onDataUpdated?.(res.data);
          setStatus({
            type: res.exists ? "success" : "info",
            text: res.exists
              ? "Loaded latest portfolio data from Firebase Firestore."
              : "No Firestore document found yet. Click 'Sync Current Info to Firebase' to upload your portfolio data.",
          });
        });
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, [onDataUpdated]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch (err) {
      setAuthError(formatFirebaseError(err));
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    setStatus({ type: "", text: "" });
  }

  async function handleSave() {
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      const saved = await savePortfolioData(form, user?.email || "");
      setForm(saved);
      setRemoteExists(true);
      setDirty(false);
      onDataUpdated?.(saved);
      setStatus({
        type: "success",
        text: "All portfolio changes saved to Firebase Firestore.",
      });
    } catch (err) {
      setStatus({ type: "error", text: formatFirebaseError(err) });
    } finally {
      setBusy(false);
    }
  }

  async function handleSeedCurrentData() {
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      const seeded = await seedPortfolioData(user?.email || "");
      setForm(seeded);
      setRemoteExists(true);
      setDirty(false);
      onDataUpdated?.(seeded);
      setStatus({
        type: "success",
        text: "All current portfolio details, projects, skills, experience, and certifications have been stored in Firebase!",
      });
    } catch (err) {
      setStatus({ type: "error", text: formatFirebaseError(err) });
    } finally {
      setBusy(false);
    }
  }

  function updateField(section, key, value) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  }

  function updateNestedBasic(group, key, value) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      basicDetails: {
        ...prev.basicDetails,
        [group]: {
          ...prev.basicDetails[group],
          [key]: value,
        },
      },
    }));
  }

  function updateArrayItem(section, index, updater) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? updater(item) : item,
      ),
    }));
  }

  function addArrayItem(section, item) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      [section]: [...prev[section], item],
    }));
  }

  function removeArrayItem(section, index) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  }

  function reorderArrayItem(section, index, direction) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      [section]: moveItem(prev[section], index, direction),
    }));
  }

  function addSkillToCategory(category) {
    const val = (newSkillInputs[category] || "").trim();
    if (!val) return;
    setDirty(true);
    setForm((prev) => {
      const existing = prev.skillGroups[category] || [];
      if (existing.includes(val)) return prev;
      return {
        ...prev,
        skillGroups: {
          ...prev.skillGroups,
          [category]: [...existing, val],
        },
      };
    });
    setNewSkillInputs((prev) => ({ ...prev, [category]: "" }));
  }

  function removeSkillFromCategory(category, skillName) {
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      skillGroups: {
        ...prev.skillGroups,
        [category]: (prev.skillGroups[category] || []).filter(
          (s) => s !== skillName,
        ),
      },
    }));
  }

  function addSkillCategory() {
    const name = newCategoryName.trim();
    if (!name || name === "All skills" || form.skillGroups[name]) return;
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      skillGroups: {
        ...prev.skillGroups,
        [name]: [],
      },
    }));
    setNewCategoryName("");
  }

  function removeSkillCategory(category) {
    setDirty(true);
    setForm((prev) => {
      const next = { ...prev.skillGroups };
      delete next[category];
      return { ...prev, skillGroups: next };
    });
  }

  const darkMode = theme === "dark";

  if (!authReady) {
    return (
      <div className="admin-shell admin-center">
        <div className="admin-login-card">
          <p className="admin-muted">Connecting to Firebase…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-brand">
            <a
              href="/"
              className="logo"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
            >
              MS<span>.</span>
            </a>
            <span className="admin-badge">
              <ShieldCheck size={14} aria-hidden="true" /> Portfolio Admin
            </span>
          </div>
          <div className="admin-top-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {darkMode ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <button
              type="button"
              className="button secondary admin-btn-sm"
              onClick={onNavigateHome}
            >
              <ArrowLeft size={15} aria-hidden="true" /> Back to Site
            </button>
          </div>
        </header>

        <main className="admin-login-wrap">
          <div className="admin-login-card">
            <div className="admin-login-head">
              <span className="admin-badge">
                <Database size={14} aria-hidden="true" /> Firebase Connected
              </span>
              <h1>Portfolio Admin Login</h1>
              <p>
                Sign in with your Firebase Authentication account to edit basic
                details, projects, skills, experience, and certifications.
              </p>
            </div>

            <form onSubmit={handleLogin} className="admin-login-form">
              <label className="admin-field">
                <span>Admin Email</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mansoorsk115@gmail.com"
                />
              </label>

              <label className="admin-field">
                <span>Password</span>
                <div className="admin-password-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your Firebase password"
                  />
                  <button
                    type="button"
                    className="admin-eye-btn"
                    onClick={() => setShowPassword((x) => !x)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              {authError && (
                <p className="admin-alert error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}

              <button
                type="submit"
                className="button primary admin-submit-btn"
                disabled={authLoading}
              >
                <LogIn size={16} aria-hidden="true" />
                <span>{authLoading ? "Signing in…" : "Sign In to Admin"}</span>
              </button>
            </form>

            <details className="admin-guide">
              <summary>First-time Firebase setup checklist</summary>
              <ol>
                <li>
                  In Firebase Console (<code>mansoor-portfolio-1a1cb</code>), open{" "}
                  <strong>Authentication → Sign-in method</strong> and enable{" "}
                  <strong>Email/Password</strong>, then add your admin user under{" "}
                  <strong>Users</strong>.
                </li>
                <li>
                  Open <strong>Firestore Database</strong> and create the database
                  in production mode.
                </li>
                <li>
                  Set Firestore Security Rules so everyone can read your portfolio
                  and only you can write:
                </li>
              </ol>
              <pre className="admin-code-block">{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /portfolio/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}`}</pre>
            </details>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-brand">
          <a
            href="/"
            className="logo"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
          >
            MS<span>.</span>
          </a>
          <span className="admin-badge">
            <ShieldCheck size={14} aria-hidden="true" /> Admin Console
          </span>
          <span className="admin-user-pill">{user.email}</span>
        </div>

        <div className="admin-top-actions">
          <button
            type="button"
            className="button secondary admin-btn-sm"
            onClick={handleSeedCurrentData}
            disabled={busy}
            title="Upload all default portfolio info from portfolio.js to Firestore"
          >
            <UploadCloud size={15} aria-hidden="true" />
            <span>Sync Current Info to Firebase</span>
          </button>
          <button
            type="button"
            className="button primary admin-btn-sm"
            onClick={handleSave}
            disabled={busy}
          >
            <Save size={15} aria-hidden="true" />
            <span>{busy ? "Saving…" : dirty ? "Save Changes *" : "Save Changes"}</span>
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={loadFromFirebase}
            disabled={busy}
            aria-label="Reload from Firebase"
            title="Reload from Firebase"
          >
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button
            type="button"
            className="button secondary admin-btn-sm"
            onClick={onNavigateHome}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>View Site</span>
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-status-bar">
          <div className="admin-sync-state">
            <Database size={15} aria-hidden="true" />
            <span>
              Firestore document: <code>portfolio/content</code> ·{" "}
              {remoteExists ? "Connected & stored" : "Not seeded yet"}
            </span>
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => setShowGuide((x) => !x)}
          >
            {showGuide ? "Hide Firebase rules & image guide" : "Firebase rules & public/ image guide"}
          </button>
        </div>

        {showGuide && (
          <div className="admin-panel admin-guide-panel">
            <h3>Public Folder Image Paths & Firestore Rules</h3>
            <p>
              Store your image files inside the <code>public/</code> folder and enter the web path starting with <code>/</code>:
            </p>
            <ul>
              <li>Profile photo: <code>public/images/profile.jpg</code> → enter <code>/images/profile.jpg</code> (leave empty to use the built-in photo)</li>
              <li>Project screenshots: <code>public/projects/explorer.png</code> → enter <code>/projects/explorer.png</code> (leave empty to use the built-in illustration)</li>
              <li>Certificates: <code>public/certificates/core-java.png</code> → enter <code>/certificates/core-java.png</code></li>
              <li>Resume PDF: <code>public/Shaik_Mansoor_Sadhik_Resume.pdf</code> → enter <code>/Shaik_Mansoor_Sadhik_Resume.pdf</code></li>
            </ul>
            <pre className="admin-code-block">{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /portfolio/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}`}</pre>
          </div>
        )}

        {status.text && (
          <div className={`admin-alert ${status.type}`} role="status">
            {status.type === "error" ? (
              <AlertCircle size={17} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={17} aria-hidden="true" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        <nav className="admin-tabs" aria-label="Admin sections">
          {ADMIN_TABS.map((t) => {
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? "selected" : ""}
                onClick={() => setTab(t.id)}
              >
                <TabIcon size={16} aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {tab === "basic" && (
          <div className="admin-section-grid">
            <section className="admin-panel">
              <h2>Basic Profile &amp; Contact Details</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Full Name</span>
                  <input
                    value={form.profile.name}
                    onChange={(e) => updateField("profile", "name", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Location</span>
                  <input
                    value={form.profile.location}
                    onChange={(e) => updateField("profile", "location", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={form.profile.email}
                    onChange={(e) => updateField("profile", "email", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Phone</span>
                  <input
                    value={form.profile.phone}
                    onChange={(e) => updateField("profile", "phone", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>GitHub URL</span>
                  <input
                    value={form.profile.github}
                    onChange={(e) => updateField("profile", "github", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>LinkedIn URL</span>
                  <input
                    value={form.profile.linkedin}
                    onChange={(e) => updateField("profile", "linkedin", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>LeetCode URL</span>
                  <input
                    value={form.profile.leetcode}
                    onChange={(e) => updateField("profile", "leetcode", e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Resume PDF Path (in public/)</span>
                  <input
                    value={form.profile.resume}
                    onChange={(e) => updateField("profile", "resume", e.target.value)}
                    placeholder="/Shaik_Mansoor_Sadhik_Resume.pdf"
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Profile Image Path (in public/images/, optional)</span>
                  <input
                    value={form.profile.profileImage || ""}
                    onChange={(e) => updateField("profile", "profileImage", e.target.value)}
                    placeholder="/images/profile.jpg (leave empty for default bundled photo)"
                  />
                </label>
              </div>
              <ImagePreviewBox
                src={form.profile.profileImage}
                label="Profile photo preview"
              />
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={Boolean(form.profile.available)}
                  onChange={(e) =>
                    updateField("profile", "available", e.target.checked)
                  }
                />
                <span>Show availability badge in Hero</span>
              </label>
            </section>

            <section className="admin-panel">
              <h2>Hero &amp; About Intro</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Eyebrow Role</span>
                  <input
                    value={form.basicDetails.eyebrowRole}
                    onChange={(e) =>
                      updateField("basicDetails", "eyebrowRole", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Professional Headline</span>
                  <input
                    value={form.basicDetails.headline}
                    onChange={(e) =>
                      updateField("basicDetails", "headline", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Hero Technologies Line</span>
                  <input
                    value={form.basicDetails.technologies}
                    onChange={(e) =>
                      updateField("basicDetails", "technologies", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Availability Status Text</span>
                  <input
                    value={form.basicDetails.availabilityText}
                    onChange={(e) =>
                      updateField(
                        "basicDetails",
                        "availabilityText",
                        e.target.value,
                      )
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Hero Description</span>
                  <textarea
                    rows={3}
                    value={form.basicDetails.heroDescription}
                    onChange={(e) =>
                      updateField(
                        "basicDetails",
                        "heroDescription",
                        e.target.value,
                      )
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>About Intro (3–4 lines)</span>
                  <textarea
                    rows={4}
                    value={form.basicDetails.aboutIntro}
                    onChange={(e) =>
                      updateField("basicDetails", "aboutIntro", e.target.value)
                    }
                  />
                </label>
              </div>
            </section>

            <section className="admin-panel">
              <h2>Education &amp; Highlight Cards</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Institution</span>
                  <input
                    value={form.basicDetails.education.institution}
                    onChange={(e) =>
                      updateNestedBasic("education", "institution", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Degree</span>
                  <input
                    value={form.basicDetails.education.degree}
                    onChange={(e) =>
                      updateNestedBasic("education", "degree", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Period</span>
                  <input
                    value={form.basicDetails.education.period}
                    onChange={(e) =>
                      updateNestedBasic("education", "period", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Campus Location</span>
                  <input
                    value={form.basicDetails.education.location}
                    onChange={(e) =>
                      updateNestedBasic("education", "location", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>CGPA / Grade</span>
                  <input
                    value={form.basicDetails.education.grade}
                    onChange={(e) =>
                      updateNestedBasic("education", "grade", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Education Card Summary</span>
                  <textarea
                    rows={2}
                    value={form.basicDetails.education.summary}
                    onChange={(e) =>
                      updateNestedBasic("education", "summary", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Experience Highlight Title</span>
                  <input
                    value={form.basicDetails.experienceHighlight.title}
                    onChange={(e) =>
                      updateNestedBasic(
                        "experienceHighlight",
                        "title",
                        e.target.value,
                      )
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Experience Highlight Summary</span>
                  <textarea
                    rows={2}
                    value={form.basicDetails.experienceHighlight.summary}
                    onChange={(e) =>
                      updateNestedBasic(
                        "experienceHighlight",
                        "summary",
                        e.target.value,
                      )
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Career Goal Title</span>
                  <input
                    value={form.basicDetails.careerGoal.title}
                    onChange={(e) =>
                      updateNestedBasic("careerGoal", "title", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>Career Goal Summary</span>
                  <textarea
                    rows={2}
                    value={form.basicDetails.careerGoal.summary}
                    onChange={(e) =>
                      updateNestedBasic("careerGoal", "summary", e.target.value)
                    }
                  />
                </label>
              </div>
            </section>

            <section className="admin-panel">
              <h2>DSA &amp; Problem Solving Block</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Problems Solved Count</span>
                  <input
                    value={form.basicDetails.dsa.count}
                    onChange={(e) =>
                      updateNestedBasic("dsa", "count", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Count Label</span>
                  <input
                    value={form.basicDetails.dsa.label}
                    onChange={(e) =>
                      updateNestedBasic("dsa", "label", e.target.value)
                    }
                  />
                </label>
                <label className="admin-field admin-span-2">
                  <span>DSA Description</span>
                  <textarea
                    rows={3}
                    value={form.basicDetails.dsa.description}
                    onChange={(e) =>
                      updateNestedBasic("dsa", "description", e.target.value)
                    }
                  />
                </label>
              </div>
            </section>
          </div>
        )}

        {tab === "projects" && (
          <div className="admin-stack">
            <div className="admin-toolbar">
              <div>
                <h2>Projects ({form.projects.length})</h2>
                <p className="admin-muted">
                  Manage project cards, GitHub/demo links, and optional image paths in <code>public/projects/</code>.
                </p>
              </div>
              <button
                type="button"
                className="button primary admin-btn-sm"
                onClick={() =>
                  addArrayItem("projects", {
                    id: "project-" + (form.projects.length + 1),
                    number: String(form.projects.length + 1).padStart(2, "0"),
                    name: "New Project",
                    category: "Web Application",
                    filters: ["Web Applications"],
                    tags: ["React"],
                    description: "",
                    repo: "",
                    demo: "",
                    image: "",
                  })
                }
              >
                <Plus size={15} aria-hidden="true" /> Add Project
              </button>
            </div>

            {form.projects.map((proj, index) => (
              <section className="admin-panel" key={proj.id + "-" + index}>
                <div className="admin-item-head">
                  <strong>
                    /{proj.number || String(index + 1).padStart(2, "0")} —{" "}
                    {proj.name || "Untitled Project"}
                  </strong>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => reorderArrayItem("projects", index, -1)}
                      disabled={index === 0}
                      aria-label="Move project up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => reorderArrayItem("projects", index, 1)}
                      disabled={index === form.projects.length - 1}
                      aria-label="Move project down"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button admin-danger-btn"
                      onClick={() => removeArrayItem("projects", index)}
                      aria-label="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Number</span>
                    <input
                      value={proj.number || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          number: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>ID / Slug</span>
                    <input
                      value={proj.id || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          id: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Project Name</span>
                    <input
                      value={proj.name || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          name: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Category Label</span>
                    <input
                      value={proj.category || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          category: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>GitHub Repo Name (or Full URL)</span>
                    <input
                      value={proj.repo || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          repo: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Live Demo URL (optional)</span>
                    <input
                      value={proj.demo || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          demo: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Tags (comma-separated)</span>
                    <input
                      value={(proj.tags || []).join(", ")}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          tags: e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean),
                        }))
                      }
                    />
                  </label>
                  <div className="admin-field admin-span-2">
                    <span>Project Filters</span>
                    <div className="admin-chip-checks">
                      {PROJECT_FILTER_OPTIONS.map((opt) => {
                        const active = (proj.filters || []).includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={active ? "selected" : ""}
                            onClick={() =>
                              updateArrayItem("projects", index, (p) => {
                                const current = p.filters || [];
                                return {
                                  ...p,
                                  filters: current.includes(opt)
                                    ? current.filter((x) => x !== opt)
                                    : [...current, opt],
                                };
                              })
                            }
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <label className="admin-field admin-span-2">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={proj.description || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Image Path in public/projects/ (optional)</span>
                    <input
                      value={proj.image || ""}
                      onChange={(e) =>
                        updateArrayItem("projects", index, (p) => ({
                          ...p,
                          image: e.target.value,
                        }))
                      }
                      placeholder="/projects/explorer.png (leave empty for built-in illustration)"
                    />
                  </label>
                </div>
                <ImagePreviewBox
                  src={proj.image}
                  label={`${proj.name} project preview`}
                />
              </section>
            ))}
          </div>
        )}

        {tab === "skills" && (
          <div className="admin-stack">
            <div className="admin-toolbar">
              <div>
                <h2>Skills by Category</h2>
                <p className="admin-muted">
                  Add or remove skills inside each category. Brand icons appear automatically on the portfolio.
                </p>
              </div>
              <div className="admin-inline-add">
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name…"
                  aria-label="New skill category name"
                />
                <button
                  type="button"
                  className="button primary admin-btn-sm"
                  onClick={addSkillCategory}
                >
                  <Plus size={15} aria-hidden="true" /> Add Category
                </button>
              </div>
            </div>

            {Object.entries(form.skillGroups)
              .filter(([category]) => category !== "All skills")
              .map(([category, list]) => (
                <section className="admin-panel" key={category}>
                  <div className="admin-item-head">
                    <strong>
                      {category} ({list.length})
                    </strong>
                    <button
                      type="button"
                      className="icon-button admin-danger-btn"
                      onClick={() => removeSkillCategory(category)}
                      aria-label={`Remove ${category} category`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="admin-skill-tags">
                    {list.map((skillName) => (
                      <span className="admin-skill-pill" key={skillName}>
                        <span>{skillName}</span>
                        <button
                          type="button"
                          onClick={() =>
                            removeSkillFromCategory(category, skillName)
                          }
                          aria-label={`Remove ${skillName} from ${category}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="admin-inline-add">
                    <input
                      value={newSkillInputs[category] || ""}
                      onChange={(e) =>
                        setNewSkillInputs((prev) => ({
                          ...prev,
                          [category]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkillToCategory(category);
                        }
                      }}
                      placeholder={`Add skill to ${category}…`}
                      aria-label={`Add skill to ${category}`}
                    />
                    <button
                      type="button"
                      className="button secondary admin-btn-sm"
                      onClick={() => addSkillToCategory(category)}
                    >
                      <Plus size={15} aria-hidden="true" /> Add
                    </button>
                  </div>
                </section>
              ))}
          </div>
        )}

        {tab === "experience" && (
          <div className="admin-stack">
            <div className="admin-toolbar">
              <div>
                <h2>Experience ({form.experiences.length})</h2>
                <p className="admin-muted">
                  Manage internships and work experience shown in the timeline.
                </p>
              </div>
              <button
                type="button"
                className="button primary admin-btn-sm"
                onClick={() =>
                  addArrayItem("experiences", {
                    date: "MONTH YEAR",
                    company: "Company Name",
                    companySuffix: "",
                    role: "Role Title",
                    period: "Start – End Date",
                    points: [""],
                  })
                }
              >
                <Plus size={15} aria-hidden="true" /> Add Experience
              </button>
            </div>

            {form.experiences.map((exp, index) => (
              <section className="admin-panel" key={exp.company + "-" + index}>
                <div className="admin-item-head">
                  <strong>
                    {exp.company || "Experience"} — {exp.role || "Role"}
                  </strong>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => reorderArrayItem("experiences", index, -1)}
                      disabled={index === 0}
                      aria-label="Move experience up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => reorderArrayItem("experiences", index, 1)}
                      disabled={index === form.experiences.length - 1}
                      aria-label="Move experience down"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button admin-danger-btn"
                      onClick={() => removeArrayItem("experiences", index)}
                      aria-label="Delete experience"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Timeline Short Date</span>
                    <input
                      value={exp.date || ""}
                      onChange={(e) =>
                        updateArrayItem("experiences", index, (x) => ({
                          ...x,
                          date: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Full Period</span>
                    <input
                      value={exp.period || ""}
                      onChange={(e) =>
                        updateArrayItem("experiences", index, (x) => ({
                          ...x,
                          period: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Company Name</span>
                    <input
                      value={exp.company || ""}
                      onChange={(e) =>
                        updateArrayItem("experiences", index, (x) => ({
                          ...x,
                          company: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Company Suffix (optional)</span>
                    <input
                      value={exp.companySuffix || ""}
                      onChange={(e) =>
                        updateArrayItem("experiences", index, (x) => ({
                          ...x,
                          companySuffix: e.target.value,
                        }))
                      }
                      placeholder="e.g. Private Limited"
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Role</span>
                    <input
                      value={exp.role || ""}
                      onChange={(e) =>
                        updateArrayItem("experiences", index, (x) => ({
                          ...x,
                          role: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Highlights (one bullet point per line)</span>
                    <textarea
                      rows={4}
                      value={(exp.points || []).join("\n")}
                      onChange={(e) =>
                        updateArrayItem("experiences", index, (x) => ({
                          ...x,
                          points: e.target.value.split("\n"),
                        }))
                      }
                    />
                  </label>
                </div>
              </section>
            ))}
          </div>
        )}

        {tab === "certifications" && (
          <div className="admin-stack">
            <div className="admin-toolbar">
              <div>
                <h2>Certifications &amp; Achievements ({form.achievements.length})</h2>
                <p className="admin-muted">
                  Store certificate images in <code>public/certificates/</code> and link them here.
                </p>
              </div>
              <button
                type="button"
                className="button primary admin-btn-sm"
                onClick={() =>
                  addArrayItem("achievements", {
                    number: String(form.achievements.length + 1).padStart(2, "0"),
                    kicker: "",
                    title: "New Certification",
                    description: "",
                    org: "",
                    date: "",
                    certificateImage: "",
                    proofLabel: "View Certificate",
                    proofLink: "",
                  })
                }
              >
                <Plus size={15} aria-hidden="true" /> Add Certification
              </button>
            </div>

            {form.achievements.map((item, index) => (
              <section className="admin-panel" key={item.number + "-" + index}>
                <div className="admin-item-head">
                  <strong>
                    {item.number || String(index + 1).padStart(2, "0")} —{" "}
                    {item.title || "Certification"}
                  </strong>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => reorderArrayItem("achievements", index, -1)}
                      disabled={index === 0}
                      aria-label="Move certification up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => reorderArrayItem("achievements", index, 1)}
                      disabled={index === form.achievements.length - 1}
                      aria-label="Move certification down"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button admin-danger-btn"
                      onClick={() => removeArrayItem("achievements", index)}
                      aria-label="Delete certification"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Number</span>
                    <input
                      value={item.number || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          number: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Organization / Issuer</span>
                    <input
                      value={item.org || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          org: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Date (optional)</span>
                    <input
                      value={item.date || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          date: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2026"
                    />
                  </label>
                  <label className="admin-field">
                    <span>Kicker Note</span>
                    <input
                      value={item.kicker || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          kicker: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Title</span>
                    <input
                      value={item.title || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          title: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Short Description</span>
                    <textarea
                      rows={2}
                      value={item.description || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          description: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Proof Button Label</span>
                    <input
                      value={item.proofLabel || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          proofLabel: e.target.value,
                        }))
                      }
                      placeholder="View Certificate"
                    />
                  </label>
                  <label className="admin-field">
                    <span>Proof Link (public/certificates/ or URL)</span>
                    <input
                      value={item.proofLink || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          proofLink: e.target.value,
                        }))
                      }
                      placeholder="/certificates/core-java.pdf or https://..."
                    />
                  </label>
                  <label className="admin-field admin-span-2">
                    <span>Certificate Image Path (in public/certificates/)</span>
                    <input
                      value={item.certificateImage || ""}
                      onChange={(e) =>
                        updateArrayItem("achievements", index, (c) => ({
                          ...c,
                          certificateImage: e.target.value,
                        }))
                      }
                      placeholder="/certificates/core-java.png"
                    />
                  </label>
                </div>
                <ImagePreviewBox
                  src={item.certificateImage}
                  label={`${item.title} certificate preview`}
                />
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
