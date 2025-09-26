#!/bin/bash

# Set your Git repository URL
REPO_URL="git@github.com:aman-instafarms/jarvis-backend-build.git"  # Replace with your actual repo URL

# Delete the dist folder (if it exists)
if [ -d "dist" ]; then
  rm -rf dist
  echo "Deleted dist folder"
fi

# Build the project
npm run build
if [ $? -ne 0 ]; then
  echo "Build failed!"
  exit 1
fi
echo "Project built successfully"

# Include node_modules
cp package*.json dist/backend
cd dist/backend
npm ci --production
cd ../..

# Create a new Git repository in the dist folder
cd dist
git init
echo "Initialized Git repository in dist"

# Add all files
git add .
echo "Added all files to Git"

# Commit the files
git commit -m "Deployment commit"
echo "Committed files"

# Add remote origin (if not already added)
git remote add origin "$REPO_URL"

# Forcefully push to the Git repository
git push -f origin main  # Or master, depending on your branch name
echo "Forcefully pushed to Git repository"

# Return to the original directory (important!)
cd ..

echo "Deployment script finished."