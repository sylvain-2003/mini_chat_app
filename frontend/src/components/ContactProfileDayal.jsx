import React, { useState } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  BadgeCheck,
  Building2,
  MessageSquare,
  Phone,
  Video,
  Mail,
  IdCard,
  AtSign,
  Copy,
  Check,
  Hash,
  Clock,
  FolderKanban,
  FileText,
  Images,
  FileSpreadsheet,
  Download,
  ChevronDown,
  ChevronUp,
  Link2,
  Network,
  ExternalLink,
  Lock,
  BarChart3,
  ChevronRight
} from 'lucide-react';
import '../index.css';

const DEFAULT_USER_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDEIRIb1JVv2Z-hG7YujIFb2h0gGoxGDff0dBrXi9L8ban2dBonepMLqJamupO2qwHgNlq86jW8ZwGtXnXID-Gz3TVVoHmHb7nymJCZyca6eexqpDyXlvouzjhbW6cUutGU2IjXB9HqeK92WBzFOepe0AHYg3H6uYZzB4cGlkI2ae_1jHpJ1ovbMZ3bipqDXLFM9zU6NJb45dOBcnavReVOthhGZpqBlNL8LpmpbzY';

const DEFAULT_CONTACT_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAPtVOv8lS4-viz2tkYNW6XB6Er2PWQ6xlV6wc3sEkozJm8gPdnF26ZJEX4xBSsoL156Uqfnn4BweSHzUFc-jjnZTcQRUh5Mtk6lSS4onVmJdiiEh6B_u9ma38TXC-XAgqYC0pyBOSFeD_K2RQdTPzCWv6ErWqHZ5wFZ0-lh0pDTqXVeJhsY4sqM_4MqXxP2k4dVBftCx-Gc1tnsCtjasr3MTUedGU2cS7JgVQSQxQ';

