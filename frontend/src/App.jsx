import { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Tag, 
  Briefcase, 
  Mail, 
  Phone, 
  Globe, 
  Trash2, 
  Edit3, 
  FileText, 
  X, 
  Compass, 
  Grid,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import './App.css';

const API_BASE_URL = "http://127.0.0.1:5000";

function App() {
  const [contacts, setContacts] = useState([]);
  const [activeTab, setActiveTab] = useState('grid'); // 'grid' or 'network'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState('All');
  
  // Modal & Edit State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  
  // Toast Notification State
  const [toasts, setToasts] = useState([]);

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');

  // Graph Selected Node State
  const [selectedContactId, setSelectedContactId] = useState(null);

  // Fetch Contacts
  const fetchContacts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`);
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts || []);
      } else {
        showToast("Failed to fetch contacts", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Cannot connect to server. Ensure backend is running.", "error");
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Helper: Trigger Toast Notification
  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Helper: Open Modal for Add
  const handleOpenAdd = () => {
    setEditingContact(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setRole('');
    setTagsInput('');
    setNotes('');
    setIsFormOpen(true);
  };

  // Helper: Open Modal for Edit
  const handleOpenEdit = (contact) => {
    setEditingContact(contact);
    setFirstName(contact.firstName);
    setLastName(contact.lastName);
    setEmail(contact.email);
    setPhone(contact.phone || '');
    setCompany(contact.company || '');
    setRole(contact.role || '');
    setTagsInput(contact.tags || '');
    setNotes(contact.notes || '');
    setIsFormOpen(true);
  };

  // Handle Form Submit (Add or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email) {
      showToast("First Name, Last Name and Email are required.", "error");
      return;
    }

    const payload = {
      firstName,
      lastName,
      email,
      phone,
      company,
      role,
      tags: tagsInput.trim(),
      notes
    };

    try {
      if (editingContact) {
        // PATCH Update
        const response = await fetch(`${API_BASE_URL}/update_contact/${editingContact.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          showToast(`Successfully updated ${firstName} ${lastName}`);
          setIsFormOpen(false);
          fetchContacts();
        } else {
          const errData = await response.json();
          showToast(errData.message || "Failed to update contact", "error");
        }
      } else {
        // POST Create
        const response = await fetch(`${API_BASE_URL}/create_contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          showToast(`Created contact for ${firstName} ${lastName}`);
          setIsFormOpen(false);
          fetchContacts();
        } else {
          const errData = await response.json();
          showToast(errData.message || "Failed to create contact", "error");
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Server request failed", "error");
    }
  };

  // Handle Delete
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/delete_contact/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        showToast(`Deleted ${name}`);
        if (selectedContactId === id) setSelectedContactId(null);
        fetchContacts();
      } else {
        showToast("Failed to delete contact", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Server request failed", "error");
    }
  };

  // Calculate dynamic list of all tags present in current contacts
  const getUniqueTags = () => {
    const tagsSet = new Set();
    contacts.forEach(c => {
      if (c.tags) {
        c.tags.split(',').forEach(t => {
          const cleanTag = t.trim();
          if (cleanTag) tagsSet.add(cleanTag);
        });
      }
    });
    return ['All', ...Array.from(tagsSet)];
  };

  // Filter & Search Contacts logic
  const filteredContacts = contacts.filter(contact => {
    const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase();
    const emailMatch = contact.email.toLowerCase().includes(searchQuery.toLowerCase());
    const nameMatch = fullName.includes(searchQuery.toLowerCase());
    const companyMatch = (contact.company || '').toLowerCase().includes(searchQuery.toLowerCase());
    const roleMatch = (contact.role || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSearch = nameMatch || emailMatch || companyMatch || roleMatch;

    if (selectedTagFilter === 'All') {
      return matchesSearch;
    } else {
      const tagList = (contact.tags || '').split(',').map(t => t.trim().toLowerCase());
      const matchesTag = tagList.includes(selectedTagFilter.toLowerCase());
      return matchesSearch && matchesTag;
    }
  });

  // Calculate quick stats
  const totalCount = contacts.length;
  const tagCount = getUniqueTags().length - 1; // Subtract "All"
  const corporateCount = contacts.filter(c => c.company).length;
  const profileCompleteness = contacts.length 
    ? Math.round(
        (contacts.reduce((acc, c) => {
          let score = 3; // id, firstName, lastName, email are guaranteed
          if (c.phone) score++;
          if (c.company) score++;
          if (c.role) score++;
          if (c.tags) score++;
          if (c.notes) score++;
          return acc + (score / 8);
        }, 0) / contacts.length) * 100
      )
    : 0;

  // Modern Initial Spheres / Gradients
  const getAvatarGradient = (name = "") => {
    const code = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const angle = code % 360;
    const colors = [
      "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)", // purple
      "linear-gradient(135deg, #22d3ee 0%, #0891b2 100%)", // cyan
      "linear-gradient(135deg, #f472b6 0%, #db2777 100%)", // pink
      "linear-gradient(135deg, #fb7185 0%, #e11d48 100%)", // rose
      "linear-gradient(135deg, #34d399 0%, #059669 100%)", // emerald
      "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)", // amber
    ];
    return colors[code % colors.length];
  };

  // Node styles for Visualizer map
  const getNodeColor = (tagsStr = "") => {
    const tags = tagsStr.toLowerCase();
    if (tags.includes('work') || tags.includes('engineering') || tags.includes('business')) return '#7c3aed'; // Purple
    if (tags.includes('social') || tags.includes('friend') || tags.includes('party')) return '#0891b2'; // Cyan
    if (tags.includes('family') || tags.includes('home')) return '#db2777'; // Pink
    return '#4b5563'; // Gray
  };

  // Render circular network visualization map
  const renderNetworkGraph = () => {
    if (filteredContacts.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon"><Compass size={32} /></div>
          <h4>No Contacts to Visualize</h4>
          <p>Add some contacts or clear your active search query.</p>
        </div>
      );
    }

    const width = 450;
    const height = 450;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.35;
    
    // Position node objects around the circle
    const nodes = filteredContacts.map((c, i) => {
      const angle = (i * 2 * Math.PI) / filteredContacts.length;
      return {
        ...c,
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle)
      };
    });

    // Detect connections (e.g. shared tags or company)
    const connections = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const n1 = nodes[i];
        const n2 = nodes[j];
        
        let shouldConnect = false;
        
        // 1. Shared company connection
        if (n1.company && n2.company && n1.company.toLowerCase() === n2.company.toLowerCase()) {
          shouldConnect = true;
        }
        
        // 2. Shared tags connection
        if (!shouldConnect && n1.tags && n2.tags) {
          const tags1 = n1.tags.split(',').map(t => t.trim().toLowerCase());
          const tags2 = n2.tags.split(',').map(t => t.trim().toLowerCase());
          const shared = tags1.filter(t => tags2.includes(t) && t !== "");
          if (shared.length > 0) shouldConnect = true;
        }

        if (shouldConnect) {
          connections.push({
            id: `${n1.id}-${n2.id}`,
            x1: n1.x,
            y1: n1.y,
            x2: n2.x,
            y2: n2.y,
            highlight: selectedContactId === n1.id || selectedContactId === n2.id
          });
        }
      }
    }

    const selectedContact = filteredContacts.find(c => c.id === selectedContactId);

    return (
      <div className="network-container glass-panel">
        <div className="network-graph-panel">
          <svg className="svg-canvas" viewBox={`0 0 ${width} ${height}`}>
            {/* Connection Paths */}
            {connections.map(conn => (
              <line
                key={conn.id}
                x1={conn.x1}
                y1={conn.y1}
                x2={conn.x2}
                y2={conn.y2}
                stroke={conn.highlight ? 'rgba(170, 59, 255, 0.6)' : 'rgba(255, 255, 255, 0.1)'}
                strokeWidth={conn.highlight ? 2 : 1}
                className="connection-line"
              />
            ))}

            {/* Hub Anchor Center Node */}
            <circle
              cx={cx}
              cy={cy}
              r={12}
              fill="rgba(170, 59, 255, 0.2)"
              stroke="hsl(var(--primary))"
              strokeWidth={1.5}
              className="pulse-anim"
            />
            <line 
              x1={cx} 
              y1={cy} 
              x2={cx + 10} 
              y2={cy + 10} 
              stroke="rgba(170, 59, 255, 0.3)" 
              strokeWidth={0.5} 
            />

            {/* Nodes */}
            {nodes.map(node => {
              const color = getNodeColor(node.tags);
              const isSelected = selectedContactId === node.id;
              const initials = `${node.firstName[0] || ''}${node.lastName[0] || ''}`.toUpperCase();

              return (
                <g 
                  key={node.id} 
                  className={`node ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedContactId(node.id)}
                  style={{ '--glow-color': color }}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    className="node-circle"
                    fill="#151520"
                    stroke={isSelected ? color : 'rgba(255, 255, 255, 0.3)'}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={color}
                    opacity={0.15}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    className="node-label"
                    fill="white"
                    fontSize="10px"
                  >
                    {initials}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 34}
                    fill={isSelected ? 'white' : 'rgba(255,255,255,0.7)'}
                    fontSize="9px"
                    textAnchor="middle"
                    fontWeight={isSelected ? '600' : 'normal'}
                  >
                    {node.firstName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Sidebar Info Panels */}
        <div className="network-sidebar">
          {selectedContact ? (
            <div className="glass-panel preview-card">
              <div className="preview-avatar-row">
                <div 
                  className="avatar-sphere"
                  style={{ background: getAvatarGradient(`${selectedContact.firstName} ${selectedContact.lastName}`) }}
                >
                  {`${selectedContact.firstName[0] || ''}${selectedContact.lastName[0] || ''}`.toUpperCase()}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem' }}>{selectedContact.firstName} {selectedContact.lastName}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>
                    {selectedContact.role ? `${selectedContact.role} at ` : ''}{selectedContact.company || 'Individual Profile'}
                  </p>
                </div>
              </div>

              <div className="preview-details">
                <div className="preview-field">
                  <span className="preview-field-label">Email</span>
                  <span className="preview-field-value">{selectedContact.email}</span>
                </div>

                {selectedContact.phone && (
                  <div className="preview-field">
                    <span className="preview-field-label">Phone</span>
                    <span className="preview-field-value">{selectedContact.phone}</span>
                  </div>
                )}

                {selectedContact.tags && (
                  <div className="preview-field">
                    <span className="preview-field-label">Relationships</span>
                    <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                      {selectedContact.tags.split(',').map((t, idx) => (
                        <span key={idx} className={`tag-badge ${t.trim().toLowerCase()}`}>
                          {t.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedContact.notes && (
                  <div className="preview-field" style={{ marginTop: '0.5rem' }}>
                    <span className="preview-field-label">System Biography</span>
                    <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontStyle: 'italic', lineHeight: 1.4 }}>
                      "{selectedContact.notes}"
                    </p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem' }}>
                  <button 
                    className="btn-primary" 
                    style={{ flex: 1, padding: '0.5rem', justifyContent: 'center' }}
                    onClick={() => handleOpenEdit(selectedContact)}
                  >
                    <Edit3 size={15} /> Edit
                  </button>
                  <button 
                    className="btn-icon delete" 
                    style={{ height: '38px', width: '38px' }}
                    onClick={() => handleDelete(selectedContact.id, `${selectedContact.firstName} ${selectedContact.lastName}`)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="network-instructions glass-panel">
              <Compass size={24} style={{ color: 'hsl(var(--primary))', marginBottom: '0.5rem' }} />
              <h4 style={{ color: 'white', marginBottom: '0.25rem' }}>Visual Relationship Network</h4>
              <p>Click on any contact node inside the circular matrix to view relationship connections, complete communications info, and manage records.</p>
              <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'hsl(var(--text-muted))', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                Nodes that work at the same company or share common tags are electrically wired together on the map.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Helper: inject pre-defined tag pill from suggestions
  const handleTagSuggestionClick = (selectedTagVal) => {
    const currentTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    if (currentTags.includes(selectedTagVal)) {
      // Remove
      setTagsInput(currentTags.filter(t => t !== selectedTagVal).join(', '));
    } else {
      // Add
      setTagsInput([...currentTags, selectedTagVal].join(', '));
    }
  };

  return (
    <div className="dashboard-container">
      {/* Toast Notification Deck */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Glass Navbar */}
      <nav className="navbar">
        <div className="logo-section">
          <Users className="logo-icon float-anim" size={28} />
          <h1>NEXUS<span className="gradient-text">.CONTACTS</span></h1>
        </div>
        <div className="nav-actions">
          <button className="btn-primary glow-hover" onClick={handleOpenAdd}>
            <UserPlus size={16} /> Add Contact
          </button>
        </div>
      </nav>

      {/* Aggregate Stats Board */}
      <section className="stats-panel">
        <div className="stat-card glass-panel cyan">
          <span className="stat-label">Total Node Registry</span>
          <span className="stat-value">{totalCount}</span>
          <span className="stat-desc">Active dynamic records</span>
        </div>
        <div className="stat-card glass-panel pink">
          <span className="stat-label">Unique Connections</span>
          <span className="stat-value">{tagCount}</span>
          <span className="stat-desc">Distinct tag groups</span>
        </div>
        <div className="stat-card glass-panel">
          <span className="stat-label">Corporate Accounts</span>
          <span className="stat-value">{corporateCount}</span>
          <span className="stat-desc">Affiliated with organizations</span>
        </div>
        <div className="stat-card glass-panel green">
          <span className="stat-label">Profile Completeness</span>
          <span className="stat-value">{profileCompleteness}%</span>
          <span className="stat-desc">Average integrity score</span>
        </div>
      </section>

      {/* Filtering Toolbar */}
      <section className="glass-panel" style={{ padding: '1.25rem' }}>
        <div className="controls-bar">
          {/* Grid / Graph Toggles */}
          <div className="tab-group">
            <button 
              className={`tab-btn ${activeTab === 'grid' ? 'active' : ''}`}
              onClick={() => setActiveTab('grid')}
            >
              <Grid size={16} /> Matrix Grid
            </button>
            <button 
              className={`tab-btn ${activeTab === 'network' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('network');
                setSelectedContactId(null);
              }}
            >
              <Compass size={16} /> Relationship Map
            </button>
          </div>

          {/* Search bar & Tag selection */}
          <div className="filter-actions">
            <div className="search-wrapper">
              <Search className="search-icon" size={16} />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search by name, organization, tags..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="tag-filters-container">
              {getUniqueTags().map((tag, idx) => (
                <button
                  key={idx}
                  className={`filter-tag-btn ${selectedTagFilter === tag ? 'selected' : ''}`}
                  onClick={() => setSelectedTagFilter(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Dashboard Display */}
      {activeTab === 'grid' ? (
        filteredContacts.length > 0 ? (
          <div className="contacts-grid">
            {filteredContacts.map(contact => {
              const fullName = `${contact.firstName} ${contact.lastName}`;
              const initials = `${contact.firstName[0] || ''}${contact.lastName[0] || ''}`.toUpperCase();

              return (
                <div key={contact.id} className="contact-card glass-panel glow-hover">
                  <div>
                    {/* Header */}
                    <div className="card-header">
                      <div 
                        className="avatar-sphere"
                        style={{ background: getAvatarGradient(fullName) }}
                      >
                        {initials}
                      </div>
                      <div className="contact-info">
                        <span className="contact-name">{fullName}</span>
                        <span className="contact-role">
                          {contact.role ? `${contact.role}` : ''}
                          {contact.role && contact.company ? ' at ' : ''}
                          {contact.company ? `${contact.company}` : (!contact.role ? 'Individual Profile' : '')}
                        </span>
                      </div>
                    </div>

                    {/* Body Info */}
                    <div className="card-body" style={{ marginTop: '1rem' }}>
                      <div className="detail-row">
                        <Mail size={14} />
                        <span className="detail-text" title={contact.email}>{contact.email}</span>
                      </div>

                      {contact.phone && (
                        <div className="detail-row">
                          <Phone size={14} />
                          <span className="detail-text">{contact.phone}</span>
                        </div>
                      )}

                      {contact.notes && (
                        <p className="card-notes" title={contact.notes}>
                          {contact.notes}
                        </p>
                      )}

                      {/* Tags row */}
                      {contact.tags && (
                        <div className="card-tags">
                          {contact.tags.split(',').map((t, idx) => {
                            const cleanT = t.trim();
                            if (!cleanT) return null;
                            return (
                              <span key={idx} className={`tag-badge ${cleanT.toLowerCase()}`}>
                                {cleanT}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="card-footer">
                    <button 
                      className="btn-icon" 
                      onClick={() => handleOpenEdit(contact)}
                      title="Edit Record"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button 
                      className="btn-icon delete" 
                      onClick={() => handleDelete(contact.id, fullName)}
                      title="Delete Record"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel empty-state" style={{ minHeight: '300px' }}>
            <div className="empty-icon"><Users size={32} /></div>
            <h3>No Nexus Contacts</h3>
            <p>We found no contacts matching your filters. Click "Add Contact" above to start building your relationship network!</p>
          </div>
        )
      ) : (
        renderNetworkGraph()
      )}

      {/* Slide-over Overlay Form Modal */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingContact ? 'Edit Profile' : 'Synthesize Profile'}</h2>
              <button className="btn-icon" onClick={() => setIsFormOpen(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-body">
                {/* Names */}
                <div className="form-group-row">
                  <div className="form-group">
                    <label>First Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={firstName} 
                      onChange={e => setFirstName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={lastName} 
                      onChange={e => setLastName(e.target.value)} 
                      required 
                    />
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="form-group-row">
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      value={email} 
                      onChange={e => setEmail(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={phone} 
                      onChange={e => setPhone(e.target.value)} 
                    />
                  </div>
                </div>

                {/* Corporate Details */}
                <div className="form-group-row">
                  <div className="form-group">
                    <label>Company / Organization</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={company} 
                      onChange={e => setCompany(e.target.value)} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Professional Role</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={role} 
                      onChange={e => setRole(e.target.value)} 
                    />
                  </div>
                </div>

                {/* Tag management */}
                <div className="form-group tags-input-area">
                  <label>Relationship Tagging (comma separated)</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Work, Tech, Friend, Family"
                    value={tagsInput} 
                    onChange={e => setTagsInput(e.target.value)} 
                  />
                  <div className="tags-suggestions">
                    {['Work', 'Social', 'Family', 'Tech', 'Design', 'Close Friend'].map((suggested, idx) => {
                      const isActive = tagsInput.split(',').map(t => t.trim().toLowerCase()).includes(suggested.toLowerCase());
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`tag-select-btn ${isActive ? 'active' : ''}`}
                          onClick={() => handleTagSuggestionClick(suggested)}
                        >
                          + {suggested}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Notes */}
                <div className="form-group">
                  <label>System Biography / Notes</label>
                  <textarea 
                    className="form-control" 
                    placeholder="Input detailed context notes..."
                    value={notes} 
                    onChange={e => setNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingContact ? 'Commit Changes' : 'Initialize Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
