const MOCK_BUSINESS_ID = 'mock-business-uuid-123';

document.getElementById('generateStampBtn').addEventListener('click', async () => {
    const code = window.app.generateRandomCode(10);
    const supabase = window.app.supabase;

    // Simulate database insertion for stamp code
    if (supabase) {
        try {
            await supabase.from('stamp_codes').insert([{
                business_id: MOCK_BUSINESS_ID,
                code: code
            }]);
        } catch (error) {
            console.error("Error creating stamp code", error);
        }
    } else {
        console.log(`Mock created stamp code: ${code}`);
    }

    // Generate QR Code
    const canvas = document.getElementById('qrCanvas');
    QRCode.toCanvas(canvas, code, function (error) {
        if (error) console.error(error);
        console.log('QR Code generated!');
        document.getElementById('stampStatus').style.display = 'block';
    });

    // Realtime subscription simulation (if we had real supabase connection)
    if (supabase) {
        supabase
            .channel('custom-update-channel')
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'stamp_codes', filter: `code=eq.${code}` }, payload => {
                if(payload.new.is_used) {
                    document.getElementById('stampStatus').innerText = 'Client successfully claimed stamp!';
                }
            })
            .subscribe();
    } else {
        // Mock realtime
        setTimeout(() => {
            document.getElementById('stampStatus').innerText = 'Client successfully claimed stamp! (Mock)';
        }, 5000);
    }
});

document.getElementById('processRedeemBtn').addEventListener('click', async () => {
    const code = document.getElementById('redeemCodeInput').value;
    const statusEl = document.getElementById('redeemStatus');

    if (!code) {
        statusEl.innerText = "Please enter a code.";
        statusEl.style.color = "red";
        return;
    }

    const supabase = window.app.supabase;

    if (supabase) {
        try {
            // 1. Fetch redeem code
            const { data: codeData, error: fetchError } = await supabase
                .from('redeem_codes')
                .select('*')
                .eq('code', code)
                .eq('business_id', MOCK_BUSINESS_ID)
                .single();

            if (fetchError || !codeData) throw new Error("Invalid or unfound code");
            if (codeData.is_used) throw new Error("Code already used");

            // 2. Mark as used
            const { error: updateError } = await supabase
                .from('redeem_codes')
                .update({ is_used: true })
                .eq('id', codeData.id);

            if (updateError) throw updateError;

            statusEl.innerText = "Redemption successful! Give the user their free item.";
            statusEl.style.color = "green";

        } catch (error) {
            statusEl.innerText = error.message || "Error processing redemption";
            statusEl.style.color = "red";
        }
    } else {
        // Mock success
        statusEl.innerText = `Redemption for code ${code} successful! (Mock)`;
        statusEl.style.color = "green";
    }
});