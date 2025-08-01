document.getElementById('plaintextForm').addEventListener('submit', async (event) => {
    event.preventDefault();  // Evita il comportamento predefinito del modulo (ricarica la pagina)

    const plaintext = document.getElementById('plaintext').value;
    console.log(plaintext);

    try {
        const response = await fetch('/userClient/submit', {  
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ plaintext })
        });

        const result = await response.json();
        document.getElementById('response').textContent = `Server Response: ${result.message}`;
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('response').textContent = 'An error occurred.';
    }
});