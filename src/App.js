// DevTrack - Real-time Team Project Management Tool
// Tech: React + Spring Boot + WebSocket + JWT + OAuth 2.0 + Redis + MySQL + Docker
// Author: Sudeshh Y

import { useState, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";

// ─── Constants ────────────────────────────────────────────────────────────────
const PRIORITY_COLOR = { high: "#EF4444", medium: "#F59E0B", low: "#22C55E" };
const TAG_COLOR = {
  auth: "#4F6EF7", api: "#8B5CF6", testing: "#06B6D4",
  perf: "#F59E0B", frontend: "#EC4899", security: "#EF4444",
  db: "#22C55E", setup: "#94A3B8", backend: "#F97316", websocket: "#06B6D4",
};
const MEMBER_COLOR = { SY: "#4F6EF7", AK: "#22C55E", MK: "#F59E0B", PS: "#8B5CF6" };
const ROLE_COLOR   = { Admin: "#4F6EF7", Developer: "#22C55E", Viewer: "#94A3B8" };
const STATUS_COLOR = { online: "#22C55E", away: "#F59E0B", offline: "#CBD5E1" };

const INIT_TASKS = {
  todo: [
    { id: "t1", title: "Set up Google OAuth 2.0 login", priority: "high",   tag: "auth",     assignee: "SY", due: "Jun 25" },
    { id: "t2", title: "Design REST API endpoints",      priority: "medium", tag: "api",      assignee: "AK", due: "Jun 28" },
    { id: "t3", title: "Write unit tests for auth",      priority: "low",    tag: "testing",  assignee: "MK", due: "Jul 2"  },
  ],
  inProgress: [
    { id: "t4", title: "JWT auth filter & middleware",   priority: "high",   tag: "auth",     assignee: "SY", due: "Jun 22" },
    { id: "t5", title: "Redis caching layer for URLs",   priority: "high",   tag: "perf",     assignee: "MK", due: "Jun 23" },
  ],
  review: [
    { id: "t6", title: "User dashboard React UI",        priority: "medium", tag: "frontend", assignee: "AK", due: "Jun 21" },
    { id: "t7", title: "Rate limiting with Bucket4j",    priority: "medium", tag: "security", assignee: "SY", due: "Jun 22" },
  ],
  done: [
    { id: "t8",  title: "MySQL schema & JPA mappings",   priority: "high",   tag: "db",        assignee: "SY", due: "Jun 15" },
    { id: "t9",  title: "Spring Boot project scaffold",  priority: "low",    tag: "setup",     assignee: "SY", due: "Jun 10" },
    { id: "t10", title: "WebSocket STOMP configuration", priority: "medium", tag: "websocket", assignee: "AK", due: "Jun 12" },
  ],
};

const VELOCITY_DATA = [
  { w: "W1", planned: 7,  completed: 5  },
  { w: "W2", planned: 8,  completed: 8  },
  { w: "W3", planned: 9,  completed: 6  },
  { w: "W4", planned: 10, completed: 11 },
  { w: "W5", planned: 10, completed: 9  },
  { w: "W6", planned: 12, completed: 13 },
];

const BUG_DATA = [
  { m: "Jan", reported: 4, resolved: 3 },
  { m: "Feb", reported: 7, resolved: 6 },
  { m: "Mar", reported: 3, resolved: 3 },
  { m: "Apr", reported: 9, resolved: 7 },
  { m: "May", reported: 5, resolved: 5 },
  { m: "Jun", reported: 6, resolved: 4 },
];

const ACTIVITY = [
  { u: "SY", action: 'Moved "JWT middleware" → In Progress',         t: "2m ago"  },
  { u: "AK", action: 'Marked "WebSocket STOMP config" as Done',      t: "18m ago" },
  { u: "MK", action: 'Commented on "Redis caching layer"',           t: "1h ago"  },
  { u: "SY", action: 'Created task "Google OAuth 2.0 login"',        t: "2h ago"  },
  { u: "AK", action: 'Assigned "Rate limiting" to Sudeshh',          t: "3h ago"  },
];

const TEAM = [
  { id: 1, name: "Sudeshh Y",     role: "Admin",     email: "sudeshhy@gmail.com",      tasks: 12, av: "SY", status: "online"  },
  { id: 2, name: "Arjun Kumar",   role: "Developer", email: "arjun.k@devtrack.io",     tasks: 8,  av: "AK", status: "online"  },
  { id: 3, name: "Meena Kumari",  role: "Developer", email: "meena.k@devtrack.io",     tasks: 5,  av: "MK", status: "away"    },
  { id: 4, name: "Priya Sharma",  role: "Viewer",    email: "priya.s@devtrack.io",     tasks: 0,  av: "PS", status: "offline" },
];

// ─── Shared Components ────────────────────────────────────────────────────────
function Avatar({ initials, color, size = 30 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color + "22", color, fontSize: size * 0.36,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 600, flexShrink: 0, border: `1.5px solid ${color}35`,
    }}>
      {initials}
    </div>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 4,
      background: color + "18", color, border: `1px solid ${color}28`,
      display: "inline-flex", alignItems: "center",
    }}>
      {label}
    </span>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [tab, setTab] = useState("jwt");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1200);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", background: "#F8FAFC" }}>
      <div style={{ width: 400, background: "white", borderRadius: 16, border: "1px solid #E2E8F0", padding: "40px 36px", boxShadow: "0 4px 32px rgba(0,0,0,0.07)" }}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
          <div style={{ width: 38, height: 38, background: "#4F6EF7", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "white", fontSize: 18 }}>⊞</span>
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>DevTrack</span>
          <span style={{ fontSize: 11, color: "#4F6EF7", background: "#4F6EF715", padding: "2px 8px", borderRadius: 4, fontWeight: 500 }}>Beta</span>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>Welcome back</h2>
        <p style={{ fontSize: 14, color: "#64748B", marginBottom: 24 }}>Sign in to your workspace</p>

        {/* Tabs */}
        <div style={{ display: "flex", background: "#F1F5F9", borderRadius: 10, padding: 3, marginBottom: 22 }}>
          {["jwt", "oauth"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "8px 0", fontSize: 13, fontWeight: 500, borderRadius: 8,
              border: "none", cursor: "pointer", transition: "all 0.15s",
              background: tab === t ? "white" : "transparent",
              color: tab === t ? "#0F172A" : "#94A3B8",
              boxShadow: tab === t ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            }}>
              {t === "jwt" ? "JWT Login" : "OAuth 2.0"}
            </button>
          ))}
        </div>

        {tab === "jwt" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, color: "#475569", display: "block", marginBottom: 6, fontWeight: 500 }}>Email</label>
              <input
                defaultValue="sudeshhy@gmail.com"
                style={{ width: "100%", border: "1px solid #E2E8F0", borderRadius: 8, padding: "10px 14px", fontSize: 14, outline: "none", color: "#0F172A" }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#475569", display: "block", marginBottom: 6, fontWeight: 500 }}>Password</label>
              <input
                type="password" defaultValue="••••••••"
                style={{ width: "100%", border: "1px solid #E2E8F0", borderRadius: 8, padding: "10px 14px", fontSize: 14, outline: "none" }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ fontSize: 13, color: "#64748B", display: "flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <span style={{ fontSize: 13, color: "#4F6EF7", cursor: "pointer", fontWeight: 500 }}>Forgot password?</span>
            </div>
            <button onClick={handleLogin} style={{
              background: "#4F6EF7", color: "white", padding: "12px 0",
              borderRadius: 10, border: "none", fontSize: 14, fontWeight: 600,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              {loading ? "Authenticating…" : "Sign in with JWT"}
            </button>
            <div style={{ padding: "12px 14px", background: "#F0F4FF", borderRadius: 10, display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span style={{ fontSize: 15, marginTop: 1 }}>🔒</span>
              <p style={{ fontSize: 12, color: "#4F6EF7", margin: 0, lineHeight: 1.6 }}>
                Stateless JWT sessions · BCrypt password hashing · RBAC enforced across all endpoints
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ padding: 14, background: "#F0FDF4", borderRadius: 10, border: "1px solid #BBF7D0", fontSize: 13, color: "#166534", lineHeight: 1.6 }}>
              ✓ &nbsp;Spring Security OAuth 2.0 + PKCE flow. Google verifies identity, JWT issued post-auth. Refresh tokens stored in Redis.
            </div>
            <button onClick={handleLogin} style={{
              background: "white", color: "#3C4043", padding: "11px 0", borderRadius: 10,
              border: "1px solid #DADCE0", fontSize: 14, fontWeight: 500, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            }}>
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.2 0 5.9 1.1 8.1 2.9l6-6C34.5 3.2 29.6 1 24 1 14.8 1 7 6.6 3.6 14.4l7 5.4C12.3 13.7 17.7 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 6.9-10.1 6.9-17z"/>
                <path fill="#FBBC05" d="M10.6 28.6A14.8 14.8 0 0 1 9.5 24c0-1.6.3-3.2.8-4.6l-7-5.4A23.8 23.8 0 0 0 .5 24c0 3.8.9 7.4 2.5 10.6l7.6-6z"/>
                <path fill="#34A853" d="M24 47c5.6 0 10.4-1.9 13.8-5l-7.5-5.8c-1.9 1.3-4.3 2-6.3 2-5.6 0-10.3-3.7-12-8.8l-7.6 6C7.2 41.8 14.8 47 24 47z"/>
              </svg>
              Continue with Google
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage }) {
  const nav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "kanban",    icon: "⊞",  label: "Board",     badge: "9" },
    { id: "analytics", icon: "📈", label: "Analytics" },
    { id: "team",      icon: "👥", label: "Team" },
  ];

  return (
    <div style={{ width: 220, background: "#0F172A", display: "flex", flexDirection: "column", padding: "18px 0", flexShrink: 0, height: "100vh" }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 16px 24px" }}>
        <div style={{ width: 32, height: 32, background: "#4F6EF7", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⊞</div>
        <span style={{ fontSize: 16, fontWeight: 700, color: "white" }}>DevTrack</span>
      </div>

      {/* Project */}
      <div style={{ margin: "0 10px 20px", background: "#1E293B", borderRadius: 10, padding: "10px 14px" }}>
        <div style={{ fontSize: 10, color: "#475569", marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.06em" }}>Active project</div>
        <div style={{ fontSize: 13, color: "#E2E8F0", fontWeight: 600 }}>DevTrack Platform</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E" }} />
          <span style={{ fontSize: 11, color: "#64748B" }}>Sprint 3 · Active</span>
        </div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, padding: "0 8px" }}>
        {nav.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer",
            background: page === item.id ? "#4F6EF725" : "transparent",
            color: page === item.id ? "#818CF8" : "#64748B",
            fontSize: 14, marginBottom: 2, textAlign: "left", transition: "all 0.15s",
          }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
            {item.badge && (
              <span style={{ marginLeft: "auto", fontSize: 11, background: "#4F6EF7", color: "white", padding: "1px 7px", borderRadius: 10 }}>
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* WebSocket status */}
      <div style={{ margin: "0 10px 16px", padding: "9px 14px", background: "#1E293B", borderRadius: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22C55E" }} />
          <span style={{ fontSize: 12, color: "#64748B" }}>WebSocket · STOMP</span>
        </div>
        <div style={{ fontSize: 11, color: "#334155", marginTop: 3 }}>Real-time sync active</div>
      </div>

      {/* User */}
      <div style={{ padding: "12px 14px 0", borderTop: "1px solid #1E293B" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar initials="SY" color="#818CF8" size={34} />
          <div>
            <div style={{ fontSize: 13, color: "#E2E8F0", fontWeight: 600 }}>Sudeshh Y</div>
            <div style={{ fontSize: 11, color: "#475569" }}>Admin</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard() {
  const stats = [
    { label: "Total tasks",   v: "24", ch: "+3 this week",       icon: "✅", c: "#4F6EF7" },
    { label: "In progress",   v: "7",  ch: "2 due today",        icon: "⏳", c: "#F59E0B" },
    { label: "Completed",     v: "13", ch: "↑18% vs last sprint", icon: "🎯", c: "#22C55E" },
    { label: "Team members",  v: "4",  ch: "3 online now",        icon: "👥", c: "#8B5CF6" },
  ];

  return (
    <div style={{ padding: 28, overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0F172A", margin: 0 }}>Dashboard</h1>
          <p style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>Sprint 3 · May 20 – Jun 3, 2026</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, padding: "8px 14px", borderRadius: 8, border: "1px solid #E2E8F0", background: "white", cursor: "pointer", color: "#475569" }}>
            🔔 Alerts <span style={{ background: "#EF4444", color: "white", fontSize: 10, padding: "1px 5px", borderRadius: 8 }}>3</span>
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, padding: "8px 16px", borderRadius: 8, border: "none", background: "#4F6EF7", color: "white", cursor: "pointer", fontWeight: 600 }}>
            + New Task
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <span style={{ fontSize: 13, color: "#64748B" }}>{s.label}</span>
              <div style={{ width: 32, height: 32, background: s.c + "15", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{s.icon}</div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#0F172A", margin: "8px 0 4px" }}>{s.v}</div>
            <div style={{ fontSize: 12, color: "#94A3B8" }}>{s.ch}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
        {/* Sprint Velocity Chart */}
        <div style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", margin: 0 }}>Sprint velocity</h3>
            <span style={{ fontSize: 12, color: "#94A3B8" }}>Last 6 sprints</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={VELOCITY_DATA} barGap={4}>
              <XAxis dataKey="w" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E2E8F0" }} />
              <Bar dataKey="planned"   fill="#E2E8F0" radius={[4,4,0,0]} name="Planned" />
              <Bar dataKey="completed" fill="#4F6EF7" radius={[4,4,0,0]} name="Completed" />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[{ c:"#4F6EF7", l:"Completed" },{ c:"#E2E8F0", l:"Planned" }].map((x, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: x.c }} />
                <span style={{ fontSize: 12, color: "#94A3B8" }}>{x.l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "20px 20px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", margin: "0 0 16px" }}>Recent activity</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {ACTIVITY.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Avatar initials={a.u} color={MEMBER_COLOR[a.u] || "#94A3B8"} size={28} />
                <div>
                  <p style={{ margin: 0, fontSize: 12, color: "#334155", lineHeight: 1.5 }}>{a.action}</p>
                  <span style={{ fontSize: 11, color: "#94A3B8" }}>{a.t}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Kanban Board ─────────────────────────────────────────────────────────────
function KanbanBoard() {
  const [tasks, setTasks] = useState(INIT_TASKS);
  const drag = useRef({});

  const COLS = [
    { id: "todo",       label: "To Do",       color: "#94A3B8" },
    { id: "inProgress", label: "In Progress",  color: "#4F6EF7" },
    { id: "review",     label: "In Review",    color: "#F59E0B" },
    { id: "done",       label: "Done",         color: "#22C55E" },
  ];

  const onDragStart = (taskId, colId) => { drag.current = { taskId, colId }; };
  const onDrop = (targetCol) => {
    const { taskId, colId } = drag.current;
    if (!taskId || colId === targetCol) return;
    const task = tasks[colId].find(t => t.id === taskId);
    if (!task) return;
    setTasks(prev => ({
      ...prev,
      [colId]: prev[colId].filter(t => t.id !== taskId),
      [targetCol]: [...prev[targetCol], task],
    }));
    drag.current = {};
  };

  return (
    <div style={{ padding: 28, overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0F172A", margin: 0 }}>Project board</h1>
          <p style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>Drag cards between columns · Real-time sync via WebSocket</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#64748B", padding: "7px 12px", background: "#F1F5F9", borderRadius: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22C55E" }} />
            Live · WebSocket
          </div>
          <button style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, padding: "8px 16px", borderRadius: 8, border: "none", background: "#4F6EF7", color: "white", cursor: "pointer", fontWeight: 600 }}>
            + Add task
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {COLS.map(col => (
          <div
            key={col.id}
            onDragOver={e => e.preventDefault()}
            onDrop={() => onDrop(col.id)}
            style={{ background: "#F8FAFC", borderRadius: 12, padding: "14px 12px", minHeight: 360, border: "1px solid #E2E8F0" }}
          >
            {/* Column header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.color }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{col.label}</span>
              </div>
              <span style={{ fontSize: 12, color: "#64748B", background: "white", padding: "2px 8px", borderRadius: 10, border: "1px solid #E2E8F0" }}>
                {tasks[col.id].length}
              </span>
            </div>

            {/* Task cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {tasks[col.id].map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => onDragStart(task.id, col.id)}
                  style={{
                    background: "white", border: "1px solid #E2E8F0", borderRadius: 10,
                    padding: "12px 14px", cursor: "grab",
                    borderLeft: `3px solid ${PRIORITY_COLOR[task.priority]}`,
                    transition: "box-shadow 0.15s",
                  }}
                >
                  <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "#0F172A", lineHeight: 1.45 }}>{task.title}</p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <Badge label={task.tag} color={TAG_COLOR[task.tag] || "#94A3B8"} />
                      <Badge label={task.priority} color={PRIORITY_COLOR[task.priority]} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: "#94A3B8" }}>{task.due}</span>
                      <Avatar initials={task.assignee} color={MEMBER_COLOR[task.assignee] || "#94A3B8"} size={22} />
                    </div>
                  </div>
                </div>
              ))}

              {/* Add task button */}
              <button style={{
                width: "100%", padding: "9px 0", border: "1.5px dashed #CBD5E1", borderRadius: 8,
                background: "transparent", fontSize: 12, color: "#94A3B8", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
              }}>
                + Add task
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Analytics ────────────────────────────────────────────────────────────────
function Analytics() {
  const metrics = [
    { label: "Avg velocity",         v: "8.7", sub: "tasks / week",        trend: "↑ 22%", tc: "#22C55E" },
    { label: "Bug resolution rate",  v: "83%", sub: "resolved on time",    trend: "↑ 5%",  tc: "#22C55E" },
    { label: "On-time delivery",     v: "87%", sub: "this sprint",          trend: "↑ 12%", tc: "#22C55E" },
  ];

  return (
    <div style={{ padding: 28, overflowY: "auto", flex: 1 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0F172A", margin: 0 }}>Analytics</h1>
        <p style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>Team performance · Last 6 months</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
        {metrics.map((m, i) => (
          <div key={i} style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "18px 22px" }}>
            <div style={{ fontSize: 13, color: "#64748B", marginBottom: 8 }}>{m.label}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 700, color: "#0F172A" }}>{m.v}</span>
              <span style={{ fontSize: 12, color: m.tc, fontWeight: 500 }}>{m.trend}</span>
            </div>
            <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 3 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "20px 22px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", margin: "0 0 16px" }}>Sprint velocity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={VELOCITY_DATA}>
              <XAxis dataKey="w" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E2E8F0" }} />
              <Line type="monotone" dataKey="planned"   stroke="#CBD5E1"  strokeWidth={2}   dot={false}                  name="Planned" />
              <Line type="monotone" dataKey="completed" stroke="#4F6EF7"  strokeWidth={2.5} dot={{ fill: "#4F6EF7", r: 4 }} name="Completed" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "20px 22px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", margin: "0 0 16px" }}>Bug reports vs resolved</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={BUG_DATA} barGap={4}>
              <XAxis dataKey="m" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E2E8F0" }} />
              <Bar dataKey="reported" fill="#FEE2E2" radius={[4,4,0,0]} name="Reported" />
              <Bar dataKey="resolved" fill="#22C55E" radius={[4,4,0,0]} name="Resolved" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── Team Management (RBAC) ───────────────────────────────────────────────────
function Team() {
  return (
    <div style={{ padding: 28, overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0F172A", margin: 0 }}>Team</h1>
          <p style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>Role-based access control (RBAC) · 4 members</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, padding: "8px 16px", borderRadius: 8, border: "none", background: "#4F6EF7", color: "white", cursor: "pointer", fontWeight: 600 }}>
          + Invite member
        </button>
      </div>

      {/* RBAC Roles legend */}
      <div style={{ background: "#F8FAFC", borderRadius: 12, padding: "16px 20px", marginBottom: 20, display: "flex", gap: 32, flexWrap: "wrap", border: "1px solid #E2E8F0" }}>
        {[
          { role: "Admin",     perms: "Full access · Manage team · Delete projects" },
          { role: "Developer", perms: "Create & edit tasks · Comment · View analytics" },
          { role: "Viewer",    perms: "Read-only access to tasks and analytics" },
        ].map((r, i) => (
          <div key={i}>
            <Badge label={r.role} color={ROLE_COLOR[r.role]} />
            <p style={{ margin: "5px 0 0", fontSize: 12, color: "#64748B" }}>{r.perms}</p>
          </div>
        ))}
      </div>

      {/* Member list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {TEAM.map(m => (
          <div key={m.id} style={{ background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "16px 22px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ position: "relative" }}>
              <Avatar initials={m.av} color={MEMBER_COLOR[m.av] || "#94A3B8"} size={44} />
              <div style={{ position: "absolute", bottom: 1, right: 1, width: 12, height: 12, borderRadius: "50%", background: STATUS_COLOR[m.status], border: "2px solid white" }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: "#0F172A" }}>{m.name}</span>
                <Badge label={m.role} color={ROLE_COLOR[m.role]} />
              </div>
              <span style={{ fontSize: 13, color: "#94A3B8" }}>{m.email}</span>
            </div>
            <div style={{ textAlign: "right", marginRight: 10 }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#0F172A" }}>{m.tasks}</div>
              <div style={{ fontSize: 12, color: "#94A3B8" }}>tasks assigned</div>
            </div>
            <button style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #E2E8F0", background: "white", cursor: "pointer", color: "#64748B", fontSize: 16 }}>⋯</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("login");

  if (page === "login") {
    return <Login onLogin={() => setPage("dashboard")} />;
  }

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <Sidebar page={page} setPage={setPage} />
      <div style={{ flex: 1, overflow: "hidden", background: "#F8FAFC", display: "flex", flexDirection: "column" }}>
        {page === "dashboard" && <Dashboard />}
        {page === "kanban"    && <KanbanBoard />}
        {page === "analytics" && <Analytics />}
        {page === "team"      && <Team />}
      </div>
    </div>
  );
}
