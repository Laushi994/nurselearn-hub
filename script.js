import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// These are the public browser settings. Never put a Supabase secret/service_role key here.
const SUPABASE_URL = "https://smejjhvompaadjtymyzt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_GUd0MtnlfmQfA37KhkuwAg_cKvNlUrV";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const authSection = document.getElementById("authSection");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const authForms = document.getElementById("authForms");
const studentDashboard = document.getElementById("studentDashboard");
const formMessage = document.getElementById("formMessage");
const authTitle = document.getElementById("authTitle");
const authIntro = document.getElementById("authIntro");

function openAuth(mode = "signup") {
  authSection.hidden = false;
  setMode(mode);
}
function closeAuth() { authSection.hidden = true; }
function setMode(mode) {
  const isSignup = mode === "signup";
  signupForm.hidden = !isSignup;
  loginForm.hidden = isSignup;
  document.getElementById("showSignup").classList.toggle("active", isSignup);
  document.getElementById("showLogin").classList.toggle("active", !isSignup);
  authTitle.textContent = isSignup ? "Create your student account" : "Welcome back";
  authIntro.textContent = isSignup ? "Join NurseLearn Hub to access your student space." : "Sign in to continue your learning journey.";
  formMessage.textContent = "";
}
function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.style.color = isError ? "#b54747" : "#087f80";
}

document.getElementById("headerAuthBtn").addEventListener("click", () => openAuth("login"));
document.getElementById("heroJoinBtn").addEventListener("click", () => openAuth("signup"));
document.getElementById("aboutJoinBtn").addEventListener("click", () => openAuth("signup"));
document.getElementById("closeAuthBtn").addEventListener("click", closeAuth);
authSection.addEventListener("click", event => { if (event.target === authSection) closeAuth(); });
document.getElementById("showSignup").addEventListener("click", () => setMode("signup"));
document.getElementById("showLogin").addEventListener("click", () => setMode("login"));

signupForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = signupForm.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = "Creating account...";
  showMessage("");
  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const course = document.getElementById("course").value.trim();
  const password = document.getElementById("signupPassword").value;
  const emailRedirectTo = window.location.origin + window.location.pathname;
  const { data, error } = await supabase.auth.signUp({
    email, password, options: {
      emailRedirectTo,
      data: { full_name: fullName, course }
    }
  });
  button.disabled = false; button.textContent = "Create account";
  if (error) return showMessage(error.message, true);
  if (data.session) {
    showMessage("Your account has been created.");
    await renderUser(data.user);
  } else {
    showMessage("Registration received! Check your email and tap the confirmation link to activate your account. Then return here and sign in.");
    signupForm.reset();
  }
});

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = "Signing in...";
  showMessage("");
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  button.disabled = false; button.textContent = "Sign in";
  if (error) return showMessage(error.message, true);
  await renderUser(data.user);
});

async function renderUser(user) {
  if (!user) return;
  authForms.hidden = true;
  studentDashboard.hidden = false;
  const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "student";
  document.getElementById("studentName").textContent = name;
  document.getElementById("studentEmail").textContent = user.email || "";
  authSection.hidden = false;
}
function renderSignedOut() {
  authForms.hidden = false;
  studentDashboard.hidden = true;
  setMode("login");
}
document.getElementById("logoutBtn").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) showMessage(error.message, true);
  else renderSignedOut();
});

supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) renderUser(session.user);
});
const { data: { session } } = await supabase.auth.getSession();
if (session?.user) renderUser(session.user);
