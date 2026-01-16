#!/bin/bash

# Figma Skill Installation Script for Claude Code (TypeScript/Node.js)
# This script sets up the Figma access skill in your Claude Code environment

set -e

echo "🎨 Figma Skill Installer for Claude Code (TypeScript/Node.js)"
echo "============================================================="
echo ""

# Detect shell
SHELL_CONFIG=""
if [ -n "$ZSH_VERSION" ]; then
    SHELL_CONFIG="$HOME/.zshrc"
elif [ -n "$BASH_VERSION" ]; then
    SHELL_CONFIG="$HOME/.bashrc"
else
    SHELL_CONFIG="$HOME/.profile"
fi

# Check if Claude Code directory exists
if [ ! -d "$HOME/.claude" ]; then
    echo "⚠️  Claude Code directory not found at ~/.claude"
    echo "Creating directory structure..."
    mkdir -p "$HOME/.claude/skills"
fi

# Create skill directory
SKILL_DIR="$HOME/.claude/skills/figma-access"
echo "📁 Creating skill directory at: $SKILL_DIR"
mkdir -p "$SKILL_DIR"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Found: $(node --version)"
    exit 1
fi

echo "✅ Found Node.js $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm."
    exit 1
fi

echo "✅ Found npm $(npm --version)"

# Copy files to skill directory
echo ""
echo "📋 Copying skill files..."

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cp "$SCRIPT_DIR/figma_client.ts" "$SKILL_DIR/" 2>/dev/null || echo "  Note: figma_client.ts not found in current directory"
cp "$SCRIPT_DIR/package.json" "$SKILL_DIR/" 2>/dev/null || echo "  Note: package.json not found in current directory"
cp "$SCRIPT_DIR/tsconfig.json" "$SKILL_DIR/" 2>/dev/null || echo "  Note: tsconfig.json not found in current directory"
cp "$SCRIPT_DIR/SKILL.md" "$SKILL_DIR/" 2>/dev/null || echo "  Note: SKILL.md not found in current directory"
cp "$SCRIPT_DIR/README.md" "$SKILL_DIR/" 2>/dev/null || echo "  Note: README.md not found in current directory"
cp "$SCRIPT_DIR/EXAMPLES.md" "$SKILL_DIR/" 2>/dev/null || echo "  Note: EXAMPLES.md not found in current directory"

# Install dependencies
echo ""
echo "📦 Installing Node.js dependencies..."
cd "$SKILL_DIR"
npm install --quiet 2>/dev/null || npm install
echo "✅ Dependencies installed"

# Check for Figma access token
echo ""
if [ -z "$FIGMA_ACCESS_TOKEN" ]; then
    echo "⚠️  FIGMA_ACCESS_TOKEN environment variable is not set"
    echo ""
    echo "To get a Figma access token:"
    echo "1. Go to https://www.figma.com/settings"
    echo "2. Scroll to 'Personal access tokens'"
    echo "3. Click 'Generate new token'"
    echo "4. Copy the token"
    echo ""
    read -p "Would you like to set your token now? (y/n) " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "Enter your Figma access token: " TOKEN
        
        # Add to shell config
        echo "" >> "$SHELL_CONFIG"
        echo "# Figma API Token (added by figma-skill installer)" >> "$SHELL_CONFIG"
        echo "export FIGMA_ACCESS_TOKEN=\"$TOKEN\"" >> "$SHELL_CONFIG"
        
        # Export for current session
        export FIGMA_ACCESS_TOKEN="$TOKEN"
        
        echo "✅ Token added to $SHELL_CONFIG"
        echo "⚠️  Run 'source $SHELL_CONFIG' or restart your terminal to apply"
    else
        echo "⚠️  You'll need to set FIGMA_ACCESS_TOKEN manually later"
        echo "Add this to your $SHELL_CONFIG:"
        echo "export FIGMA_ACCESS_TOKEN=\"your_token_here\""
    fi
else
    echo "✅ FIGMA_ACCESS_TOKEN is already set"
fi

echo ""
echo "✅ Installation complete!"
echo ""
echo "📚 Next steps:"
echo "1. If you just set your token, run: source $SHELL_CONFIG"
echo "2. Test the skill: cd $SKILL_DIR && npx ts-node figma_client.ts --help"
echo "3. Try it in Claude Code by mentioning a Figma URL"
echo ""
echo "📖 Documentation:"
echo "- SKILL.md: Complete skill documentation"
echo "- README.md: Setup and usage guide"
echo "- EXAMPLES.md: Practical examples and workflows"
echo ""
echo "Happy designing! 🎨"
