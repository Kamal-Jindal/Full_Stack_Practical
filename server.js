const http = require('http');
const fs = require('fs');
const os = require('os');
const url = require('url');

const PORT = 3000;
const LOG_FILE = 'visitors.log';

function sendResponse(res, statusCode, content, contentType = 'text/plain') {
    res.writeHead(statusCode, { 'Content-Type': contentType });
    res.end(content);
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    if (req.method === 'GET' && pathname === '/updateUser') {
        const timestamp = new Date().toISOString() + '\n';

        fs.appendFile(LOG_FILE, timestamp, (err) => {
            if (err) {
                return sendResponse(res, 500, 'Error writing to log');
            }
            sendResponse(res, 200, 'User updated successfully');
        });
    }

    else if (req.method === 'GET' && pathname === '/saveLog') {
        fs.readFile(LOG_FILE, 'utf-8', (err, data) => {
            if (err) {
                return sendResponse(res, 500, 'Error reading log');
            }
            sendResponse(res, 200, data);
        });
    }

    else if (req.method === 'POST' && pathname === '/backup') {
        fs.copyFile(LOG_FILE, 'backup.log', (err) => {
            if (err) {
                return sendResponse(res, 500, 'Error creating backup');
            }
            sendResponse(res, 200, 'Backup created successfully');
        });
    }

    else if (req.method === 'GET' && pathname === '/clearLog') {
        fs.writeFile(LOG_FILE, '', (err) => {
            if (err) {
                return sendResponse(res, 500, 'Error clearing log');
            }
            sendResponse(res, 200, 'Log cleared successfully');
        });
    }

    else if (req.method === 'GET' && pathname === '/serverInfo') {
        const info = {
            platform: os.platform(),
            architecture: os.arch(),
            cpuCores: os.cpus().length,
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            uptime: os.uptime()
        };

        sendResponse(res, 200, JSON.stringify(info, null, 2), 'application/json');
    }

    else {
        sendResponse(res, 404, 'Route not found');
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
