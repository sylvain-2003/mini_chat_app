import React, { useState } from 'react';
import { ArrowLeft, UserPlus, Hash, AlertCircle } from 'lucide-react';
import '../index.css';

const NewDiscussionDayal = ({
  currentUser,
  onBack,
  onCreateContactAndChat,
  onRequireRegister,
}) => {
  const isSubscribed = Boolean(currentUser);

  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [mode, setMode] = useState('direct'); // 'direct' | 'channel'
  const [errorMsg, setErrorMsg] = useState('');

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSubscribed) {
      onRequireRegister && onRequireRegister();
      return;
    }

    const cleanName = contactName.trim();
    if (!cleanName) {
      setErrorMsg(
        mode === 'channel'
          ? 'Veuillez saisir le nom du canal.'
          : 'Veuillez saisir le nom du contact.'
      );
      return;
    }

    const cleanEmail = contactEmail.trim().toLowerCase();
    if (
      mode === 'direct' &&
      cleanEmail &&
      !cleanEmail.endsWith('@dayal-entreprises.com')
    ) {
      setErrorMsg(
        "L'adresse e-mail doit se terminer par @dayal-entreprises.com."
      );
      return;
    }

    const formattedTitle =
      mode === 'channel'
        ? cleanName.startsWith('#')
          ? cleanName
          : `#${cleanName.replace(/\s+/g, '-')}`
        : cleanName;

    const cleanRole =
      contactRole.trim() || (mode === 'channel' ? 'Canal' : 'Nouveau contact');

    const newContact = {
      id: `contact-${Date.now()}`,
      name: formattedTitle,
      title: formattedTitle,
      role: cleanRole,
      badge: cleanRole,
      email: mode === 'direct' ? cleanEmail : '',
      type: mode,
      category: mode === 'channel' ? 'teams' : 'direct',
      online: true,
      isFirstContact: true,
      messages: [],
    };

    if (onCreateContactAndChat) {
      onCreateContactAndChat(newContact);
    }
  };

  return (
    <div className="new-chat-page-wrapper">
      <div className="new-chat-mobile-container">
        <header className="new-chat-header">
          <button
            type="button"
            className="new-chat-back-btn"
            onClick={onBack}
            aria-label="Retour"
          >
            <ArrowLeft size={22} />
          </button>
          <div className="new-chat-header-texts">
            <h1>Nouvelle discussion</h1>
            <span>Ajouter un contact et démarrer</span>
          </div>
        </header>

        <main className="new-chat-list-area">
          {!isSubscribed ? (
            <div className="locked-contacts-box">
              <p className="locked-contacts-title">Inscription requise</p>
              <p className="locked-contacts-desc">
                Vous devez être inscrit pour créer un contact ou ouvrir une discussion.
              </p>
              <button
                type="button"
                className="locked-register-btn"
                onClick={() => onRequireRegister && onRequireRegister()}
              >
                S&apos;inscrire maintenant
              </button>
            </div>
          ) : (
            <>
              <div className="new-chat-filters" style={{ marginBottom: '16px' }}>
                <button
                  type="button"
                  className={`nc-pill ${mode === 'direct' ? 'active' : ''}`}
                  onClick={() => handleModeChange('direct')}
                >
                  Contact direct
                </button>
                <button
                  type="button"
                  className={`nc-pill ${mode === 'channel' ? 'active' : ''}`}
                  onClick={() => handleModeChange('channel')}
                >
                  Canal
                </button>
              </div>

              {errorMsg && (
                <div className="form-alert error" role="alert">
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="colleagues-list"
                style={{ gap: '14px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label
                    htmlFor="new-contact-name"
                    style={{ fontSize: '12.5px', fontWeight: 600 }}
                  >
                    {mode === 'channel' ? 'Nom du canal *' : 'Nom du contact *'}
                  </label>
                  <input
                    id="new-contact-name"
                    type="text"
                    placeholder={
                      mode === 'channel'
                        ? 'Ex. : Projet-Alpha'
                        : 'Ex. : Gertude VOLLEY'
                    }
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                    style={{
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13.5px',
                    }}
                  />
                </div>

                {mode === 'direct' && (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label
                        htmlFor="new-contact-role"
                        style={{ fontSize: '12.5px', fontWeight: 600 }}
                      >
                        Poste / Service
                      </label>
                      <input
                        id="new-contact-role"
                        type="text"
                        placeholder="Ex. : Chef de projet"
                        value={contactRole}
                        onChange={(e) => setContactRole(e.target.value)}
                        style={{
                          padding: '11px 14px',
                          borderRadius: '12px',
                          border: '1px solid #d8cbe1',
                          fontSize: '13.5px',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label
                        htmlFor="new-contact-email"
                        style={{ fontSize: '12.5px', fontWeight: 600 }}
                      >
                        E-mail professionnel
                      </label>
                      <input
                        id="new-contact-email"
                        type="email"
                        placeholder="prenom.nom@dayal-entreprises.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        style={{
                          padding: '11px 14px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          fontSize: '13.5px',
                        }}
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  style={{
                    marginTop: '8px',
                    backgroundColor: '#8c0aa7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    fontSize: '14px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                  }}
                >
                  {mode === 'channel' ? <Hash size={18} /> : <UserPlus size={18} />}
                  <span>Créer et ouvrir la discussion</span>
                </button>
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default NewDiscussionDayal;