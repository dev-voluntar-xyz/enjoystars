// Initialize Supabase Client
const supabaseUrl = 'https://YOUR_SUPABASE_URL.supabase.co';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
// For demo purposes, we are just mocking the client, as we don't have real keys
// and the prompt asks for creating the code and migration file.
// In a real scenario, these would be populated.
const supabase = window.supabase ? window.supabase.createClient(supabaseUrl, supabaseKey) : null;

// Mock current user state for demo
let currentUser = null;

// Helper to check auth
async function checkAuth() {
    if (!supabase) return { data: { user: { id: 'mock-id-123', email: 'test@example.com' } } };
    const { data: { user } } = await supabase.auth.getUser();
    currentUser = user;
    return user;
}

// Generate random code utility
function generateRandomCode(length = 8) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Export for other files
window.app = {
    supabase,
    checkAuth,
    generateRandomCode,
    currentUser
};
