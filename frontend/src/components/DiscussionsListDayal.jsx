import React, { useState, useEffect } from 'react';
import {
  Search,
  Hash,
  MessageSquare,
  Users,
  Settings,
  Plus,
  UserPlus,
  Lock
} from 'lucide-react';
import ChatRoomDayal from './ChatRoomDayal';
import ContactProfileDayal from './ContactProfileDayal';
import '../index.css';

const DiscussionsListDayal = ({
  currentUser,
  contacts = [],
  conversations = [],
  selectedConversationId = null,
  onSelectConversation,
  onOpenContact,
  onSendMessage,
  onNewDiscussion,
  onRequireRegister,
  onLogout,
  onProfilePhotoChange
}) => {
  const isSubscribed = Boolean(currentUser);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'unread' | 'teams' | 'direct'
  const [activeBottomTab, setActiveBottomTab] = useState('discussions'); // 'discussions' | 'channels' | 'contacts' | 'settings'
  const [desktopChatItem, setDesktopChatItem] = useState(null);
  const [showContactProfile, setShowContactProfile] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  useEffect(() => {
    if (!isSubscribed) {
      setSearchQuery('');
      setActiveFilter('all');
      setActiveBottomTab('discussions');
      setDesktopChatItem(null);
    }
  }, [isSubscribed]);

  // Aucun contact ni discussion tant que l'utilisateur n'est pas inscrit
  const visibleContacts = isSubscribed ? contacts : [];
  const visibleConversations = isSubscribed ? conversations : [];

  const totalUnreadCount = visibleConversations.reduce(
    (sum, item) => sum + (item.unreadCount || 0),
    0
  );

  const filteredConversations = visibleConversations.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.title || '').toLowerCase().includes(q) ||
      (item.preview || '').toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeBottomTab === 'channels') {
      return item.type === 'channel' || item.category === 'teams';
    }
    if (activeBottomTab === 'contacts') {
      return item.type !== 'channel' && item.category !== 'teams';
    }

    if (activeFilter === 'unread') return (item.unreadCount || 0) > 0;
    if (activeFilter === 'teams') return item.category === 'teams';
    if (activeFilter === 'direct') return item.category === 'direct';
    return true;
  });

  const handleItemClick = (item) => {
    if (!isSubscribed) {
      onRequireRegister && onRequireRegister();
      return;
    }

    if (window.innerWidth >= 900) {
      setDesktopChatItem(item);
      if (onSelectConversation) {
        onSelectConversation(item, { stayOnSplitView: true });
      }
      return;
    }

    if (onSelectConversation) {
      onSelectConversation(item);
    }
  };

  const currentDesktopConversation =
    visibleConversations.find(
      (c) => Number(c.id) === Number(selectedConversationId)
    ) ||
    desktopChatItem ||
    null;

  return (
    <div className="inbox-page-wrapper wa-layout">
      <div className="inbox-mobile-container wa-sidebar">
        {/* 1. En-tête supérieur */}
        <header className="inbox-header">
          <div className="header-brand">
            <div className="brand-wordmark">
              <span className="brand-main">Dayal</span>
              <span className="brand-sub">DISCUSSIONS</span>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="header-icon-btn"
              aria-label="Recherche rapide"
              disabled={!isSubscribed}
              onClick={() => document.getElementById('inbox-search-input')?.focus()}
            >
              <Search size={20} />
            </button>

            {isSubscribed ? (
              <button
                type="button"
                className="header-icon-btn"
                onClick={onLogout}
                title="Déconnexion"
              >
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Quitter</span>
              </button>
            ) : (
              <button
                type="button"
                className="header-icon-btn"
                onClick={onRequireRegister}
                title="S'inscrire"
              >
                <UserPlus size={20} />
              </button>
            )}
          </div>
        </header>

        {/* 2. Recherche et filtres */}
        <section className="inbox-controls">
          <div className="search-input-box">
            <Search size={18} className="search-icon" />
            <input
              id="inbox-search-input"
              type="text"
              placeholder="Rechercher un contact ou une discussion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={!isSubscribed}
            />
          </div>

          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              <span>Tous</span>
              <span className="pill-count">{visibleConversations.length}</span>
            </button>

            <button
              type="button"
              className={`filter-pill ${activeFilter === 'unread' ? 'active' : ''}`}
              onClick={() => setActiveFilter('unread')}
            >
              <span>Non lus</span>
              {totalUnreadCount > 0 && <span className="unread-dot"></span>}
            </button>

            <button
              type="button"
              className={`filter-pill ${activeFilter === 'teams' ? 'active' : ''}`}
              onClick={() => setActiveFilter('teams')}
            >
              <span>Équipes</span>
            </button>

            <button
              type="button"
              className={`filter-pill ${activeFilter === 'direct' ? 'active' : ''}`}
              onClick={() => setActiveFilter('direct')}
            >
              <span>Directs</span>
            </button>
          </div>
        </section>

        {/* 3. Zone centrale */}
        <main className="inbox-scroll-content">
          {!isSubscribed ? (
            <div className="locked-contacts-box">
              <p className="locked-contacts-title">Inscription requise</p>
              <p className="locked-contacts-desc">
                Aucun contact n&apos;existe ni ne s&apos;affiche avant votre inscription.
              </p>
              <button
                type="button"
                className="locked-register-btn"
                onClick={() => onRequireRegister && onRequireRegister()}
              >
                S&apos;inscrire maintenant
              </button>
            </div>
          ) : activeBottomTab === 'settings' ? (
            <div className="locked-contacts-box">
              <input
                type="file"
                accept="image/*"
                id="profile-photo-input"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;

                  setPhotoPreview(URL.createObjectURL(file));

                  if (typeof onProfilePhotoChange === 'function') {
                    await onProfilePhotoChange(file);
                  }

                  e.target.value = '';
                }}
              />

              <img
                src={
                  photoPreview ||
                  (currentUser?.photo
                    ? `https://mini-chat-app-koi7.onrender.com${currentUser.photo}`
                    : 'https://placehold.co/100x100?text=Photo')
                }
                alt="Photo de profil"
                style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  marginBottom: '15px'
                }}
              />

              <button
                type="button"
                className="locked-register-btn"
                onClick={() => document.getElementById('profile-photo-input')?.click()}
              >
                Changer ma photo
              </button>
              <p className="locked-contacts-title">Compte abonné actif</p>
              <p className="locked-contacts-desc">
                Connecté en tant que{' '}
                <strong>{currentUser?.name || currentUser?.email || 'Abonné Dayal'}</strong>.
              </p>
              <button
                type="button"
                className="locked-register-btn"
                onClick={onLogout}
              >
                Se déconnecter
              </button>
            </div>
          ) : visibleContacts.length === 0 && filteredConversations.length === 0 ? (
            <div className="locked-contacts-box">
              <p className="locked-contacts-title">Aucun contact pour le moment</p>
              <p className="locked-contacts-desc">
                Votre répertoire est vide. Cliquez sur « Nouvelle discussion » pour ajouter un contact et démarrer un échange.
              </p>
            </div>
          ) : (
            <>
              {visibleContacts.length > 0 && activeBottomTab === 'contacts' && (
                <section className="live-section">
                  <div className="section-heading-row">
                    <span className="live-label">
                      <span className="live-dot"></span>
                      Contacts
                    </span>
                    <span className="live-count">{visibleContacts.length}</span>
                  </div>

                  <div className="live-members-row">
                    {visibleContacts.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        className="live-member-card"
                        onClick={() => handleItemClick(member)}
                      >
                        <span className="live-member-name">{member.name}</span>
                        <span className="live-member-role">{member.role || 'Contact'}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {filteredConversations.length > 0 && activeBottomTab === 'discussions' && (
                <section className="recent-section">
                  <div className="section-heading-row">
                    <span className="recent-label">DISCUSSIONS</span>
                    <span className="sync-label">Synchronisé</span>
                  </div>

                  <div className="conversations-list">
                    {filteredConversations.map((conv) => {
                      const isSelected = currentDesktopConversation?.id === conv.id;
                      return (
                        <div
                          key={conv.id}
                          role="button"
                          tabIndex={0}
                          className={`conversation-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleItemClick(conv)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleItemClick(conv);
                            }
                          }}
                        >
                          <div className="conv-body">
                            <div className="conv-top-row">
                              <span className="conv-title">{conv.title}</span>
                              <span className="conv-time">{conv.timeAgo || ''}</span>
                            </div>
                            <div className="conv-bottom-row">
                              <p className="conv-preview">{conv.preview || ''}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </main>

        {/* 4. Bouton flottant Nouvelle discussion */}
        <button
          type="button"
          className="fab-new-discussion"
          onClick={() => onNewDiscussion && onNewDiscussion()}
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Nouvelle discussion</span>
        </button>

        {/* 5. Barre de navigation inférieure */}
        <nav className="inbox-bottom-nav">
          <button
            type="button"
            className={`bottom-nav-item ${activeBottomTab === 'discussions' ? 'active' : ''}`}
            onClick={() => setActiveBottomTab('discussions')}
          >
            <MessageSquare size={20} />
            <span>Discussions</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${activeBottomTab === 'channels' ? 'active' : ''}`}
            onClick={() => setActiveBottomTab('channels')}
          >
            <Hash size={20} />
            <span>Canaux</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${activeBottomTab === 'contacts' ? 'active' : ''}`}
            onClick={() => setActiveBottomTab('contacts')}
          >
            <Users size={20} />
            <span>Contacts</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${activeBottomTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveBottomTab('settings')}
          >
            <Settings size={20} />
            <span>Paramètres</span>
          </button>
        </nav>
      </div>

      {/* Panneau droit desktop : affiche ChatRoomDayal dès qu'une discussion est active */}
      <aside className="wa-desktop-main-panel">
        {showContactProfile ? (
          <ContactProfileDayal
            currentUser={currentUser}
            contact={desktopChatItem}
            onBack={() => setShowContactProfile(false)}
            onStartChat={() => setShowContactProfile(false)}
          />
        ) : isSubscribed && currentDesktopConversation ? (
          <div className="wa-desktop-chat-slot">
            <ChatRoomDayal
              currentUser={currentUser}
              conversation={{
                ...currentDesktopConversation,
                messages: currentDesktopConversation?.messages || []
              }}
              onBack={() => setDesktopChatItem(null)}
              onOpenContact={() => setShowContactProfile(true)}
              onSendMessage={onSendMessage}
            />
          </div>
        ) : (
          <div className="wa-empty-state">
            <div className="wa-brand-badge">Dayal Web</div>
            <h2>Messagerie Dayal Entreprises</h2>
            <p>
              Sélectionnez une discussion à gauche ou cliquez sur <strong>Nouvelle discussion</strong> pour démarrer un échange.
            </p>
            <div className="wa-encryption-note">
              <Lock size={10} />
              <span>Vos échanges sont protégés par chiffrement de bout en bout</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default DiscussionsListDayal;