const ContactProfileDayal = ({
  currentUser,
  contact,
  onBack,
  onStartChat,
  onRequireRegister,
}) => {
  const isSubscribed = Boolean(currentUser);

  const displayName = contact?.title || contact?.name || 'Nouveau contact';
  const displayRole = contact?.role || contact?.badge || 'Collaborateur Dayal';

  const profile = {
    id: contact?.id || null,
    name: displayName,
    title: displayName,
    role: displayRole,
    badge: displayRole,
    department: contact?.department || 'Dayal Entreprises',
    email: contact?.email || '',
    extension: contact?.extension || '',
    timezone: contact?.timezone || 'UTC',
    online: contact?.online ?? true,
    type: contact?.type || 'direct',
    avatar: contact?.avatar || DEFAULT_CONTACT_AVATAR,
  };

  const [activeTab, setActiveTab] = useState('docs'); // 'docs' | 'media'
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showAllDocs, setShowAllDocs] = useState(false);

  const docsList = Array.isArray(contact?.documents) ? contact.documents : [];
  const mediaList = Array.isArray(contact?.media) ? contact.media : [];
  const linksList = Array.isArray(contact?.links) ? contact.links : [];
  const commonChannels = Array.isArray(contact?.commonChannels)
    ? contact.commonChannels
    : [];

  const totalSharedCount = docsList.length + mediaList.length + linksList.length;
  const visibleDocs = showAllDocs ? docsList : docsList.slice(0, 3);

  const handleCopyEmail = () => {
    if (!profile.email) return;
    navigator.clipboard?.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const renderDocIcon = (iconType) => {
    if (iconType === 'pdf') {
      return (
        <div className="file-badge pdf">
          <FileText size={20} />
        </div>
      );
    }
    if (iconType === 'excel') {
      return (
        <div className="file-badge excel">
          <FileSpreadsheet size={20} />
        </div>
      );
    }
    return (
      <div className="file-badge word">
        <FileText size={20} />
      </div>
    );
  };

  if (!isSubscribed) {
    return (
      <div className="contact-page-wrapper">
        <div className="contact-mobile-container">
          <header className="contact-topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="topbar-icon-btn"
                aria-label="Retour"
                onClick={onBack}
              >
                <ArrowLeft size={22} />
              </button>
              <span className="topbar-brand">Dayal</span>
              <h1 className="topbar-title">Fiche Contact</h1>
            </div>
          </header>

          <main className="contact-scroll-content">
            <div className="locked-contacts-box">
              <p className="locked-contacts-title">Inscription requise</p>
              <p className="locked-contacts-desc">
                Veuillez vous inscrire pour consulter les fiches contacts.
              </p>
              <button
                type="button"
                className="locked-register-btn"
                onClick={() => onRequireRegister && onRequireRegister()}
              >
                S&apos;inscrire maintenant
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-page-wrapper">
      <div className="contact-mobile-container">
        {/* 1. Barre supérieure */}
        <header className="contact-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-icon-btn"
              aria-label="Retour"
              onClick={onBack}
            >
              <ArrowLeft size={22} />
            </button>
            <span className="topbar-brand">Dayal</span>
            <h1 className="topbar-title">Fiche Contact</h1>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="topbar-icon-btn"
              aria-label="Options"
            >
              <MoreVertical size={20} />
            </button>
            <img
              src={currentUser?.avatar || DEFAULT_USER_AVATAR}
              alt="Profil"
              className="topbar-mini-avatar"
            />
          </div>
        </header>

        {/* 2. Contenu principal */}
        <main className="contact-scroll-content">
          {/* En-tête du profil */}
          <section className="profile-hero">
            <div className="ambient-glow"></div>

            <div className="hero-avatar-box">
              <div className="hero-avatar-ring">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="hero-avatar-img"
                />
              </div>
              {profile.online && (
                <span className="hero-online-indicator" title="En ligne">
                  <span className="hero-ping"></span>
                  <span className="hero-dot"></span>
                </span>
              )}
            </div>

            <div className="hero-name-row">
              <h2 className="hero-name">{profile.name}</h2>
              <BadgeCheck size={19} className="verified-icon" />
            </div>

            <p className="hero-role">{profile.role}</p>

            <div className="hero-org-pill">
              <Building2 size={14} />
              <span>{profile.department}</span>
            </div>

            {/* Boutons d'action rapide */}
            <div className="quick-actions-grid">
              <button
                type="button"
                className="quick-action-btn"
                onClick={() => onStartChat && onStartChat(profile)}
              >
                <div className="quick-icon-circle primary">
                  <MessageSquare size={19} />
                </div>
                <span>Message</span>
              </button>

              <button type="button" className="quick-action-btn">
                <div className="quick-icon-circle">
                  <Phone size={19} />
                </div>
                <span>Appel</span>
              </button>

              <button type="button" className="quick-action-btn">
                <div className="quick-icon-circle">
                  <Video size={19} />
                </div>
                <span>Visio</span>
              </button>

              {profile.email ? (
                <a
                  href={`mailto:${profile.email}`}
                  className="quick-action-btn link-reset"
                >
                  <div className="quick-icon-circle">
                    <Mail size={19} />
                  </div>
                  <span>E-mail</span>
                </a>
              ) : (
                <button type="button" className="quick-action-btn" disabled>
                  <div className="quick-icon-circle">
                    <Mail size={19} />
                  </div>
                  <span>E-mail</span>
                </button>
              )}
            </div>
          </section>

          {/* Carte Coordonnées Professionnelles */}
          <section className="info-card">
            <div className="info-card-header">
              <h3 className="info-card-title">
                <IdCard size={19} className="title-icon" />
                <span>Coordonnées Professionnelles</span>
              </h3>
              <span className="active-status-pill">ACTIF</span>
            </div>

            <div className="coord-list">
              <div className="coord-row">
                <div className="coord-left">
                  <div className="coord-icon-box">
                    <AtSign size={16} />
                  </div>
                  <div className="coord-texts">
                    <span className="coord-label">E-mail d&apos;entreprise</span>
                    <span className="coord-value">
                      {profile.email || 'Non renseigné'}
                    </span>
                  </div>
                </div>

                {profile.email && (
                  <button
                    type="button"
                    className="copy-btn"
                    aria-label="Copier l'email"
                    onClick={handleCopyEmail}
                  >
                    {copiedEmail ? <Check size={17} /> : <Copy size={17} />}
                  </button>
                )}
              </div>

              <div className="coord-two-cols">
                <div className="coord-row compact">
                  <div className="coord-icon-box">
                    <Hash size={16} />
                  </div>
                  <div className="coord-texts">
                    <span className="coord-label">Ligne interne</span>
                    <span className="coord-value mono">
                      {profile.extension || '—'}
                    </span>
                  </div>
                </div>

                <div className="coord-row compact">
                  <div className="coord-icon-box">
                    <Clock size={16} />
                  </div>
                  <div className="coord-texts">
                    <span className="coord-label">Fuseau horaire</span>
                    <span className="coord-value">{profile.timezone}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section Éléments Partagés */}
          <section className="info-card">
            <div className="info-card-header">
              <h3 className="info-card-title">
                <FolderKanban size={19} className="title-icon" />
                <span>Éléments Partagés</span>
              </h3>
              <span className="shared-count">
                {totalSharedCount}{' '}
                {totalSharedCount > 1 ? 'éléments' : 'élément'}
              </span>
            </div>

            <div className="shared-tabs">
              <button
                type="button"
                className={`shared-tab-btn ${activeTab === 'docs' ? 'active' : ''}`}
                onClick={() => setActiveTab('docs')}
              >
                <FileText size={15} />
                <span>Documents ({docsList.length})</span>
              </button>

              <button
                type="button"
                className={`shared-tab-btn ${activeTab === 'media' ? 'active' : ''}`}
                onClick={() => setActiveTab('media')}
              >
                <Images size={15} />
                <span>Médias &amp; Liens ({mediaList.length + linksList.length})</span>
              </button>
            </div>

            {activeTab === 'docs' ? (
              <div className="docs-list">
                {visibleDocs.length === 0 ? (
                  <p className="empty-section-hint">
                    Aucun document partagé pour le moment.
                  </p>
                ) : (
                  <>
                    {visibleDocs.map((doc) => (
                      <div key={doc.id} className="doc-item">
                        <div className="doc-left">
                          {renderDocIcon(doc.iconType)}
                          <div className="doc-texts">
                            <span className="doc-name">{doc.name}</span>
                            <div className="doc-meta-row">
                              <span>{doc.meta}</span>
                              {doc.tag && (
                                <span className={`doc-tag ${doc.tagType || 'signed'}`}>
                                  {doc.tag}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="doc-download-btn"
                          aria-label={`Télécharger ${doc.name}`}
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    ))}

                    {docsList.length > 3 && (
                      <button
                        type="button"
                        className="expand-docs-btn"
                        onClick={() => setShowAllDocs(!showAllDocs)}
                      >
                        <span>
                          {showAllDocs
                            ? 'Réduire la liste'
                            : `Afficher les ${docsList.length - 3} autres fichiers`}
                        </span>
                        {showAllDocs ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="media-tab-content">
                {mediaList.length === 0 && linksList.length === 0 ? (
                  <p className="empty-section-hint">
                    Aucun média ou lien partagé pour le moment.
                  </p>
                ) : (
                  <>
                    {mediaList.length > 0 && (
                      <div className="media-grid">
                        {mediaList.map((item, idx) => (
                          <div key={item.id || idx} className="media-thumb">
                            <img
                              src={item.url || item}
                              alt={item.alt || `Média ${idx + 1}`}
                            />
                          </div>
                        ))}
                        {linksList.length > 0 && (
                          <div className="media-links-box">
                            <Link2 size={22} className="title-icon" />
                            <span>{linksList.length} Liens Web</span>
                          </div>
                        )}
                      </div>
                    )}

                    {linksList.map((lnk, idx) => (
                      <div key={lnk.id || idx} className="shared-link-card">
                        <div className="doc-left">
                          <div className="link-icon-box">
                            <Network size={18} />
                          </div>
                          <div className="doc-texts">
                            <span className="doc-name">{lnk.url || lnk}</span>
                            {lnk.label && (
                              <span className="doc-meta-row">{lnk.label}</span>
                            )}
                          </div>
                        </div>
                        <a
                          href={lnk.url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="external-link-btn"
                          aria-label="Ouvrir le lien"
                        >
                          <ExternalLink size={17} />
                        </a>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </section>

          {/* Canaux en Commun */}
          <section className="info-card">
            <div className="info-card-header">
              <h3 className="info-card-title">
                <Hash size={19} className="title-icon" />
                <span>Canaux en Commun</span>
              </h3>
              <span className="spaces-badge">{commonChannels.length} Espaces</span>
            </div>

            <div className="channels-list">
              {commonChannels.length === 0 ? (
                <p className="empty-section-hint">
                  Aucun canal en commun pour le moment.
                </p>
              ) : (
                commonChannels.map((ch) => (
                  <div key={ch.id} className="channel-row">
                    <div className="channel-left">
                      <div className="channel-icon-circle">
                        {ch.icon === 'lock' && <Lock size={17} />}
                        {ch.icon === 'stats' && <BarChart3 size={17} />}
                        {(!ch.icon || ch.icon === 'hub') && <Network size={17} />}
                      </div>
                      <div className="channel-texts">
                        <span className="channel-name">{ch.name}</span>
                        <span className="channel-members">{ch.members}</span>
                      </div>
                    </div>
                    <ChevronRight size={19} className="chevron-muted" />
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Badge Sécurité */}
          <footer className="security-footer-badge">
            <Lock size={15} className="security-lock-icon" />
            <span>
              Échanges chiffrés de bout en bout • Dayal Enterprise Shield
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default ContactProfileDayal;