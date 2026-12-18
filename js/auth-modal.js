(function() {
  const otpBox = `<input class="auth-otp-input w-full aspect-square text-center text-2xl font-bold bg-surface-container-high border border-white/10 rounded-lg text-on-surface focus:outline-none focus:border-secondary-container transition-colors" autocomplete="one-time-code" inputmode="numeric" maxlength="1" type="text" />`;
  
  const modalHTML = `
    <div class="hidden fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto" id="auth-modal" role="dialog" aria-modal="true">
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" id="auth-backdrop"></div>
      <div class="relative w-full max-w-md bg-surface-container-low border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 my-auto">
        <button aria-label="Close" class="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface p-1" id="auth-close" type="button">
          <span class="material-symbols-outlined">close</span>
        </button>

        <div class="text-center mb-6 pr-6">
          <h3 class="font-headline-md text-headline-md text-on-surface" id="auth-title">Create your account</h3>
          <p class="font-body-md text-sm text-on-surface-variant mt-1" id="auth-subtitle"></p>
        </div>

        <div class="hidden mb-4 rounded-lg px-4 py-3 font-body-md text-sm" id="auth-banner" role="alert"></div>

        <form class="space-y-4" id="auth-form" novalidate>
          <div class="space-y-1" id="auth-name-field">
            <label class="font-label-sm text-label-sm text-on-surface-variant block ml-1" for="auth-name">Full Name</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">person</span>
              <input class="w-full bg-surface-container-high border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface font-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:border-secondary-container transition-colors" id="auth-name" autocomplete="name" placeholder="Adebayo Davis" type="text" />
            </div>
          </div>

          <div class="space-y-1">
            <label class="font-label-sm text-label-sm text-on-surface-variant block ml-1" for="auth-email">Email Address</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">mail</span>
              <input class="w-full bg-surface-container-high border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface font-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:border-secondary-container transition-colors" id="auth-email" autocomplete="email" placeholder="adebayo@example.com" required type="email" />
            </div>
          </div>

          <div class="space-y-1">
            <label class="font-label-sm text-label-sm text-on-surface-variant block ml-1" for="auth-password">Password</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">lock</span>
              <input class="w-full bg-surface-container-high border border-white/10 rounded-lg py-3 pl-10 pr-12 text-on-surface font-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:border-secondary-container transition-colors" id="auth-password" autocomplete="new-password" minlength="6" placeholder="At least 6 characters" required type="password" />
              <button aria-label="Show password" class="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface" id="auth-toggle-password" type="button">
                <span class="material-symbols-outlined text-[22px]" id="auth-toggle-icon">visibility</span>
              </button>
            </div>
          </div>

          <div class="hidden flex justify-end -mt-2" id="auth-forgot-wrap">
            <a class="font-body-md text-sm text-primary hover:text-primary-container transition-colors" href="../forgot-password">Forgot password?</a>
          </div>

          <button class="w-full bg-primary-container text-on-primary-container font-headline-md text-headline-md !text-[16px] py-3 rounded-full shadow-[0_0_16px_rgba(255,92,0,0.3)] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60" id="auth-submit" type="submit">
            <span id="auth-submit-label">Create Account &amp; Continue</span>
            <span class="material-symbols-outlined">arrow_forward</span>
          </button>

          <p class="text-center font-body-md text-body-md text-on-surface-variant pt-1">
            <span id="auth-switch-prompt">Already have an account?</span>
            <button class="text-secondary-fixed hover:text-secondary font-bold ml-1" id="auth-switch" type="button">Log in</button>
          </p>
        </form>

        <form class="hidden space-y-5" id="auth-otp-form">
          <div class="flex gap-2 justify-between">${Array(6).fill(otpBox).join('')}</div>

          <button class="w-full bg-primary-container text-on-primary-container font-headline-md text-headline-md !text-[16px] py-3 rounded-full shadow-[0_0_16px_rgba(255,92,0,0.3)] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60" id="auth-verify-btn" type="submit">
            <span id="auth-verify-label">Verify &amp; Continue</span>
            <span class="material-symbols-outlined">arrow_forward</span>
          </button>

          <div class="flex items-center justify-between text-sm">
            <button class="text-on-surface-variant hover:text-primary flex items-center gap-1" id="auth-change-email" type="button">
              <span class="material-symbols-outlined text-[16px]">arrow_back</span> Change email
            </button>
            <button class="text-secondary-fixed font-bold disabled:opacity-50 disabled:cursor-not-allowed" id="auth-resend" type="button">Resend code</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  let mode = 'signup';
  let pendingEmail = '';
  let formSubtitle = '';
  let onSuccessCb = null;
  let resendTimer = null;
  let busy = false;
  
  const el = (id) => document.getElementById(id);
  const otpInputs = () => [...document.querySelectorAll('.auth-otp-input')];
  const submitLabel = () => (mode === 'signup' ? 'Create Account & Continue' : 'Login & Continue');
  
  document.addEventListener('DOMContentLoaded', () => {
    if (el('auth-modal')) return;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupControls();
  });
  
  function setupControls() {
    el('auth-close').addEventListener('click', close);
    el('auth-backdrop').addEventListener('click', close);
    el('auth-form').addEventListener('submit', handleSubmit);
    el('auth-otp-form').addEventListener('submit', handleVerify);
    el('auth-toggle-password').addEventListener('click', togglePassword);
    el('auth-resend').addEventListener('click', resendCode);
    el('auth-switch').addEventListener('click', () => {
      clearBanner();
      setMode(mode === 'signup' ? 'login' : 'signup');
    });
    el('auth-change-email').addEventListener('click', () => {
      clearInterval(resendTimer);
      clearBanner();
      showStep('form');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el('auth-modal').classList.contains('hidden')) close();
    });
    setupOtpInputs();
  }
  
  function setMode(next) {
    mode = next;
    const signup = mode === 'signup';
    el('auth-name-field').classList.toggle('hidden', !signup);
    el('auth-forgot-wrap').classList.toggle('hidden', signup);
    el('auth-password').autocomplete = signup ? 'new-password' : 'current-password';
    el('auth-switch-prompt').textContent = signup ? 'Already have an account?' : 'New to Neime?';
    el('auth-switch').textContent = signup ? 'Log in' : 'Create an account';
    el('auth-submit-label').textContent = submitLabel();
    showStep('form');
  }
  
  function showStep(step) {
    const isForm = step === 'form';
    el('auth-form').classList.toggle('hidden', !isForm);
    el('auth-otp-form').classList.toggle('hidden', isForm);
    if (isForm) {
      el('auth-title').textContent = mode === 'signup' ? 'Create your account' : 'Welcome back';
      el('auth-subtitle').textContent = formSubtitle;
    } else {
      el('auth-title').textContent = 'Check your email';
      el('auth-subtitle').textContent = `We sent a 6-digit code to ${pendingEmail}`;
    }
  }
  
  function setLoading(isLoading, step, loadingText) {
    const isOtp = step === 'otp';
    busy = isLoading;
    el(isOtp ? 'auth-verify-btn' : 'auth-submit').disabled = isLoading;
    el(isOtp ? 'auth-verify-label' : 'auth-submit-label').textContent =
      isLoading ? loadingText : (isOtp ? 'Verify & Continue' : submitLabel());
  }
  
  function showBanner(message, isError) {
    const b = el('auth-banner');
    b.textContent = message;
    b.classList.remove('hidden', 'bg-error-container', 'text-on-error-container', 'bg-secondary-container/20', 'text-secondary');
    b.classList.add(isError ? 'bg-error-container' : 'bg-secondary-container/20', isError ? 'text-on-error-container' : 'text-secondary');
  }
  
  function clearBanner() {
    el('auth-banner').classList.add('hidden');
  }
  
  function friendlyError(err) {
    const msg = err?.message || 'Something went wrong. Please try again.';
    if (/invalid login credentials/i.test(msg)) return 'Incorrect email or password.';
    if (/password should be at least/i.test(msg)) return 'Password must be at least 6 characters.';
    if (/rate limit|too many/i.test(msg)) return 'Too many attempts. Please wait a bit and try again.';
    if (/token has expired or is invalid/i.test(msg)) return 'That code is incorrect or has expired.';
    return msg;
  }
  
  function togglePassword() {
    const input = el('auth-password');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    el('auth-toggle-icon').textContent = show ? 'visibility_off' : 'visibility';
  }
  
  function setupOtpInputs() {
    const inputs = otpInputs();
    inputs.forEach((input, i) => {
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '').slice(0, 1);
        if (input.value && i < inputs.length - 1) inputs[i + 1].focus();
        if (inputs.every(b => b.value)) el('auth-otp-form').requestSubmit();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !input.value && i > 0) inputs[i - 1].focus();
      });
      input.addEventListener('paste', (e) => {
        e.preventDefault();
        const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6).split('');
        inputs.forEach((box, idx) => { box.value = digits[idx] || ''; });
        inputs[Math.min(digits.length, inputs.length) - 1]?.focus();
        if (digits.length === 6) el('auth-otp-form').requestSubmit();
      });
    });
  }
  
  function clearOtpInputs() {
    const inputs = otpInputs();
    inputs.forEach(i => { i.value = ''; });
    inputs[0]?.focus();
  }
  
  function startResendCooldown(seconds) {
    const btn = el('auth-resend');
    let left = seconds;
    clearInterval(resendTimer);
    const tick = () => {
      btn.disabled = left > 0;
      btn.textContent = left > 0 ? `Resend code in ${left}s` : 'Resend code';
      if (left <= 0) clearInterval(resendTimer);
      left--;
    };
    tick();
    resendTimer = setInterval(tick, 1000);
  }
  
  function goToOtp() {
    showStep('otp');
    clearOtpInputs();
    startResendCooldown(30);
  }
  
  async function resendCode() {
    clearBanner();
    const { error } = await window.sb.auth.resend({ type: 'signup', email: pendingEmail });
    if (error) { showBanner(friendlyError(error), true); return; }
    showBanner('A new code is on its way.', false);
    startResendCooldown(30);
  }
  
  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    clearBanner();
    
    const email = el('auth-email').value.trim().toLowerCase();
    const password = el('auth-password').value;
    const fullName = el('auth-name').value.trim();
    
    if (mode === 'signup' && !fullName) { showBanner('Please enter your full name.', true); return; }
    if (!email || !password) { showBanner('Enter your email and password.', true); return; }
    
    setLoading(true, 'form', mode === 'signup' ? 'Creating account…' : 'Logging in…');
    
    try {
      if (mode === 'signup') {
        const { data, error } = await window.sb.auth.signUp({
          email,
          password,
          options: { data: { role: 'user', full_name: fullName } }
        });
        if (error) throw error;
        
        // Supabase hides "already registered" by returning a user with no identities
        if (data.user?.identities?.length === 0) {
          setMode('login');
          showBanner('An account with this email already exists. Log in to continue.', true);
          return;
        }
        if (data.session) { finish(data.session); return; }
        
        pendingEmail = email;
        goToOtp();
        return;
      }
      
      const { data, error } = await window.sb.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.code === 'email_not_confirmed' || /not confirmed/i.test(error.message)) {
          pendingEmail = email;
          await window.sb.auth.resend({ type: 'signup', email });
          goToOtp();
          showBanner("Your email isn't confirmed yet — we sent you a new code.", false);
          return;
        }
        throw error;
      }
      finish(data.session);
    } catch (err) {
      if (/already registered/i.test(err?.message || '')) {
        setMode('login');
        showBanner('An account with this email already exists. Log in to continue.', true);
      } else {
        showBanner(friendlyError(err), true);
      }
    } finally {
      setLoading(false, 'form');
    }
  }
  
  async function handleVerify(e) {
    e.preventDefault();
    if (busy) return;
    clearBanner();
    
    const token = otpInputs().map(i => i.value).join('');
    if (token.length !== 6) { showBanner('Enter all 6 digits.', true); return; }
    
    setLoading(true, 'otp', 'Verifying…');
    const { data, error } = await window.sb.auth.verifyOtp({ email: pendingEmail, token, type: 'signup' });
    setLoading(false, 'otp');
    
    if (error) {
      showBanner(friendlyError(error), true);
      clearOtpInputs();
      return;
    }
    if (!data.session) {
      setMode('login');
      showBanner('Email confirmed! Log in to continue.', false);
      return;
    }
    finish(data.session);
  }
  
  function finish(session) {
    const cb = onSuccessCb;
    onSuccessCb = null;
    close();
    cb?.(session);
  }
  
  function close() {
    clearInterval(resendTimer);
    el('auth-modal').classList.add('hidden');
    el('auth-password').value = '';
  }
  
  function open({ mode: startMode = 'signup', subtitle = '', onSuccess = null } = {}) {
    onSuccessCb = onSuccess;
    formSubtitle = subtitle;
    clearBanner();
    el('auth-form').reset();
    el('auth-password').type = 'password';
    el('auth-toggle-icon').textContent = 'visibility';
    setMode(startMode);
    el('auth-modal').classList.remove('hidden');
    setTimeout(() => el(startMode === 'signup' ? 'auth-name' : 'auth-email').focus(), 50);
  }
  
  // Jump straight to the code step (used when the account was already created elsewhere, e.g. signup.html)
  function openVerify({ email, onSuccess = null }) {
    onSuccessCb = onSuccess;
    pendingEmail = email;
    clearBanner();
    el('auth-modal').classList.remove('hidden');
    goToOtp();
  }
  
  window.AuthModal = { open, openVerify, close };
})();