document.getElementById('createBusinessForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('bizName').value;
    const email = document.getElementById('bizEmail').value;
    const stampsRequired = document.getElementById('bizStamps').value;

    const supabase = window.app.supabase;

    if (supabase) {
        try {
            // 1. Create a mock user in profiles via auth (in a real app, you'd use supabase.auth.admin.createUser)
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: email,
                password: window.app.generateRandomCode(12), // random temp password
            });

            if (authError) throw authError;

            // 2. Insert into profiles (usually done via trigger, but we simulate it)
            const profileId = authData.user.id;
            await supabase.from('profiles').insert([{ id: profileId, role: 'business', email }]);

            // 3. Create the business record
            const { data: bizData, error: bizError } = await supabase.from('businesses').insert([{
                profile_id: profileId,
                name: name,
                stamps_required: parseInt(stampsRequired)
            }]).select();

            if (bizError) throw bizError;

            showSetupLink(email, profileId);

        } catch (error) {
            console.error('Error creating business:', error);
            alert('Failed to create business. Check console.');
        }
    } else {
        // Mock success
        console.log(`Mock created business: ${name} (${email})`);
        showSetupLink(email, 'mock-profile-id');
    }
});

function showSetupLink(email, profileId) {
    // Generate a mock setup link that the business owner would receive via email
    const baseUrl = window.location.origin;
    const setupUrl = `${baseUrl}/setup.html?email=${encodeURIComponent(email)}&id=${profileId}`;

    const linkDiv = document.getElementById('setupLink');
    linkDiv.innerHTML = `Business created!<br>Send this link to the owner to set their password:<br><a href="${setupUrl}">${setupUrl}</a>`;
}