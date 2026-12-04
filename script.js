import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Public browser credentials only. Never place a secret/service_role key here.
const SUPABASE_URL = "https://smejjhvompaadjtymyzt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_GUd0MtnlfmQfA37KhkuwAg_cKvNlUrV";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const authSection = document.getElementById("authSection");
const authForms = document.getElementById("authForms");
const studentDashboard = document.getElementById("studentDashboard");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const formMessage = document.getElementById("formMessage");
const programmeSelect = document.getElementById("programme");
const otherProgrammeWrap = document.getElementById("otherProgrammeWrap");

function openAuth(mode = "signup") { authSection.hidden = false; setMode(mode); }
function closeAuth() { authSection.hidden = true; }
function setMode(mode) {
  const signup = mode === "signup";
  signupForm.hidden = !signup; loginForm.hidden = signup;
  document.getElementById("showSignup").classList.toggle("active", signup);
  document.getElementById("showLogin").classList.toggle("active", !signup);
  document.getElementById("authTitle").textContent = signup ? "Create your student account" : "Welcome back";
  document.getElementById("authIntro").textContent = signup ? "Join NurseLearn Hub to access your student space." : "Sign in to continue your learning journey.";
  formMessage.textContent = "";
}
function message(text, error = false) { formMessage.textContent = text; formMessage.style.color = error ? "#b54747" : "#087f80"; }

document.getElementById("headerAuthBtn").addEventListener("click", () => openAuth("login"));
document.getElementById("heroJoinBtn").addEventListener("click", () => openAuth("signup"));
document.getElementById("aboutJoinBtn").addEventListener("click", () => openAuth("signup"));
document.getElementById("closeAuthBtn").addEventListener("click", closeAuth);
authSection.addEventListener("click", e => { if (e.target === authSection) closeAuth(); });
document.getElementById("showSignup").addEventListener("click", () => setMode("signup"));
document.getElementById("showLogin").addEventListener("click", () => setMode("login"));
programmeSelect.addEventListener("change", () => {
  const showOther = programmeSelect.value === "Other healthcare programme";
  otherProgrammeWrap.hidden = !showOther;
  document.getElementById("otherProgramme").required = showOther;
});

async function saveAndShowProfile(user) {
  if (!user) return;
  const metadata = user.user_metadata || {};
  const fullName = metadata.full_name || user.email?.split("@")[0] || "Student";
  const programme = metadata.programme || metadata.course || "Not specified";

  // The profiles table is created by running setup.sql in Supabase SQL Editor.
  const { data: savedProfile, error: saveError } = await supabase
    .from("profiles")
    .upsert({ id: user.id, full_name: fullName, programme }, { onConflict: "id" })
    .select("full_name, programme")
    .single();

  let displayName = fullName;
  let displayProgramme = programme;
  if (!saveError && savedProfile) {
    displayName = savedProfile.full_name || fullName;
    displayProgramme = savedProfile.programme || programme;
  } else {
    console.warn("Profile save/read issue:", saveError?.message);
    document.getElementById("dashboardMessage").textContent =
      "Your sign-in worked, but your profile database is not ready yet. Please ask the site administrator to complete the database setup.";
  }

  authForms.hidden = true;
  studentDashboard.hidden = false;
  document.getElementById("studentName").textContent = displayName.split(" ")[0];
  document.getElementById("profileName").textContent = displayName;
  document.getElementById("profileProgramme").textContent = displayProgramme;
  document.getElementById("profileEmail").textContent = user.email || "";
  document.getElementById("profileInitials").textContent =
    displayName.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  authSection.hidden = false;
}
function showSignedOut() {
  authForms.hidden = false; studentDashboard.hidden = true; setMode("login");
}

signupForm.addEventListener("submit", async e => {
  e.preventDefault();
  const button = signupForm.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = "Creating account..."; message("");
  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const selectedProgramme = programmeSelect.value;
  const programme = selectedProgramme === "Other healthcare programme"
    ? document.getElementById("otherProgramme").value.trim()
    : selectedProgramme;
  const password = document.getElementById("signupPassword").value;
  const emailRedirectTo = window.location.origin + window.location.pathname;
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { emailRedirectTo, data: { full_name: fullName, programme } }
  });
  button.disabled = false; button.textContent = "Create account";
  if (error) return message(error.message, true);
  if (data.session && data.user) {
    await saveAndShowProfile(data.user);
  } else {
    message("Registration received! Check your email and tap the confirmation link. Then return here and sign in.");
    signupForm.reset(); otherProgrammeWrap.hidden = true;
  }
});

loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = "Signing in..."; message("");
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  button.disabled = false; button.textContent = "Sign in";
  if (error) return message(error.message, true);
  await saveAndShowProfile(data.user);
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) document.getElementById("dashboardMessage").textContent = error.message;
  else showSignedOut();
});

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session?.user) {
    // Defer profile work until after the auth callback completes.
    setTimeout(() => saveAndShowProfile(session.user), 0);
  } else if (event === "SIGNED_OUT") {
    showSignedOut();
  }
});

const { data: { session } } = await supabase.auth.getSession();
if (session?.user) await saveAndShowProfile(session.user);
