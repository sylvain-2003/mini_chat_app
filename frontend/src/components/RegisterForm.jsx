import React, { useState } from 'react';
import {
  AtSign,
  Lock,
  Fingerprint,
  UserPlus,
  KeyRound,
  Eye,
  EyeOff,
  MessageSquare,
  ShieldCheck,
  User,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import '../Dayal.css';
import { loginUser, registerUser } from '../services/api';

const RegisterForm = ({ initialTab = 'login', onLogin, onRegisterSuccess,onCancel }) => {
  const [activeTab, setActiveTab] = useState(initialTab); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passwordOrOtp, setPasswordOrOtp] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setErrorMsg('');
    setSuccessMsg('');
    setPasswordOrOtp('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Veuillez renseigner un nom d’utilisateur valide.');
      return;
    }

    if (passwordOrOtp.length < 8) {
      setErrorMsg('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (activeTab === 'register' && passwordOrOtp !== confirmPassword) {
      setErrorMsg('La confirmation du mot de passe ne correspond pas.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (activeTab === 'register') {
        const data = await registerUser(
        name.trim(),
        passwordOrOtp,
        email.trim()
      );

        setSuccessMsg('Compte créé avec succès ! Connecte-toi maintenant.');
        setPasswordOrOtp('');
        setConfirmPassword('');

        if (onRegisterSuccess) {
          onRegisterSuccess(data.user);
        } else {
          setActiveTab('login');
        }
      } else {
        const data = await loginUser(name.trim(), passwordOrOtp);

        localStorage.setItem('user', JSON.stringify(data.user));

        if (onLogin) {
          onLogin(data.user);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Impossible de contacter le serveur.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dayal-page-wrapper">
      <div className="dayal-container">
        <header className="dayal-header">
          <div className="logo-box">
            <img src="/images/LogoDayal.png" alt="Logo Dayal" className="logo-img" />
            <span className="status-badge-online" title="Système en ligne"></span>
          </div>

          <h1 className="dayal-title">Accès Espace Équipe Dayal</h1>
          <p className="dayal-subtitle">
            <Lock size={14} className="icon-green" />
            <span>Messagerie instantanée interne chiffrée</span>
          </p>
        </header>

        <main className="dayal-card">
          <div className="tab-switcher">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
              onClick={() => handleTabChange('login')}
            >
              <Fingerprint size={20} className="tab-icon" />
              <span>
                Connexion
                <br />
                rapide
              </span>
            </button>

            <button
              type="button"
              className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => handleTabChange('register')}
            >
              <UserPlus size={20} className="tab-icon" />
              <span>
                Première
                <br />
                inscription
              </span>
            </button>
          </div>

          {errorMsg && (
            <div className="form-alert error" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="form-alert success" role="status">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="dayal-form">
            {activeTab === 'register' && (
              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="name">
                    Nom d'utilisateur <span className="required">*</span>
                  </label>
                </div>

                <div className="input-wrapper">
                  <User size={18} className="input-icon-left" />
                  <input
                    id="name"
                    type="text"
                    placeholder="Ex. : Koffi"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="text">
                  Username<span className="required">*</span>
                </label>
                <span className="domain-hint">@dayal-entreprises.com</span>
              </div>

              <div className="input-wrapper">
                <AtSign size={18} className="input-icon-left" />
                <input
                  id="text"
                  type="text"
                  placeholder="Username"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
            {activeTab === 'register' && (
              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="email">
                    Adresse e-mail <span className="required">*</span>
                  </label>
                </div>

                <div className="input-wrapper">
                  <AtSign size={18} className="input-icon-left" />
                  <input
                    id="email"
                    type="email"
                    placeholder="exemple@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}
            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password">
                  {activeTab === 'login'
                    ? 'Mot de passe'
                    : 'Créer un mot de passe'}{' '}
                  <span className="required">*</span>
                </label>
              </div>

              <div className="input-wrapper">
                <KeyRound size={18} className="input-icon-left" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={
                    activeTab === 'login'
                      ? 'Saisir votre mot de passe'
                      : 'Minimum 8 caractères'
                  }
                  value={passwordOrOtp}
                  onChange={(e) => setPasswordOrOtp(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {activeTab === 'register' && (
              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="confirmPassword">
                    Confirmer le mot de passe <span className="required">*</span>
                  </label>
                </div>

                <div className="input-wrapper">
                  <KeyRound size={18} className="input-icon-left" />
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Répéter le mot de passe"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                />
                <span>Mémoriser cet appareil sécurisé</span>
              </label>

              <span className="sso-badge">
                <ShieldCheck size={14} />
                <span>SSO v2</span>
              </span>
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={isSubmitting}
            >
              <MessageSquare size={20} />
              <span>
                {isSubmitting
                  ? 'Traitement en cours...'
                  : activeTab === 'login'
                  ? 'Rejoindre les discussions'
                  : 'Activer mon compte'}
              </span>
            </button>
          </form>
        </main>

        <footer className="dayal-footer">
          <div className="status-row">
            <span className="server-status">
              <span className="dot-online"></span>
              Serveur Paris-01 : Opérationnel
            </span>
            <span className="separator">•</span>
            <span className="protocol-status">
              <ShieldCheck size={14} />
              Protocole Signal E2EE
            </span>
          </div>

          <p className="footer-note">
            Chiffrement de bout en bout • Réservé aux collaborateurs Dayal Entreprises
          </p>
        </footer>
      </div>
    </div>
  );
};

export default RegisterForm;