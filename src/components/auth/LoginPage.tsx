import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import './LoginPage.css';

function CacaoArtwork() {
  return <svg aria-hidden="true" className="cacao-art" viewBox="0 0 400 320" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
    <defs>
      <g id="cacao-leaf">
        <path d="M0 0 Q38 -64 154 -21 Q91 31 0 0Z M0 0 Q67 -24 154 -21"/>
        {[22,39,56,73,90,107].map((x,i) => <path key={x} transform={'translate('+x+' '+(-x*.27+i*i*.34)+')'} d="M0 0q10 -13 22 -17M0 0q17 9 29 17"/>)}
      </g>
      <g id="cacao-pod" fill="#512532">
        <path d="M0 0 C-67 14 -65 127 0 192 C65 127 67 14 0 0Z"/>
        {[-36,-22,-8,8,22,36].map(x=><path key={x} fill="none" d={'M0 1 C'+x*1.7+' 37 '+x*1.35+' 115 0 191'}/>)}
      </g>
    </defs>
    <circle cx="200" cy="160" r="138" strokeOpacity=".35"/>
    <circle cx="200" cy="160" r="131" strokeOpacity=".18"/>
    <path d="M340 8 Q305 77 203 93 Q111 108 38 202 M340 8 Q302 66 202 88 Q111 102 38 202"/>
    <use href="#cacao-leaf" transform="translate(231 83) rotate(-147)"/>
    <use href="#cacao-leaf" transform="translate(181 95) rotate(174) scale(.9)"/>
    <use href="#cacao-leaf" transform="translate(267 74) rotate(47) scale(.95)"/>
    <use href="#cacao-leaf" transform="translate(259 80) rotate(83) scale(.87)"/>
    <use href="#cacao-pod" transform="translate(226 88) rotate(-14) scale(.86)"/>
    <use href="#cacao-pod" transform="translate(206 90) rotate(26) scale(1.08)"/>
    <path d="M75 43v22M64 54h22M316 230v28M302 244h28"/>
  </svg>;
}

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const help = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setId(localStorage.getItem('sales_reporting_remember_id') || '');
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    setSubmitted(true);
    setError('');
    if (!id.trim() || !password.trim()) {
      event.currentTarget.querySelector<HTMLInputElement>(!id.trim() ? '#login-id' : '#login-password')?.focus();
      return;
    }
    setIsLoading(true);
    try {
      await login(id, password, rememberMe);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid ID or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const missingId = submitted && !id.trim();
  const missingPassword = submitted && !password.trim();
  return <main className="roma-login">
    <div className="login-shell">
      <section className="login-brand">
        <div className="flex items-center gap-3">
          <span className="brand-seal">R</span>
          <div><div className="brand-name">Roma Foods</div><div className="login-kicker">Sales Portal</div></div>
        </div>
        <CacaoArtwork/>
        <div className="brand-caption">
          <div className="login-kicker">Daily sales reporting</div>
          <p>Plan visits. Track sales.</p>
        </div>
      </section>
      <form className="login-form" noValidate onSubmit={handleSubmit}>
        <h1>Welcome back</h1>
        <p className="login-intro">Sign in to your Roma Foods account.</p>
        <label htmlFor="login-id">Employee ID</label>
        <div className="login-field">
          <User size={19}/>
          <input id="login-id" name="username" autoComplete="username" required placeholder="Enter your user ID"
            aria-invalid={missingId} aria-describedby={missingId ? 'id-error' : undefined}
            value={id} onChange={e => {setId(e.target.value); setError('');}}/>
        </div>
        {missingId && <p id="id-error" role="alert">Enter your employee ID.</p>}
        <label htmlFor="login-password">Password</label>
        <div className="login-field">
          <Lock size={18}/>
          <input id="login-password" name="password" autoComplete="current-password" required
            type={showPassword ? 'text' : 'password'} placeholder="Enter your password"
            aria-invalid={missingPassword} aria-describedby={missingPassword ? 'password-error' : undefined}
            value={password} onChange={e => {setPassword(e.target.value); setError('');}}/>
          <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
          </button>
        </div>
        {missingPassword && <p id="password-error" role="alert">Enter your password.</p>}
        <div className="login-options">
          <label className="flex items-center gap-2"><input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)}/>Remember ID</label>
          <button type="button" onClick={() => help.current?.showModal()}>Forgot password?</button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="login-submit" disabled={isLoading}>
          {isLoading ? <>Signing in <Loader2 className="animate-spin" size={18}/></> : <>Sign in <ArrowRight size={19}/></>}
        </button>
      </form>
    </div>
    <dialog ref={help} aria-labelledby="help-title">
      <h2 id="help-title">Forgot your password?</h2>
      <p>Contact your sales manager or Roma Foods administrator to reset your password.</p>
      <button className="login-submit" onClick={() => help.current?.close()}>Back to sign in</button>
    </dialog>
  </main>;
};
