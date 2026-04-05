# Deployment Guide

This guide covers various deployment options for the Finance Backend API.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Deployment Options](#deployment-options)
   - [Traditional Server (VPS/EC2)](#traditional-server-vpsec2)
   - [Docker Deployment](#docker-deployment)
   - [Heroku](#heroku)
   - [Railway](#railway)
   - [Render](#render)
   - [Vercel](#vercel)
4. [Post-Deployment](#post-deployment)
5. [Monitoring & Maintenance](#monitoring--maintenance)

## Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Git
- (Optional) Docker for containerized deployment
- (Optional) PM2 for process management

## Environment Configuration

### 1. Create Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` with your production values:

```env
# REQUIRED: Change these for production
JWT_SECRET=your-super-secret-random-string-here
NODE_ENV=production
PORT=3000

# Optional: Database path
DB_PATH=./data/finance.db

# Optional: Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200
```

### 3. Generate Secure JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and use it as your `JWT_SECRET`.

## Deployment Options

### Traditional Server (VPS/EC2)

#### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2
```

#### Step 2: Deploy Application

```bash
# Clone repository
git clone https://github.com/Srikar-segmentation-fault/finance1.git
cd finance1/finance-backend

# Install dependencies
npm install --production

# Create data directory
mkdir -p data

# Set environment variables
export NODE_ENV=production
export JWT_SECRET=your-secret-key
export PORT=3000
```

#### Step 3: Start with PM2

```bash
# Start application
pm2 start src/server.js --name finance-api

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the instructions from the output

# Monitor application
pm2 monit

# View logs
pm2 logs finance-api
```

#### Step 4: Configure Nginx (Optional)

```bash
# Install Nginx
sudo apt install nginx -y

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/finance-api
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/finance-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 5: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

### Docker Deployment

#### Step 1: Build Docker Image

```bash
# Build image
docker build -t finance-backend .

# Or use docker-compose
docker-compose build
```

#### Step 2: Run Container

**Using Docker:**

```bash
docker run -d \
  --name finance-api \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e JWT_SECRET=your-secret-key \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  finance-backend
```

**Using Docker Compose:**

```bash
# Set JWT_SECRET in environment
export JWT_SECRET=your-secret-key

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### Step 3: Verify Deployment

```bash
# Check container status
docker ps

# View logs
docker logs finance-api

# Test health endpoint
curl http://localhost:3000/api/health
```

### Heroku

#### Step 1: Install Heroku CLI

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login
heroku login
```

#### Step 2: Create Heroku App

```bash
# Create app
heroku create your-app-name

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key

# Add buildpack
heroku buildpacks:set heroku/nodejs
```

#### Step 3: Deploy

```bash
# Deploy to Heroku
git push heroku main

# Open app
heroku open

# View logs
heroku logs --tail
```

#### Step 4: Scale Dynos (Optional)

```bash
# Scale to 1 web dyno
heroku ps:scale web=1

# Upgrade to hobby dyno (recommended)
heroku dyno:type hobby
```

### Railway

#### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli
railway login
```

#### Step 2: Deploy

```bash
# Initialize Railway project
railway init

# Add environment variables
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=your-secret-key

# Deploy
railway up

# Open app
railway open
```

Or deploy via GitHub:
1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add environment variables in the dashboard
5. Deploy automatically

### Render

#### Deploy via Dashboard

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: finance-backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
   - **Environment Variables**:
     - `NODE_ENV=production`
     - `JWT_SECRET=your-secret-key`
5. Click "Create Web Service"

#### Deploy via render.yaml

Create `render.yaml`:

```yaml
services:
  - type: web
    name: finance-backend
    env: node
    buildCommand: npm install
    startCommand: node src/server.js
    envVars:
      - key: NODE_ENV
        value: production
      - key: JWT_SECRET
        generateValue: true
      - key: PORT
        value: 3000
```

### Vercel

**Note**: Vercel is optimized for serverless functions. This traditional Express app works better on other platforms, but here's how to deploy:

#### Step 1: Install Vercel CLI

```bash
npm install -g vercel
vercel login
```

#### Step 2: Create vercel.json

```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/server.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

#### Step 3: Deploy

```bash
# Deploy
vercel

# Set environment variables
vercel env add JWT_SECRET production

# Deploy to production
vercel --prod
```

## Post-Deployment

### 1. Verify Deployment

```bash
# Test health endpoint
curl https://your-domain.com/api/health

# Test login
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.com","password":"password123"}'
```

### 2. Test All Endpoints

Visit the interactive dashboard:
```
https://your-domain.com
```

### 3. Change Default Credentials

**IMPORTANT**: Change the default admin password immediately:

```bash
# Login as admin and change password via API
# Or delete the default users and create new ones
```

### 4. Setup Database Backups

```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp data/finance.db backups/finance_$DATE.db
# Keep only last 7 days
find backups/ -name "finance_*.db" -mtime +7 -delete
EOF

chmod +x backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

## Monitoring & Maintenance

### Application Monitoring

#### PM2 Monitoring

```bash
# View status
pm2 status

# View logs
pm2 logs finance-api

# Monitor resources
pm2 monit

# Restart app
pm2 restart finance-api

# Reload with zero downtime
pm2 reload finance-api
```

#### Docker Monitoring

```bash
# View container stats
docker stats finance-api

# View logs
docker logs -f finance-api

# Restart container
docker restart finance-api
```

### Health Checks

Setup automated health checks:

```bash
# Create health check script
cat > healthcheck.sh << 'EOF'
#!/bin/bash
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health)
if [ $RESPONSE -ne 200 ]; then
    echo "Health check failed with status $RESPONSE"
    # Send alert (email, Slack, etc.)
    pm2 restart finance-api
fi
EOF

chmod +x healthcheck.sh

# Run every 5 minutes
crontab -e
# Add: */5 * * * * /path/to/healthcheck.sh
```

### Log Management

#### Rotate Logs (PM2)

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

#### View Logs

```bash
# PM2
pm2 logs finance-api --lines 100

# Docker
docker logs finance-api --tail 100 -f

# System logs
journalctl -u finance-api -f
```

### Updates & Maintenance

#### Update Application

```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm install --production

# Restart application
pm2 restart finance-api

# Or with Docker
docker-compose down
docker-compose build
docker-compose up -d
```

#### Database Maintenance

```bash
# Backup before maintenance
cp data/finance.db data/finance.db.backup

# Vacuum database (optimize)
sqlite3 data/finance.db "VACUUM;"

# Check integrity
sqlite3 data/finance.db "PRAGMA integrity_check;"
```

### Security Updates

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update

# Restart application
pm2 restart finance-api
```

## Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000
# Or
netstat -tulpn | grep 3000

# Kill process
kill -9 <PID>
```

#### Database Locked

```bash
# Check for stale locks
fuser data/finance.db

# Remove lock file
rm data/finance.db-shm data/finance.db-wal
```

#### Memory Issues

```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=2048" pm2 start src/server.js
```

#### Permission Issues

```bash
# Fix data directory permissions
chmod 755 data
chmod 644 data/finance.db
```

## Support

For deployment issues:
- Check application logs
- Review environment variables
- Verify network connectivity
- Check firewall rules
- Consult platform-specific documentation

---

**Need Help?** Open an issue on GitHub or contact the maintainer.
