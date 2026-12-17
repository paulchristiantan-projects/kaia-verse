import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, setDoc } from 'firebase/firestore';
import { isValidEmail, checkPasswordStrength, sanitizeText, friendlyAuthError } from '../utils/security';

const Auth = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [toast, setToast] = useState(null);

  const strength = checkPasswordStrength(password);

  const handleEmailChange = (e) => {
    const emailValue = e.target.value;
    setEmail(emailValue);

    if (!isLogin && emailValue && !isValidEmail(emailValue)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isLogin) {
      if (!isValidEmail(email)) {
        setEmailError('Please enter a valid email address');
        return;
      }
      if (!strength.valid) {
        setToast({
          type: 'error',
          title: 'Weak Password',
          message: strength.message || 'Please choose a stronger password.'
        });
        setTimeout(() => setToast(null), 5000);
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        const cleanUsername = sanitizeText(username, 40);
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(userCredential.user, { displayName: cleanUsername });
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: email.trim(),
          username: cleanUsername
        });
      }
      onAuthSuccess();
    } catch (error) {
      const { title, message } = friendlyAuthError(error.code);
      setToast({ type: 'error', title, message });
      setTimeout(() => setToast(null), 5000);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: 'url(/assets/img/gallery/kaia17.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.6)',
        zIndex: 1
      }}></div>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '2rem',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        position: 'relative',
        zIndex: 2
      }}>
        <button
          onClick={() => window.location.href = '/'}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'transparent',
            border: 'none',
            color: 'var(--kaia-primary)',
            fontSize: '1.5rem',
            cursor: 'pointer',
            padding: '0.5rem'
          }}
          title="Back to Homepage"
        >
          ✕
        </button>
        <h2 style={{
          textAlign: 'center',
          color: 'var(--kaia-primary)',
          marginBottom: '2rem',
          fontSize: '1.8rem'
        }}>
          {isLogin ? 'Login' : 'Create Account'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '1rem',
                marginBottom: '1rem',
                border: '2px solid #ddd',
                borderRadius: '10px',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
          )}
          
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={handleEmailChange}
            required
            style={{
              width: '100%',
              padding: '1rem',
              marginBottom: emailError ? '0.5rem' : '0.25rem',
              border: `2px solid ${emailError ? '#dc3545' : '#ddd'}`,
              borderRadius: '10px',
              fontSize: '1rem',
              outline: 'none'
            }}
          />
          {!isLogin && !emailError && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.4rem',
              background: 'rgba(214, 51, 132, 0.08)',
              border: '1px solid rgba(214, 51, 132, 0.25)',
              borderRadius: '8px',
              padding: '0.5rem 0.75rem',
              marginBottom: '1rem',
              fontSize: '0.8rem',
              color: 'var(--kaia-primary)'
            }}>
              💡 You can use a dummy email — just remember it for logging in.
            </div>
          )}
          {isLogin && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.4rem',
              background: 'rgba(214, 51, 132, 0.08)',
              border: '1px solid rgba(214, 51, 132, 0.25)',
              borderRadius: '8px',
              padding: '0.5rem 0.75rem',
              marginBottom: '1rem',
              fontSize: '0.8rem',
              color: 'var(--kaia-primary)'
            }}>
              💡 Enter the email (or dummy email) you used when you registered.
            </div>
          )}
          {emailError && (
            <div style={{
              color: '#dc3545',
              fontSize: '0.85rem',
              marginBottom: '1rem',
              marginTop: '0.25rem'
            }}>
              {emailError}
            </div>
          )}
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '1rem',
              marginBottom: !isLogin && password ? '0.5rem' : '1.5rem',
              border: '2px solid #ddd',
              borderRadius: '10px',
              fontSize: '1rem',
              outline: 'none'
            }}
          />

          {!isLogin && password && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{
                display: 'flex',
                gap: '4px',
                marginBottom: '0.4rem'
              }}>
                {[0, 1, 2, 3, 4].map(i => (
                  <div key={i} style={{
                    flex: 1,
                    height: '5px',
                    borderRadius: '3px',
                    background: i < strength.score
                      ? (strength.score >= 4 ? '#28a745' : strength.score >= 3 ? '#ffc107' : '#dc3545')
                      : '#e5e5e5',
                    transition: 'background 0.2s'
                  }} />
                ))}
              </div>
              <div style={{
                fontSize: '0.78rem',
                color: strength.valid ? '#28a745' : '#888'
              }}>
                Password strength: {strength.label}
                {strength.message ? ` — ${strength.message}` : ''}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              background: 'var(--kaia-primary)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginBottom: '1rem'
            }}
          >
            {loading ? 'Loading...' : (isLogin ? 'Login' : 'Create Account')}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', color: '#666' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--kaia-primary)',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isLogin ? 'Sign up' : 'Login'}
          </button>
        </p>
        
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <button
            onClick={() => window.location.href = '/'}
            style={{
              background: 'none',
              border: '2px solid var(--kaia-primary)',
              color: 'var(--kaia-primary)',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            ← Back to Homepage
          </button>
        </div>
      </div>
      
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'white',
          borderRadius: '10px',
          boxShadow: '0 5px 20px rgba(0, 0, 0, 0.3)',
          zIndex: 1001,
          maxWidth: '400px',
          border: '1px solid #ddd',
          overflow: 'hidden'
        }}>
          <div style={{
            background: toast.type === 'success' ? '#28a745' : 'var(--kaia-primary)',
            color: 'white',
            padding: '0.75rem 1rem',
            fontWeight: '600',
            fontSize: '0.9rem'
          }}>
            {toast.title || (toast.type === 'success' ? 'Success' : 'Error')}
          </div>
          <div style={{
            padding: '1rem',
            color: '#333',
            fontSize: '0.9rem',
            lineHeight: '1.4'
          }}>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;