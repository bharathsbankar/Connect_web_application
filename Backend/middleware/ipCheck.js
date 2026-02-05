const allowedIPs = ['::1', '127.0.0.1', '10.165.32.114', '10.165.32.253']; // Add your friend's IP here

const checkAllowedIP = (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress;

    // Clean up IP format (sometimes IPs are ::ffff:192.168.x.x)
    const cleanIP = clientIP.replace(/^.*:/, '');

    // Allow if it's in the list or if the list contains specific wildcards if needed
    // For now, simple exact match or localhost check

    const isAllowed = allowedIPs.some(ip => clientIP.includes(ip) || cleanIP === ip);

    if (isAllowed) {
        next();
    } else {
        console.log(`Blocked access from IP: ${clientIP}`);
        res.status(403).json({ message: 'Access denied: You are not on the allowed IP list.' });
    }
};

module.exports = { checkAllowedIP, allowedIPs };
