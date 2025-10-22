# Voxarox Video Studio

An AI-powered video generation platform featuring Apple Vision Pro-style UI with Voxarox brand identity. Create stunning videos from text prompts or animate images with advanced AI technology.

## Features

### Dual Generation Modes

**Text-to-Video**
- Generate videos from descriptive text prompts
- Multiple aspect ratios: 16:9 (landscape), 9:16 (portrait), 1:1 (square)
- Flexible duration: 4s, 6s, or 8s
- Resolution options: 720p or 1080p
- AI-enhanced prompts and auto-fix capabilities
- Optional audio generation
- Reproducible results with seed control

**Image-to-Video**
- Animate reference images with smooth transitions
- Upload multiple frames for consistent subject appearance
- Natural motion and realistic animations
- 8-second duration at 720p or 1080p
- Supports images up to 8MB

### User Experience

- **Apple Vision Pro-inspired UI** with glassmorphic panels and gradient effects
- **Voxarox brand styling** featuring purple-cyan gradients and neon glows
- **Real-time status tracking** with auto-refresh for pending videos
- **Video gallery** with download capabilities
- **User authentication** via Manus OAuth
- **Responsive design** optimized for all devices

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Wouter
- **Backend**: Express 4, tRPC 11, Node.js 22
- **Database**: MySQL/TiDB with Drizzle ORM
- **AI Integration**: FAL API (Veo 3 & Veo 3.1)
- **Authentication**: Manus OAuth
- **Storage**: S3-compatible object storage
- **Containerization**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 9+
- MySQL/TiDB database
- Manus OAuth credentials
- FAL API key (included in code)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/BESPOKE44/voxarox-video-studio.git
   cd voxarox-video-studio
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file with the following variables:
   ```env
   DATABASE_URL=mysql://user:password@host:port/database
   JWT_SECRET=your-jwt-secret
   VITE_APP_ID=your-manus-app-id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://portal.manus.im
   OWNER_OPEN_ID=your-owner-open-id
   OWNER_NAME=Your Name
   VITE_APP_TITLE=Voxarox Video Studio
   VITE_APP_LOGO=https://your-logo-url.com/logo.png
   BUILT_IN_FORGE_API_URL=https://your-forge-api-url
   BUILT_IN_FORGE_API_KEY=your-forge-api-key
   ```

4. **Initialize the database**
   ```bash
   pnpm db:push
   ```

5. **Start the development server**
   ```bash
   pnpm dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:3000`

## Docker Deployment

### Build and Run with Docker

1. **Build the Docker image**
   ```bash
   docker build -t voxarox-video-studio .
   ```

2. **Run the container**
   ```bash
   docker run -p 3000:3000 \
     -e DATABASE_URL="your-database-url" \
     -e JWT_SECRET="your-jwt-secret" \
     -e VITE_APP_ID="your-app-id" \
     -e OAUTH_SERVER_URL="https://api.manus.im" \
     -e VITE_OAUTH_PORTAL_URL="https://portal.manus.im" \
     voxarox-video-studio
   ```

### Using Docker Compose

1. **Create a `.env` file** with all required environment variables

2. **Start the application**
   ```bash
   docker-compose up -d
   ```

3. **View logs**
   ```bash
   docker-compose logs -f
   ```

4. **Stop the application**
   ```bash
   docker-compose down
   ```

## VPS Deployment

### Prerequisites

- VPS with Docker and Docker Compose installed
- Domain name (optional but recommended)
- SSL certificate (for production)

### Deployment Steps

1. **SSH into your VPS**
   ```bash
   ssh user@your-vps-ip
   ```

2. **Clone the repository**
   ```bash
   git clone https://github.com/BESPOKE44/voxarox-video-studio.git
   cd voxarox-video-studio
   ```

3. **Create environment file**
   ```bash
   nano .env
   # Add all required environment variables
   ```

4. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

5. **Set up reverse proxy (Nginx example)**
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
       }
   }
   ```

6. **Enable SSL with Let's Encrypt**
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL/TiDB connection string | Yes |
| `JWT_SECRET` | Secret for session signing | Yes |
| `VITE_APP_ID` | Manus OAuth application ID | Yes |
| `OAUTH_SERVER_URL` | Manus OAuth server URL | Yes |
| `VITE_OAUTH_PORTAL_URL` | Manus login portal URL | Yes |
| `OWNER_OPEN_ID` | Owner's Manus open ID | No |
| `OWNER_NAME` | Owner's display name | No |
| `VITE_APP_TITLE` | Application title | No |
| `VITE_APP_LOGO` | Logo image URL | No |
| `BUILT_IN_FORGE_API_URL` | Forge API base URL | Yes |
| `BUILT_IN_FORGE_API_KEY` | Forge API key | Yes |

## API Integration

The application uses the FAL API for video generation. The API key is pre-configured in the code:

- **Text-to-Video**: `fal-ai/veo3`
- **Image-to-Video**: `fal-ai/veo3.1/reference-to-video`

## Database Schema

The application uses two main tables:

- **users**: User authentication and profile data
- **videos**: Video generation requests and results

Run `pnpm db:push` to apply schema changes.

## Project Structure

```
voxarox-video-studio/
├── client/               # Frontend React application
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable UI components
│   │   ├── lib/         # tRPC client setup
│   │   └── index.css    # Global styles with Voxarox branding
├── server/              # Backend Express + tRPC
│   ├── routers.ts       # tRPC API routes
│   ├── db.ts            # Database queries
│   ├── fal.ts           # FAL API integration
│   └── storage.ts       # S3 storage helpers
├── drizzle/             # Database schema and migrations
├── Dockerfile           # Docker build configuration
├── docker-compose.yml   # Docker Compose setup
└── package.json         # Dependencies and scripts
```

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm db:push` - Push database schema changes
- `pnpm type-check` - Run TypeScript type checking

## Troubleshooting

### Database Connection Issues

Ensure your `DATABASE_URL` is correctly formatted:
```
mysql://username:password@host:port/database
```

### Video Generation Fails

- Check that the FAL API is accessible
- Verify prompt meets content policy requirements
- Ensure images are under 8MB for image-to-video

### Authentication Not Working

- Verify Manus OAuth credentials are correct
- Check that `OAUTH_SERVER_URL` and `VITE_OAUTH_PORTAL_URL` are set
- Ensure `JWT_SECRET` is configured

## License

Proprietary - Voxarox

## Support

For issues and questions, please contact the development team.

