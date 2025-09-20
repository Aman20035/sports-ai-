# MongoDB Setup Guide

## Option 1: Local MongoDB (Recommended for Development)

1. **Install MongoDB Community Edition:**
   - Download from: https://www.mongodb.com/try/download/community
   - Follow the installation instructions for your operating system
   - Start MongoDB service

2. **Verify Installation:**
   ```bash
   mongod --version
   ```

3. **Start MongoDB:**
   ```bash
   # On Windows
   net start MongoDB
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

4. **Update .env.local:**
   ```
   MONGODB_URI=mongodb://localhost:27017/ai-website-builder
   ```

## Option 2: MongoDB Atlas (Cloud)

1. **Create Account:**
   - Go to https://www.mongodb.com/atlas
   - Sign up for a free account

2. **Create Cluster:**
   - Create a new cluster (free tier available)
   - Choose your region

3. **Get Connection String:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string

4. **Update .env.local:**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-website-builder
   ```

## Option 3: Docker (Alternative)

1. **Run MongoDB in Docker:**
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. **Update .env.local:**
   ```
   MONGODB_URI=mongodb://localhost:27017/ai-website-builder
   ```

## Testing the Connection

After setting up MongoDB, run the development server:

```bash
npm run dev
```

The application will automatically create the necessary collections when you first register a user or create a project.
