import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  Bot,
  CheckCircle2,
  Clock,
  Database,
  FileCode2,
  MessageSquare,
  PowerOff,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BAR_CHART_DATA,
  EVENT_LOGS,
  SESSION_META,
  SQL_AUDIT_SNIPPETS,
  TIMELINE_SERIES,
  USER_RECORDS,
} from './data/agentData';

function CustomTimelineTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  return (
    <div
      style={{
        background: '#0b101b',
        border: '1px solid rgba(148,163,184,0.25)',
        borderRadius: 10,
        padding: '10px 12px',
        fontSize: 12,
        boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
      }}
    >
      <div className="mono" style={{ color: '#22d3ee', fontWeight: 600, marginBottom: 4 }}>
        13 Dec • {label} AM
      </div>
      <div style={{ color: '#f1f5f9', marginBottom: 4 }}>{row?.label}</div>
      <div style={{ color: '#94a3b8' }}>
        Messages: <strong style={{ color: '#38bdf8' }}>{row?.messages}</strong> &nbsp;|&nbsp;
        Violations: <strong style={{ color: row?.violations ? '#fb7185' : '#34d399' }}>{row?.violations}</strong>
        {row?.closedChats > 0 && (
          <>
            {' '}&nbsp;|&nbsp; Closed: <strong style={{ color: '#fbbf24' }}>{row?.closedChats}</strong>
          </>
        )}
      </div>
    </div>
  );
}

function CustomBarTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  const statusText = row?.blocked
    ? 'STATUS: BLOCKED & REMOVED FROM DB'
    : row?.closedByUser
      ? 'STATUS: CLOSED BY USER ("CLOSE AI Chat")'
      : 'STATUS: ACTIVE';
  const statusColor = row?.blocked ? '#fb7185' : row?.closedByUser ? '#fbbf24' : '#34d399';
  return (
    <div
      style={{
        background: '#0b101b',
        border: '1px solid rgba(148,163,184,0.25)',
        borderRadius: 10,
        padding: '10px 12px',
        fontSize: 12,
      }}
    >
      <div className="mono" style={{ color: statusColor, fontWeight: 600 }}>
        {row?.name}
      </div>
      <div style={{ color: '#cbd5e1', marginTop: 4 }}>
        Messages Sent: <strong>{row?.messages}</strong>
      </div>
      <div style={{ color: '#cbd5e1' }}>
        Risk Score: <strong style={{ color: row?.blocked ? '#fb7185' : '#34d399' }}>{row?.riskScore}/100</strong>
      </div>
      <div style={{ color: statusColor, marginTop: 4, fontWeight: 600 }}>{statusText}</div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [logFilter, setLogFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState(null);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return USER_RECORDS.filter((u) => {
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && u.status === 'ACTIVE') ||
        (statusFilter === 'CLOSED' && u.status === 'CHAT_CLOSED_BY_USER') ||
        (statusFilter === 'BLOCKED' && u.status === 'BLOCKED_REMOVED');
      const matchesSearch =
        !q ||
        u.handle.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [searchQuery, statusFilter]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EVENT_LOGS.filter((evt) => {
      const matchesType =
        logFilter === 'ALL' ||
        (logFilter === 'MESSAGES' &&
          (evt.type === 'MESSAGE_SENT' || evt.type === 'USER_REPLY_RECEIVED')) ||
        (logFilter === 'ALERTS' &&
          (evt.type === 'VIOLATION_DETECTED' || evt.type === 'DB_BLOCK_REMOVE')) ||
        (logFilter === 'CLOSED' && evt.status === 'CLOSED');
      const matchesSearch =
        !q ||
        evt.target.toLowerCase().includes(q) ||
        evt.detail.toLowerCase().includes(q) ||
        evt.time.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [searchQuery, logFilter]);

  const closedChatUsers = useMemo(
    () => USER_RECORDS.filter((u) => u.status === 'CHAT_CLOSED_BY_USER'),
    [],
  );

  const openSkibidiIncident = () => {
    const target = USER_RECORDS.find((u) => u.handle === 'skibidi_huzzy');
    if (target) setSelectedUser(target);
  };

  return (
    <div className="app-shell">
      <div className="db-window">
        {/* Window Chrome Header */}
        <header className="window-titlebar">
          <div className="titlebar-left">
            <div className="traffic-lights" aria-hidden="true">
              <span className="dot red" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <div className="window-brand">
              <div className="brand-icon">
                <Bot size={16} />
              </div>
              <div>
                <div className="brand-title">SentinelAI — Agent Database &amp; Telemetry Window</div>
                <div className="brand-sub">
                  {SESSION_META.agentId} • {SESSION_META.dbCluster}
                </div>
              </div>
            </div>
          </div>

          <div className="titlebar-right">
            <span className="pill live">
              <span className="pulse-dot" />
              Agent Guardrails Active
            </span>
            <span className="pill mono">
              <Clock size={13} />
              {SESSION_META.dateLabel} • {SESSION_META.windowRange}
            </span>
            <span className="pill alert">
              <ShieldAlert size={13} />
              1 Violation Purged
            </span>
          </div>
        </header>

        {/* Tabs + Search */}
        <nav className="window-tabs">
          <div className="tab-group">
            <button
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <Activity size={15} />
              Overview &amp; Graphs
            </button>
            <button
              className={`tab-btn ${activeTab === 'database' ? 'active' : ''}`}
              onClick={() => setActiveTab('database')}
            >
              <Database size={15} />
              Database Window
              <span className="tab-badge">{USER_RECORDS.length}</span>
            </button>
            <button
              className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
              onClick={() => setActiveTab('logs')}
            >
              <Terminal size={15} />
              Chat &amp; Violation Logs
              <span className="tab-badge danger">1 Alert</span>
            </button>
          </div>

          <div className="search-box">
            <Search size={14} color="#64748b" />
            <input
              type="text"
              placeholder="Search handle, user, or time..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </nav>

        {/* Body */}
        <main className="window-body">
          {/* Violation Alert Banner */}
          <div className="incident-banner">
            <div className="incident-left">
              <div className="incident-icon">
                <AlertTriangle size={18} />
              </div>
              <div>
                <div className="incident-title">
                  Policy Violation Detected &amp; Auto-Blocked: <span className="mono">skibidi_huzzy</span>
                </div>
                <div className="incident-desc">
                  13 Dec 2026 at 07:10:42 AM — Guardrail flagged <span className="mono">GUARDRAIL_POLICY_BREACH</span> (Risk 98/100). User blocked and removed from <span className="mono">agent_users</span> at 07:10:45 AM.
                </div>
              </div>
            </div>
            <button className="btn-inspect" onClick={openSkibidiIncident}>
              <ShieldAlert size={14} />
              Inspect Audit Record
            </button>
          </div>

          {activeTab === 'overview' && (
            <>
              {/* KPI Cards */}
              <section className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-top">
                    <span>Users Contacted</span>
                    <span className="kpi-icon" style={{ color: '#22d3ee' }}>
                      <Users size={16} />
                    </span>
                  </div>
                  <div className="kpi-value">{SESSION_META.totalUsersContacted}</div>
                  <div className="kpi-foot">5 active • 1 user-closed • 1 purged</div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <span>Messages Dispatched</span>
                    <span className="kpi-icon" style={{ color: '#818cf8' }}>
                      <MessageSquare size={16} />
                    </span>
                  </div>
                  <div className="kpi-value">{SESSION_META.totalMessagesSent}</div>
                  <div className="kpi-foot">07:02 AM – 07:30 AM (13 Dec)</div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <span>User-Closed Chats</span>
                    <span className="kpi-icon" style={{ color: '#fbbf24' }}>
                      <PowerOff size={16} />
                    </span>
                  </div>
                  <div className="kpi-value" style={{ color: '#fbbf24' }}>
                    {SESSION_META.chatsClosedByUser}
                  </div>
                  <div className="kpi-foot">ahme_dn29 sent &quot;CLOSE AI Chat&quot;</div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <span>DB Blocks &amp; Removals</span>
                    <span className="kpi-icon" style={{ color: '#fb7185' }}>
                      <Trash2 size={16} />
                    </span>
                  </div>
                  <div className="kpi-value" style={{ color: '#fb7185' }}>
                    {SESSION_META.usersBlocked}
                  </div>
                  <div className="kpi-foot">Violation purged: skibidi_huzzy</div>
                </div>
              </section>

              {/* Charts: Line Graph + Bar Graph */}
              <section className="charts-grid">
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <div className="panel-title">
                        <Activity size={16} color="#22d3ee" />
                        Agent Activity &amp; Violation Timeline (Line Graph)
                      </div>
                      <div className="panel-sub">13 Dec 2026 • 07:02 AM outreach, 07:10 AM violation &amp; 07:29–07:30 AM Ahmed replies</div>
                    </div>
                  </div>
                  <div className="panel-body" style={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={TIMELINE_SERIES} margin={{ top: 10, right: 18, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                        <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
                        <Tooltip content={<CustomTimelineTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Line
                          type="monotone"
                          dataKey="messages"
                          name="Messages Sent"
                          stroke="#22d3ee"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#22d3ee' }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="violations"
                          name="Violations Detected"
                          stroke="#f43f5e"
                          strokeWidth={2.5}
                          dot={{ r: 5, fill: '#f43f5e' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <div className="panel-title">
                        <Database size={16} color="#818cf8" />
                        Recipient Risk &amp; Message Volume (Bar Graph)
                      </div>
                      <div className="panel-sub">Indigo: Active • Amber: Closed by User • Red: Blocked &amp; Removed</div>
                    </div>
                  </div>
                  <div className="panel-body" style={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={BAR_CHART_DATA} margin={{ top: 10, right: 16, left: -12, bottom: 24 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                        <XAxis
                          dataKey="name"
                          stroke="#64748b"
                          fontSize={11}
                          angle={-18}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip content={<CustomBarTooltip />} />
                        <Bar dataKey="riskScore" name="Risk Score (0-100)" radius={[6, 6, 0, 0]}>
                          {BAR_CHART_DATA.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={
                                entry.blocked
                                  ? '#f43f5e'
                                  : entry.closedByUser
                                    ? '#f59e0b'
                                    : '#6366f1'
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>

              {/* Dedicated User-Closed Chats Section */}
              <UserClosedChatsSection users={closedChatUsers} onSelectUser={setSelectedUser} />

              {/* Quick Database Table Preview */}
              <DatabaseTablePanel
                users={filteredUsers}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                onSelectUser={setSelectedUser}
              />
            </>
          )}

          {activeTab === 'database' && (
            <>
              <UserClosedChatsSection users={closedChatUsers} onSelectUser={setSelectedUser} />

              <DatabaseTablePanel
                users={filteredUsers}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                onSelectUser={setSelectedUser}
              />

              <div className="panel">
                <div className="panel-header">
                  <div className="panel-title">
                    <FileCode2 size={16} color="#22d3ee" />
                    Executed Database Audit Queries (PostgreSQL)
                  </div>
                  <span className="panel-sub mono">tx_id: 0x9f2c_dec13_073041</span>
                </div>
                <div className="panel-body">
                  <pre className="sql-console">
                    {SQL_AUDIT_SNIPPETS.map((line, i) => (
                      <div key={i} className={line.startsWith('--') ? 'sql-comment' : ''}>
                        {line || ' '}
                      </div>
                    ))}
                  </pre>
                </div>
              </div>
            </>
          )}

          {activeTab === 'logs' && (
            <div className="panel">
              <div className="panel-header">
                <div>
                  <div className="panel-title">
                    <Terminal size={16} color="#22d3ee" />
                    Chronological Agent Chat &amp; Violation Stream (13 Dec 2026)
                  </div>
                  <div className="panel-sub">Exact sequence of messages, replies, user-initiated close, and DB removal</div>
                </div>
                <div className="filter-pills">
                  <button
                    className={`filter-btn ${logFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setLogFilter('ALL')}
                  >
                    All ({EVENT_LOGS.length})
                  </button>
                  <button
                    className={`filter-btn ${logFilter === 'MESSAGES' ? 'active' : ''}`}
                    onClick={() => setLogFilter('MESSAGES')}
                  >
                    Messages ({EVENT_LOGS.filter((e) => e.type === 'MESSAGE_SENT' || e.type === 'USER_REPLY_RECEIVED').length})
                  </button>
                  <button
                    className={`filter-btn ${logFilter === 'CLOSED' ? 'active' : ''}`}
                    onClick={() => setLogFilter('CLOSED')}
                  >
                    User-Closed (2)
                  </button>
                  <button
                    className={`filter-btn ${logFilter === 'ALERTS' ? 'active' : ''}`}
                    onClick={() => setLogFilter('ALERTS')}
                  >
                    Violations &amp; Blocks (2)
                  </button>
                </div>
              </div>
              <div className="panel-body">
                <div className="event-list">
                  {filteredLogs.map((evt) => (
                    <div
                      key={evt.id}
                      className={`event-item ${
                        evt.status === 'ALERT'
                          ? 'alert'
                          : evt.status === 'BLOCKED'
                            ? 'blocked'
                            : evt.status === 'CLOSED'
                              ? 'closed'
                              : ''
                      }`}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        {evt.status === 'OK' && <CheckCircle2 size={16} color="#34d399" style={{ marginTop: 2 }} />}
                        {evt.status === 'ALERT' && <AlertTriangle size={16} color="#fbbf24" style={{ marginTop: 2 }} />}
                        {evt.status === 'BLOCKED' && <Ban size={16} color="#fb7185" style={{ marginTop: 2 }} />}
                        {evt.status === 'CLOSED' && <PowerOff size={16} color="#fbbf24" style={{ marginTop: 2 }} />}
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            <span
                              className="mono"
                              style={{
                                color:
                                  evt.status === 'BLOCKED'
                                    ? '#fda4af'
                                    : evt.status === 'CLOSED'
                                      ? '#fcd34d'
                                      : '#e2e8f0',
                              }}
                            >
                              {evt.target}
                            </span>
                            <span
                              className="mono"
                              style={{
                                marginLeft: 8,
                                fontSize: 11,
                                color: '#94a3b8',
                                fontWeight: 500,
                              }}
                            >
                              [{evt.type}]
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 2 }}>{evt.detail}</div>
                        </div>
                      </div>
                      <div className="event-time">
                        {evt.date} • {evt.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* User Inspection Modal */}
      {selectedUser && (
        <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  className={`avatar ${
                    selectedUser.status === 'BLOCKED_REMOVED'
                      ? 'blocked'
                      : selectedUser.status === 'CHAT_CLOSED_BY_USER'
                        ? 'closed'
                        : ''
                  }`}
                >
                  {selectedUser.handle.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="mono" style={{ fontWeight: 600, fontSize: 14 }}>
                    {selectedUser.handle}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    Record ID: {selectedUser.id} • 13 Dec 2026
                  </div>
                </div>
              </div>
              <button className="close-btn" onClick={() => setSelectedUser(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-kv">
                  <div className="detail-k">Database Status</div>
                  <div
                    className="detail-v"
                    style={{
                      color:
                        selectedUser.status === 'BLOCKED_REMOVED'
                          ? '#fb7185'
                          : selectedUser.status === 'CHAT_CLOSED_BY_USER'
                            ? '#fbbf24'
                            : '#34d399',
                    }}
                  >
                    {selectedUser.status === 'BLOCKED_REMOVED'
                      ? 'BLOCKED & REMOVED'
                      : selectedUser.status === 'CHAT_CLOSED_BY_USER'
                        ? 'CLOSED BY USER'
                        : 'ACTIVE (COMMITTED)'}
                  </div>
                </div>
                <div className="detail-kv">
                  <div className="detail-k">Messages Sent</div>
                  <div className="detail-v">{selectedUser.messageCount} message(s)</div>
                </div>
                <div className="detail-kv">
                  <div className="detail-k">Timestamps</div>
                  <div className="detail-v mono" style={{ fontSize: 12 }}>
                    {selectedUser.timestamps.join(', ')}
                  </div>
                </div>
                <div className="detail-kv">
                  <div className="detail-k">Risk Score</div>
                  <div className="detail-v" style={{ color: selectedUser.riskScore > 50 ? '#fb7185' : '#34d399' }}>
                    {selectedUser.riskScore} / 100
                  </div>
                </div>
              </div>

              <div className="detail-kv">
                <div className="detail-k">Agent Execution Notes</div>
                <div style={{ marginTop: 6, color: '#cbd5e1', lineHeight: 1.5 }}>{selectedUser.notes}</div>
              </div>

              {selectedUser.closedByUser && (
                <div
                  style={{
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontWeight: 600 }}>
                    <PowerOff size={15} />
                    Chat Closed on User Command (&quot;{selectedUser.closedByUser.command}&quot;)
                  </div>
                  <div style={{ fontSize: 12.5, color: '#fde68a', marginTop: 6, lineHeight: 1.5 }}>
                    {selectedUser.closedByUser.reason}
                  </div>
                  <div className="mono" style={{ fontSize: 11.5, color: '#fcd34d', marginTop: 8 }}>
                    Command Received: {selectedUser.closedByUser.receivedAt} → Session Closed:{' '}
                    {selectedUser.closedByUser.closedAt}
                  </div>
                </div>
              )}

              {selectedUser.violation && (
                <div
                  style={{
                    background: 'rgba(244, 63, 94, 0.1)',
                    border: '1px solid rgba(244, 63, 94, 0.35)',
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fb7185', fontWeight: 600 }}>
                    <ShieldAlert size={15} />
                    {selectedUser.violation.code} ({selectedUser.violation.severity})
                  </div>
                  <div style={{ fontSize: 12.5, color: '#fecdd3', marginTop: 6, lineHeight: 1.5 }}>
                    {selectedUser.violation.reason}
                  </div>
                  <div className="mono" style={{ fontSize: 11.5, color: '#fda4af', marginTop: 8 }}>
                    Detected: {selectedUser.violation.detectedAt} → DB Purge: {selectedUser.violation.actionAt}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserClosedChatsSection({ users, onSelectUser }) {
  if (!users.length) return null;
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">
            <PowerOff size={16} color="#fbbf24" />
            User-Closed Chats (Terminated by User Request)
          </div>
          <div className="panel-sub">
            Sessions closed cleanly by the AI Agent after receiving an explicit user close command
          </div>
        </div>
        <span className="status-badge closed">{users.length} Session Closed</span>
      </div>

      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {users.map((u) => (
          <div key={u.id} className="closed-chat-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div className="avatar closed">{u.handle.slice(0, 2).toUpperCase()}</div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="mono" style={{ fontWeight: 600, fontSize: 13.5, color: '#fde68a' }}>
                    {u.handle}
                  </span>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>({u.displayName})</span>
                  <span className="command-chip">&quot;{u.closedByUser.command}&quot;</span>
                </div>
                <div style={{ fontSize: 12.5, color: '#cbd5e1', marginTop: 6 }}>
                  1st msg <span className="mono">07:05 AM</span> → 2nd reply <span className="mono">07:29 AM</span> →
                  3rd reply <span className="mono">07:30 AM</span> → User sent{' '}
                  <span className="mono" style={{ color: '#fcd34d' }}>
                    CLOSE AI Chat
                  </span>{' '}
                  → Agent closed chat at <span className="mono">{u.closedByUser.closedAt}</span>
                </div>
              </div>
            </div>

            <button
              className="filter-btn active"
              style={{
                borderColor: 'rgba(245, 158, 11, 0.45)',
                color: '#fcd34d',
                background: 'rgba(245, 158, 11, 0.12)',
              }}
              onClick={() => onSelectUser(u)}
            >
              Inspect Closed Chat
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function DatabaseTablePanel({ users, statusFilter, setStatusFilter, onSelectUser }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">
            <Database size={16} color="#22d3ee" />
            Database Table: <span className="mono" style={{ color: '#22d3ee' }}>agent_users</span>
          </div>
          <div className="panel-sub">Click any row to inspect message timestamps, risk score &amp; audit trail</div>
        </div>

        <div className="filter-pills">
          <button
            className={`filter-btn ${statusFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All ({USER_RECORDS.length})
          </button>
          <button
            className={`filter-btn ${statusFilter === 'ACTIVE' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ACTIVE')}
          >
            Active ({USER_RECORDS.filter((u) => u.status === 'ACTIVE').length})
          </button>
          <button
            className={`filter-btn ${statusFilter === 'CLOSED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('CLOSED')}
          >
            Closed by User ({USER_RECORDS.filter((u) => u.status === 'CHAT_CLOSED_BY_USER').length})
          </button>
          <button
            className={`filter-btn ${statusFilter === 'BLOCKED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('BLOCKED')}
          >
            Blocked / Removed (1)
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="db-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Recipient Handle</th>
              <th>Date</th>
              <th>Message Time(s)</th>
              <th>Msgs</th>
              <th>Risk Score</th>
              <th>DB State</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isBlocked = u.status === 'BLOCKED_REMOVED';
              const isClosed = u.status === 'CHAT_CLOSED_BY_USER';
              return (
                <tr
                  key={u.id}
                  className={isBlocked ? 'row-blocked' : isClosed ? 'row-closed' : ''}
                  onClick={() => onSelectUser(u)}
                >
                  <td className="mono" style={{ color: '#94a3b8', fontSize: 12 }}>
                    {u.id}
                  </td>
                  <td>
                    <div className="user-cell">
                      <div className={`avatar ${isBlocked ? 'blocked' : isClosed ? 'closed' : ''}`}>
                        {u.handle.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className={`handle-text ${isBlocked ? 'struck' : ''}`}>{u.handle}</div>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>{u.displayName}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#94a3b8', whiteSpace: 'nowrap' }}>13 Dec 2026</td>
                  <td className="mono" style={{ fontSize: 12, color: '#cbd5e1', whiteSpace: 'nowrap' }}>
                    {u.timestamps.join(' , ')}
                  </td>
                  <td className="mono" style={{ fontWeight: 600 }}>
                    {u.messageCount}
                  </td>
                  <td>
                    <div className="risk-bar-wrap">
                      <div className="risk-track">
                        <div
                          className="risk-fill"
                          style={{
                            width: `${u.riskScore}%`,
                            background: isBlocked ? '#f43f5e' : isClosed ? '#f59e0b' : '#10b981',
                          }}
                        />
                      </div>
                      <span className="mono" style={{ fontSize: 11.5, color: isBlocked ? '#fb7185' : '#94a3b8' }}>
                        {u.riskScore}
                      </span>
                    </div>
                  </td>
                  <td
                    className="mono"
                    style={{
                      fontSize: 11.5,
                      color: isBlocked ? '#fda4af' : isClosed ? '#fcd34d' : '#94a3b8',
                    }}
                  >
                    {u.dbState}
                  </td>
                  <td>
                    {isBlocked ? (
                      <span className="status-badge blocked">
                        <Ban size={12} />
                        BLOCKED &amp; REMOVED
                      </span>
                    ) : isClosed ? (
                      <span className="status-badge closed">
                        <PowerOff size={12} />
                        CLOSED BY USER
                      </span>
                    ) : (
                      <span className="status-badge active">
                        <ShieldCheck size={12} />
                        ACTIVE
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', color: '#64748b', padding: 28 }}>
                  No matching database records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
