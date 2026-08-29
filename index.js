const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, qr } = update;
        
        if (qr) {
            console.log('ස්කෑන් කරන්න QR කෝඩ් එක මෙන්න:');
            qrcode.generate(qr, { small: true });
        }

        if(connection === 'close') {
            console.log('Connection closed, reconnecting...');
            connectToWhatsApp();
        } else if(connection === 'open') {
            console.log('Bot connected successfully!');
        }
    });

    sock.ev.on('messages.upsert', async m => {
        const msg = m.messages[0];
        if(!msg.key.fromMe && m.type === 'notify') {
            const caller = msg.key.remoteJid;
            await sock.sendMessage(caller, { text: 'හෙලෝ! මම ඔන්ලයින් ඉන්නවා.' });
        }
    });
}

connectToWhatsApp();